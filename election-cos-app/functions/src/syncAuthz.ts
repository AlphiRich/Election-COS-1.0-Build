/**
 * Election Campaign OS — server-side authorisation for POST /api/sync
 * Security review 2026-11-30, finding H1.
 *
 * WHY THIS EXISTS
 *
 * `sync.ts` writes with the Admin SDK, so firestore.rules never run for it.
 * Until this module, any signed-in tenant member — a read-only role, a
 * ward-scoped canvasser, or someone who had not finished the SMS code —
 * could upsert or soft-delete voters, households, incidents and diary
 * entries anywhere in the tenant, and read every ward's changes back.
 *
 * WHAT IT DOES, AND WHAT IT DELIBERATELY DOES NOT DO
 *
 * It re-applies, in TypeScript, the SAME checks firestore.rules applies to a
 * direct client write: `mfaOK()`, `cap(c)` and `inScope(tid, data)`. The
 * claims are the ones `resolveCapabilities.ts` mints (tenantId, caps,
 * geoScope, wardScope, vdScope, mfaRequired) plus `mfaUntil` from
 * `secondFactorCallables.ts`. There is no new permission model here: if a
 * rule in firestore.rules changes, the matching function here must change
 * with it. Each function names the rule it mirrors.
 *
 * Everything is a pure function over plain objects, like `syncMerge.ts`, so
 * it is unit-tested without a Firestore (`syncAuthz.test.ts`).
 */
import type { ServerDocument, SyncEntity, SyncOperation, ValidationProblem } from './syncMerge';

/** The token claims this module reads. All optional: a claim that is absent fails closed. */
export interface SyncCallerClaims {
  uid: string;
  tenantId: string;
  caps: string[];
  geoScope?: unknown;
  wardScope?: unknown;
  vdScope?: unknown;
  mfaRequired?: unknown;
  mfaUntil?: unknown;
}

/**
 * Mirrors firestore.rules `mfaOK()`:
 *   token.get('mfaRequired', true) == false || token.get('mfaUntil', 0) > now
 * A token with no `mfaRequired` claim owes the code (fail closed).
 */
export function mfaOK(claims: Pick<SyncCallerClaims, 'mfaRequired' | 'mfaUntil'>, nowEpochSeconds: number): boolean {
  if (claims.mfaRequired === false) return true;
  return typeof claims.mfaUntil === 'number' && claims.mfaUntil > nowEpochSeconds;
}

/** Mirrors firestore.rules `cap(c)`. */
export function hasCap(claims: Pick<SyncCallerClaims, 'caps'>, cap: string): boolean {
  return Array.isArray(claims.caps) && claims.caps.includes(cap);
}

/**
 * Mirrors firestore.rules `inScope(tid, data)`.
 *
 * TENANT and MUNICIPALITY see the whole tenant; WARD is narrowed on
 * wardCode; VD is narrowed on BOTH vdCode and wardCode (split stations —
 * see the note in firestore.rules). Any other or missing geoScope is out
 * of scope for everything, which is fail-closed.
 */
export function inScope(
  claims: Pick<SyncCallerClaims, 'geoScope' | 'wardScope' | 'vdScope'>,
  data: { wardCode?: unknown; vdCode?: unknown } | Record<string, unknown>,
): boolean {
  const scope = claims.geoScope;
  if (scope === 'TENANT' || scope === 'MUNICIPALITY') return true;
  const wardOK = typeof claims.wardScope === 'string' && claims.wardScope !== '' && data.wardCode === claims.wardScope;
  if (scope === 'WARD') return wardOK;
  if (scope === 'VD') {
    return wardOK && typeof claims.vdScope === 'string' && claims.vdScope !== '' && data.vdCode === claims.vdScope;
  }
  return false;
}

/**
 * The fields a client may author through sync, per entity. Anything else
 * in a payload is dropped before the merge (and reported back).
 *
 * Taken from the entity ports in src/dal/ports/*.ts, minus:
 *  - server bookkeeping (id, tenantId, createdAt, updatedAt, updatedBy,
 *    deletedAt, schemaVersion, _fieldUpdatedAt) — deletedAt is set only by
 *    the softDelete op, so an upsert cannot delete or undelete a record;
 *  - incident `status` and `referralPdfPath`, which are workflow
 *    transitions gated in firestore.rules by incidents.triage /
 *    incidents.escalate and are not something an offline handset syncs.
 *
 * Keep in step with src/dal/ports/{voters,households,diary,incidents}.ts.
 */
