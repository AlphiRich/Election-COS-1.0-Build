/**
 * Security review 2026-11-30, H1: the sync endpoint's own capability, MFA,
 * scope and allow-list checks. Pure functions; no Firestore needed.
 */
import { describe, expect, it } from 'vitest';
import {
  SYNC_FIELD_ALLOW_LIST,
  authorizeOperation,
  createDefaults,
  filterToAllowList,
  inScope,
  mfaOK,
  prepareOperation,
  readCapability,
  requiredCapability,
  scopeFilters,
  type SyncCallerClaims,
} from './syncAuthz';
import { CLIENT_IMMUTABLE_FIELDS, SYNC_ENTITIES, type SyncEntity, type SyncOperation } from './syncMerge';

const NOW_S = 1_800_000_000;

const ward = (o: Partial<SyncCallerClaims> = {}): SyncCallerClaims => ({
  uid: 'u-ward',
  tenantId: 't1',
  caps: ['voters.view', 'voters.edit', 'diary.view', 'diary.edit', 'incidents.view', 'incidents.create'],
  geoScope: 'WARD',
  wardScope: 'W31',
  mfaRequired: false,
  ...o,
});

const op = (o: Partial<SyncOperation> = {}): SyncOperation => ({
  seq: 1,
  entity: 'voter',
  entityId: 'v1',
  op: 'upsert',
  payload: { wardCode: 'W31', vdCode: 'VD1', firstName: 'Thandi', popiaConsentGiven: true },
  localUpdatedAt: '2026-11-30T08:00:00.000Z',
  ...o,
});

const voterIn = { tenantId: 't1', wardCode: 'W31', vdCode: 'VD1', popiaConsentGiven: true };
const voterOther = { tenantId: 't1', wardCode: 'W32', vdCode: 'VD9', popiaConsentGiven: true };

describe('mfaOK mirrors firestore.rules', () => {
  it('passes a role the server exempted', () => expect(mfaOK({ mfaRequired: false }, NOW_S)).toBe(true));
  it('fails closed when mfaRequired is absent', () => expect(mfaOK({}, NOW_S)).toBe(false));
  it('fails when the code is owed and not passed', () => expect(mfaOK({ mfaRequired: true }, NOW_S)).toBe(false));
  it('fails when the passed code has lapsed', () =>
    expect(mfaOK({ mfaRequired: true, mfaUntil: NOW_S - 1 }, NOW_S)).toBe(false));
  it('passes while the code is fresh', () =>
    expect(mfaOK({ mfaRequired: true, mfaUntil: NOW_S + 60 }, NOW_S)).toBe(true));
  it('ignores a non-boolean false', () => expect(mfaOK({ mfaRequired: 'false' }, NOW_S)).toBe(false));
});

describe('inScope mirrors firestore.rules', () => {
  it('lets TENANT and MUNICIPALITY see everything', () => {
    expect(inScope({ geoScope: 'TENANT' }, { wardCode: 'any' })).toBe(true);
    expect(inScope({ geoScope: 'MUNICIPALITY' }, {})).toBe(true);
  });
  it('narrows WARD on wardCode', () => {
    expect(inScope({ geoScope: 'WARD', wardScope: 'W31' }, { wardCode: 'W31' })).toBe(true);
    expect(inScope({ geoScope: 'WARD', wardScope: 'W31' }, { wardCode: 'W32' })).toBe(false);
  });
  it('narrows VD on both codes (split stations)', () => {
    const c = { geoScope: 'VD', wardScope: 'W31', vdScope: 'VD1' };
    expect(inScope(c, { wardCode: 'W31', vdCode: 'VD1' })).toBe(true);
    expect(inScope(c, { wardCode: 'W32', vdCode: 'VD1' })).toBe(false);
    expect(inScope(c, { wardCode: 'W31', vdCode: 'VD2' })).toBe(false);
  });
  it('fails closed on an unknown scope or a missing ward claim', () => {
    expect(inScope({ geoScope: 'GALAXY' }, { wardCode: 'W31' })).toBe(false);
    expect(inScope({}, { wardCode: 'W31' })).toBe(false);
    expect(inScope({ geoScope: 'WARD' }, { wardCode: undefined })).toBe(false);
  });
});

describe('capabilities per collection and action', () => {
  it('maps writes to the same capabilities firestore.rules uses', () => {
    expect(requiredCapability('voter', 'upsert', true)).toBe('voters.edit');
    expect(requiredCapability('household', 'softDelete', true)).toBe('voters.edit');
    expect(requiredCapability('diaryEntry', 'upsert', false)).toBe('diary.edit');
    expect(requiredCapability('incident', 'upsert', false)).toBe('incidents.create');
  });
  it('takes the stricter capability for incident edits and deletes (TODO decision)', () => {
    expect(requiredCapability('incident', 'upsert', true)).toBe('incidents.triage');
    expect(requiredCapability('incident', 'softDelete', true)).toBe('incidents.escalate');
  });
  it('maps reads to the view capabilities', () => {
    expect(readCapability('voter')).toBe('voters.view');
    expect(readCapability('household')).toBe('voters.view');
    expect(readCapability('diaryEntry')).toBe('diary.view');
    expect(readCapability('incident')).toBe('incidents.view');
  });
});

