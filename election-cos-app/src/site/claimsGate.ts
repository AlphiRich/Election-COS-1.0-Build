/**
 * Election Campaign OS — the claims gate (white paper C.7) and the
 * neutrality / forbidden-claim lists the lint test enforces.
 *
 * A claim on the public site shows only if its check has passed. "Passed"
 * is judged from the data, not from a flag somebody can flip: a row whose
 * test reference is still a bracketed placeholder has no check behind it
 * yet, and a row whose own text is a placeholder has nothing to show.
 *
 * - 'hidden'  : the row's wording is still a placeholder → not rendered
 * - 'pending' : wording exists but the LEG-03 reference is unfilled →
 *               rendered without the reference, labelled as a draft
 * - 'passed'  : wording and reference both present
 */
import { PLACEHOLDER_RE, type ClaimRow } from './siteContent';

export type ClaimGate = 'passed' | 'pending' | 'hidden';

export function claimGate(row: ClaimRow): ClaimGate {
  if (PLACEHOLDER_RE.test(row.does) || PLACEHOLDER_RE.test(row.not)) return 'hidden';
  if (PLACEHOLDER_RE.test(row.ref)) return 'pending';
  return 'passed';
}

export function gatedClaims(rows: readonly ClaimRow[]): { row: ClaimRow; gate: ClaimGate }[] {
  return rows.map((row) => ({ row, gate: claimGate(row) })).filter((c) => c.gate !== 'hidden');
}

/**
 * The same gate for questions and answers: a question whose answer is still a bracketed placeholder (an onboarding
 * timeline, a data-ownership answer that must come from the attorney-reviewed terms) is not shown. The placeholder stays
 * in the data, pinned by `siteContent.test.ts`, and the question appears by itself once somebody supplies the answer.
 */
export function answeredQuestions<T extends { a: string }>(items: readonly T[]): T[] {
  return items.filter((item) => !PLACEHOLDER_RE.test(item.a));
}

/**
 * Wording the site must never assert. Each may appear only inside the
 * "what we will not claim" column, as a negated claim.
 */
export const FORBIDDEN_CLAIMS: readonly RegExp[] = [
  /\bensures? (?:full )?compliance\b/i,
  /\bfiles? (?:\w+ )?with the IEC\b/i,
  /\bdeletes? (?:your |all )?data\b/i,
  /\bdata never leaves South Africa\b/i,
  /\bmanages? gathering permits?\b/i,
];

/**
 * Neutral by construction: no party names on the marketing surfaces.
 * Voter-tool pages that display official register data are outside this
 * lint and are listed in docs/website-reconciliation.md.
 */
export const PARTY_NAMES: readonly RegExp[] = [
  /\bANC\b/,
  /\bEFF\b/,
  /\bIFP\b/,
  /\bActionSA\b/i,
  /\bMK Party\b/i,
  /\bVF Plus\b/i,
  /\bAfrican National Congress\b/i,
  /\bDemocratic Alliance\b/i,
  /\bEconomic Freedom Fighters\b/i,
  /\bInkatha\b/i,
  /\bPatriotic Alliance\b/i,
];

/**
 * The withdrawn councillor casework offer (decisions E2b and D11, 8 Dec 2026).
 *
 * The site once sold a ward casework product that was never built to ward councillors, at a monthly price per ward,
 * and the sales plan behind it set a target of paid ward commitments by a date. Councillors are now users of ward
 * casework, not its buyers; municipalities buy it, and it is in development with a pilot proposed through SALGA. None of
 * the old offer may come back: its price, its price unit, its product name, its purchase buttons or the sales target.
 * Negated wording ("no price is published", "it is not sold to councillors") is allowed and must stay allowed.
 */
export const WITHDRAWN_CASEWORK_OFFER: readonly RegExp[] = [
  /\bR\s?2[ ,]?500\b/i,
  /\bper ward (?:a|per) month\b/i,
  /\bCasework Tracker\b/i,
  /\bRequest a Tracker Call\b/i,
  /\bStart With One Ward\b/i,
  /\b(?:50|fifty) (?:paid )?wards?\b/i,
  /\bward commitments?\b/i,
];

/**
 * Bodies that have not agreed to be named. The first casework rewrite said SALGA "champions" the platform and that a
 * pilot was proposed with it, with no record that SALGA had agreed to either. Remove a name from this list only when that body has
 * agreed in writing to be named.
 */
export const UNCONFIRMED_PARTNERS: readonly RegExp[] = [/\bSALGA\b/i, /South African Local Government Association/i];

/** Any rand amount. Ward casework publishes no price (decision D8: a sponsor-funded pilot), so none may appear in it. */
export const RAND_AMOUNT = /\bR\s?\d/;