export const SYNC_FIELD_ALLOW_LIST: Readonly<Record<SyncEntity, readonly string[]>> = {
  voter: [
    'householdId',
    'vdCode',
    'wardCode',
    'firstName',
    'lastName',
    'phoneMasked',
    'phoneEncrypted',
    'sentiment',
    // Consent fields stay writable: firestore.rules lets any voters.edit
    // holder set them on a direct write, and the doorstep capture is a sync
    // write. consentProblem() in syncMerge.ts still refuses a voter that
    // would end up without consent.
    'popiaConsentGiven',
    'popiaConsentAt',
    'popiaConsentMethod',
    'popiaConsentReference',
  ],
  household: [
    'vdCode',
    'wardCode',
    'addressLine',
    'dwellingType',
    'informalDescriptor',
    'geo',
    'contactStatus',
    'lastContactedAt',
    'lastContactedBy',
    'accessNote',
  ],
  diaryEntry: [
    'vdCode',
    'wardCode',
    'staffUid',
    'activityType',
    'title',
    'streetName',
    'householdsVisited',
    'notes',
    'occurredAt',
  ],
  incident: ['vdCode', 'wardCode', 'category', 'severity', 'description', 'photoPaths', 'reportedBy'],
};

/** Mirrors the diaryEntries rule's activityType list in firestore.rules. */
export const DIARY_ACTIVITY_TYPES = ['CANVASS', 'RALLY', 'OBSERVATION', 'OTHER'];

/** Mirrors the incidents create rule's category list in firestore.rules. */
export const INCIDENT_CATEGORIES = ['WATER_SANITATION', 'ELECTRICITY', 'ROADS_TRANSPORT', 'PUBLIC_SAFETY'];

/** Keep only allow-listed fields. Returns what was dropped so the response can say so. */
export function filterToAllowList(
  entity: SyncEntity,
  payload: Record<string, unknown>,
): { allowed: Record<string, unknown>; dropped: string[] } {
  const list = SYNC_FIELD_ALLOW_LIST[entity];
  const allowed: Record<string, unknown> = {};
  const dropped: string[] = [];
  for (const [key, value] of Object.entries(payload)) {
    if (list.includes(key)) allowed[key] = value;
    else dropped.push(key);
  }
  return { allowed, dropped };
}

/**
 * The capability a sync operation needs, mirroring the write rule of the
 * collection in firestore.rules.
 */
export function requiredCapability(entity: SyncEntity, op: SyncOperation['op'], exists: boolean): string {
  switch (entity) {
    case 'voter':
    case 'household':
      // households and voters: `cap('voters.edit')` on create/update.
      return 'voters.edit';
    case 'diaryEntry':
      return 'diary.edit';
    case 'incident':
      if (op === 'softDelete') {
        // TODO(decision): firestore.rules has no soft-delete path for incidents
        // (delete: if false; closing takes incidents.escalate). Sync takes the
        // same capability as closing until the owner says otherwise.
        return 'incidents.escalate';
      }
      if (!exists) return 'incidents.create';
      // TODO(decision): firestore.rules lets any incidents.view holder edit an
      // existing incident's non-status fields (`cap('incidents.view') &&
      // isUnchanged('status')`). That is broad for an offline batch path, so
      // sync conservatively requires incidents.triage to edit an existing
      // incident. Relax to incidents.view only if the owner confirms.
      return 'incidents.triage';
  }
}

export const FORBIDDEN_BASIS =
  'This endpoint writes with server privileges, so it applies the same capability, second-factor and ward ' +
  'checks as firestore.rules before every write. A refusal here is final for this record: retrying will not change it.';

function forbidden(message: string): ValidationProblem {
  return { code: 'FORBIDDEN', retryable: false, message: `${message} ${FORBIDDEN_BASIS}` };
}

/**
 * Decide whether this caller may apply this operation to this document.
 * Null means allowed. Run inside the transaction, after the read, so the
 * scope test sees the document as it is now, not as the client remembers it.
 *
 * `payload` must already be filtered to the allow-list.
 */