describe('authorizeOperation', () => {
  it('allows an in-scope write by a holder of the capability', () => {
    expect(authorizeOperation(ward(), op(), op().payload, voterIn)).toBeNull();
    expect(authorizeOperation(ward(), op(), op().payload, null)).toBeNull();
  });

  it('refuses a read-only role', () => {
    const p = authorizeOperation(ward({ caps: ['voters.view'] }), op(), op().payload, voterIn);
    expect(p?.code).toBe('FORBIDDEN');
    expect(p?.retryable).toBe(false);
  });

  it("refuses overwriting another ward's record even when the payload names the caller's ward", () => {
    expect(authorizeOperation(ward(), op(), op().payload, voterOther)?.code).toBe('FORBIDDEN');
  });

  it("refuses soft-deleting another ward's record", () => {
    expect(authorizeOperation(ward(), op({ op: 'softDelete', payload: {} }), {}, voterOther)?.code).toBe('FORBIDDEN');
  });

  it('refuses moving an own-ward record into another ward', () => {
    const payload = { wardCode: 'W32' };
    expect(authorizeOperation(ward(), op({ payload }), payload, voterIn)?.code).toBe('FORBIDDEN');
  });

  it("refuses creating a record in another ward", () => {
    const payload = { wardCode: 'W32', vdCode: 'VD9', popiaConsentGiven: true };
    expect(authorizeOperation(ward(), op({ payload }), payload, null)?.code).toBe('FORBIDDEN');
  });

  it('keeps the stored ward when the payload does not name one', () => {
    const payload = { firstName: 'x' };
    expect(authorizeOperation(ward(), op({ payload }), payload, voterIn)).toBeNull();
    expect(authorizeOperation(ward(), op({ payload }), payload, voterOther)?.code).toBe('FORBIDDEN');
  });

  it('applies VD narrowing on both codes', () => {
    const vd = ward({ geoScope: 'VD', vdScope: 'VD1' });
    expect(authorizeOperation(vd, op(), op().payload, voterIn)).toBeNull();
    const payload = { vdCode: 'VD2' };
    expect(authorizeOperation(vd, op({ payload }), payload, voterIn)?.code).toBe('FORBIDDEN');
  });

  it('lets a tenant-wide role work in any ward', () => {
    const hq = ward({ geoScope: 'TENANT', wardScope: undefined });
    expect(authorizeOperation(hq, op(), op().payload, voterOther)).toBeNull();
  });

  it('refuses a soft delete of a record that does not exist', () => {
    expect(authorizeOperation(ward(), op({ op: 'softDelete', payload: {} }), {}, null)?.code).toBe(
      'VALIDATION_FAILED',
    );
  });

  it('enforces the diary activityType and incident category lists', () => {
    const diary = { entity: 'diaryEntry' as const, op: 'upsert' as const };
    expect(authorizeOperation(ward(), diary, { wardCode: 'W31', activityType: 'PARTY' }, null)?.code).toBe(
      'VALIDATION_FAILED',
    );
    expect(authorizeOperation(ward(), diary, { wardCode: 'W31', activityType: 'CANVASS' }, null)).toBeNull();
    const incident = { entity: 'incident' as const, op: 'upsert' as const };
    expect(authorizeOperation(ward(), incident, { wardCode: 'W31', category: 'OTHER' }, null)?.code).toBe(
      'VALIDATION_FAILED',
    );
    expect(authorizeOperation(ward(), incident, { wardCode: 'W31', category: 'ELECTRICITY' }, null)).toBeNull();
  });

  it('refuses an incident edit without incidents.triage', () => {
    const incident = { entity: 'incident' as const, op: 'upsert' as const };
    const existing = { wardCode: 'W31', category: 'ELECTRICITY', status: 'LOGGED' };
    expect(authorizeOperation(ward(), incident, { description: 'x' }, existing)?.code).toBe('FORBIDDEN');
    const triager = ward({ caps: ['incidents.triage'] });
    expect(authorizeOperation(triager, incident, { description: 'x' }, existing)).toBeNull();
  });
});

describe('field allow-list', () => {
  it('drops fields outside the list, including ones the deny-list missed', () => {
    const { allowed, dropped } = filterToAllowList('voter', {
      firstName: 'Thandi',
      tenantId: 'other',
      deletedAt: null,
      isAdmin: true,
      _syncState: 'PENDING',
    });
    expect(allowed).toEqual({ firstName: 'Thandi' });
    expect(dropped.sort()).toEqual(['_syncState', 'deletedAt', 'isAdmin', 'tenantId']);
  });

  it('never allows a server-managed field on any entity', () => {
    for (const entity of SYNC_ENTITIES) {
      for (const field of [...CLIENT_IMMUTABLE_FIELDS, 'deletedAt', '_syncedAt']) {
        expect(SYNC_FIELD_ALLOW_LIST[entity], `${entity}.${field}`).not.toContain(field);
      }
    }
  });

  it('keeps incident workflow fields out of sync', () => {
    expect(SYNC_FIELD_ALLOW_LIST.incident).not.toContain('status');
    expect(SYNC_FIELD_ALLOW_LIST.incident).not.toContain('referralPdfPath');
  });

  it('includes wardCode and vdCode on every entity, so scope can be checked', () => {
    for (const entity of SYNC_ENTITIES) {
      expect(SYNC_FIELD_ALLOW_LIST[entity]).toEqual(expect.arrayContaining(['wardCode', 'vdCode']));
    }
  });

  it('starts a synced incident at LOGGED and nothing else gets defaults', () => {
    expect(createDefaults('incident')).toEqual({ status: 'LOGGED' });
    for (const e of ['voter', 'household', 'diaryEntry'] as SyncEntity[]) expect(createDefaults(e)).toEqual({});
  });
});

describe('prepareOperation', () => {
  it('returns the filtered payload when allowed', () => {
    const result = prepareOperation(ward(), op({ payload: { ...op().payload, isAdmin: true } }), voterIn);
    expect(result).toEqual({
      payload: { wardCode: 'W31', vdCode: 'VD1', firstName: 'Thandi', popiaConsentGiven: true },
      dropped: ['isAdmin'],
    });
  });

  it('rejects a payload with nothing allow-listed', () => {
    const result = prepareOperation(ward(), op({ payload: { status: 'CLOSED' } }), voterIn);
    expect('problem' in result && result.problem.code).toBe('VALIDATION_FAILED');
  });

  it('applies authorisation after filtering, so a dropped wardCode cannot dodge the scope test', () => {
    const result = prepareOperation(ward(), op({ payload: { firstName: 'x' } }), voterOther);
    expect('problem' in result && result.problem.code).toBe('FORBIDDEN');
  });
});

describe('changes feed scope filters', () => {
  it('adds no filter for tenant-wide roles', () => {
    expect(scopeFilters({ geoScope: 'TENANT' })).toEqual([]);
    expect(scopeFilters({ geoScope: 'MUNICIPALITY' })).toEqual([]);
  });
  it('filters WARD on wardCode and VD on both', () => {
    expect(scopeFilters({ geoScope: 'WARD', wardScope: 'W31' })).toEqual([{ field: 'wardCode', value: 'W31' }]);
    expect(scopeFilters({ geoScope: 'VD', wardScope: 'W31', vdScope: 'VD1' })).toEqual([
      { field: 'vdCode', value: 'VD1' },
      { field: 'wardCode', value: 'W31' },
    ]);
  });
  it('returns nothing (null) for an unknown scope or missing codes', () => {
    expect(scopeFilters({})).toBeNull();
    expect(scopeFilters({ geoScope: 'WARD' })).toBeNull();
    expect(scopeFilters({ geoScope: 'VD', wardScope: 'W31' })).toBeNull();
  });
});

describe('property: no generated WARD caller can write outside its ward', () => {
  // Small deterministic generator (no new dependency): every combination of
  // stored ward, payload ward and op over a set of wards.
  const wards = ['W31', 'W32', 'W33', '', undefined];
  it('holds for every combination', () => {
    let checked = 0;
    for (const stored of wards) {
      for (const sent of wards) {
        for (const kind of ['upsert', 'softDelete'] as const) {
          const existing = stored === undefined ? null : { wardCode: stored, popiaConsentGiven: true };
          const payload: Record<string, unknown> = sent === undefined ? { firstName: 'x' } : { wardCode: sent };
          const problem = authorizeOperation(ward(), { entity: 'voter', op: kind }, kind === 'upsert' ? payload : {}, existing);
          const resultingWard = kind === 'upsert' && 'wardCode' in payload ? payload.wardCode : existing?.wardCode;
          const touchesOther =
            (existing !== null && existing.wardCode !== 'W31') || (kind === 'upsert' && resultingWard !== 'W31');
          if (touchesOther) expect(problem, JSON.stringify({ stored, sent, kind })).not.toBeNull();
          checked++;
        }
      }
    }
    expect(checked).toBe(50);
  });
});