export function authorizeOperation(
  claims: SyncCallerClaims,
  operation: Pick<SyncOperation, 'entity' | 'op'>,
  payload: Record<string, unknown>,
  existing: ServerDocument | null,
): ValidationProblem | null {
  const cap = requiredCapability(operation.entity, operation.op, existing !== null);
  if (!hasCap(claims, cap)) {
    return forbidden(`Your role does not hold ${cap}, which this change needs.`);
  }

  // The record as it is now must be in the caller's scope (H2's lesson: a
  // check on the incoming data alone lets a ward user overwrite another
  // ward's record by sending its id with their own ward code).
  if (existing && !inScope(claims, existing)) {
    return forbidden('That record is outside your ward or voting district.');
  }

  // A soft delete of a record the server has never seen would create a
  // stub with no ward at all, which no scope test can place. Refuse it.
  if (operation.op === 'softDelete' && !existing) {
    return { code: 'VALIDATION_FAILED', retryable: false, message: 'There is no such record to delete.' };
  }

  // ...and so must the record as it would be after this write, so nobody
  // can move a record out of their scope or create one in someone else's.
  if (operation.op === 'upsert') {
    const resulting = {
      wardCode: 'wardCode' in payload ? payload.wardCode : existing?.wardCode,
      vdCode: 'vdCode' in payload ? payload.vdCode : existing?.vdCode,
    };
    if (!inScope(claims, resulting)) {
      return forbidden('The ward or voting district on this record is outside your scope.');
    }

    // Value checks firestore.rules applies on a direct write.
    if (operation.entity === 'diaryEntry') {
      const activityType = 'activityType' in payload ? payload.activityType : existing?.activityType;
      if (typeof activityType !== 'string' || !DIARY_ACTIVITY_TYPES.includes(activityType)) {
        return {
          code: 'VALIDATION_FAILED',
          retryable: false,
          message: `activityType must be one of ${DIARY_ACTIVITY_TYPES.join(', ')}.`,
        };
      }
    }
    if (operation.entity === 'incident') {
      const category = 'category' in payload ? payload.category : existing?.category;
      if (typeof category !== 'string' || !INCIDENT_CATEGORIES.includes(category)) {
        return {
          code: 'VALIDATION_FAILED',
          retryable: false,
          message: `category must be one of ${INCIDENT_CATEGORIES.join(', ')}.`,
        };
      }
    }
  }

  return null;
}

/**
 * Everything the shell does before the merge, in one testable step:
 * filter the payload to the allow-list, then authorise. Returns either the
 * payload the merge may use, or the problem to report.
 */
export function prepareOperation(
  claims: SyncCallerClaims,
  operation: SyncOperation,
  existing: ServerDocument | null,
): { payload: Record<string, unknown>; dropped: string[] } | { problem: ValidationProblem } {
  let payload: Record<string, unknown> = {};
  let dropped: string[] = [];
  if (operation.op === 'upsert') {
    const source =
      typeof operation.payload === 'object' && operation.payload !== null && !Array.isArray(operation.payload)
        ? operation.payload
        : {};
    ({ allowed: payload, dropped } = filterToAllowList(operation.entity, source));
    if (Object.keys(payload).length === 0) {
      return {
        problem: {
          code: 'VALIDATION_FAILED',
          retryable: false,
          message:
            `None of the fields sent (${dropped.join(', ') || 'none'}) may be written to a ${operation.entity} ` +
            'through sync. Nothing was written.',
        },
      };
    }
  }
  const problem = authorizeOperation(claims, operation, payload, existing);
  return problem ? { problem } : { payload, dropped };
}

/**
 * Server-set fields for a document sync is creating. An incident starts at
 * LOGGED, the first step of the workflow; the client cannot choose a later
 * status because `status` is not on the allow-list.
 */
export function createDefaults(entity: SyncEntity): Record<string, unknown> {
  return entity === 'incident' ? { status: 'LOGGED' } : {};
}

/** The capability needed to read an entity in the changes feed, as in firestore.rules' read rules. */
export function readCapability(entity: SyncEntity): string {
  switch (entity) {
    case 'voter':
    case 'household':
      return 'voters.view';
    case 'diaryEntry':
      return 'diary.view';
    case 'incident':
      return 'incidents.view';
  }
}

/**
 * Equality filters to put on a changes-feed query so it only returns the
 * caller's scope — the same shape as src/dal/adapters/firestore/base.ts
 * `geoScopeConstraints()`. Null means "this caller may see nothing", which
 * is the answer for an unknown scope or a ward/VD scope with no codes.
 */
export function scopeFilters(
  claims: Pick<SyncCallerClaims, 'geoScope' | 'wardScope' | 'vdScope'>,
): { field: 'wardCode' | 'vdCode'; value: string }[] | null {
  const ward = typeof claims.wardScope === 'string' && claims.wardScope !== '' ? claims.wardScope : null;
  const vd = typeof claims.vdScope === 'string' && claims.vdScope !== '' ? claims.vdScope : null;
  switch (claims.geoScope) {
    case 'TENANT':
    case 'MUNICIPALITY':
      return [];
    case 'WARD':
      return ward ? [{ field: 'wardCode', value: ward }] : null;
    case 'VD':
      return ward && vd
        ? [
            { field: 'vdCode', value: vd },
            { field: 'wardCode', value: ward },
          ]
        : null;
    default:
      return null;
  }
}
