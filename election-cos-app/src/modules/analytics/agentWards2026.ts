/**
 * Election Campaign OS — JB Marks's 2026 ward results, snapshotted for the agent.
 *
 * The Campaign Director's `get_ward_results` tool runs in the functions package, which cannot import the app's `lge2026`
 * pipeline. Like `agentBaseline2026.ts`, this snapshots only what the tool serves, computed by the app's own tested code:
 * `wardBacktest('NW405')` for turnout, winner and change since 2021, and the Commission's ward-ballot votes per party.
 *
 * Derived, never typed: `npm run gen:agent-engine` writes `NW405_WARDS_2026_DEST` from `renderNw405Wards2026()`, and
 * `agentEngineMirror.test.ts` recomputes it and compares byte-for-byte. Percentages are rounded to one decimal here, once,
 * so the agent quotes exactly what the app shows.
 */
import { municipality, partyId } from '@/modules/lge2026/lge2026Results';
import { WARD_CORRESPONDENCE_CAVEAT, wardBacktest } from '@/modules/lge2026/wardBacktest';

export const NW405_WARDS_2026_DEST = 'functions/src/agents/campaignDirector/engine/nw405-wards-2026.json';

const r1 = (x: number) => Math.round(x * 10) / 10;

export function buildNw405Wards2026() {
  const b = wardBacktest('NW405');
  const results = new Map(municipality('NW405').wardResults.map((w) => [w.wardNumber, w]));
  return {
    code: b.code,
    name: b.name,
    election: 'LGE 2026, 4 November 2026 (IEC event EEID1887)',
    source: 'Electoral Commission downloadable party results, via the ECOS lge2026 pipeline',
    turnoutBallot: b.turnoutBallot,
    municipalTurnoutPct: r1(b.municipalTurnoutPct),
    registered: b.registered,
    cast: b.cast,
    byWinner: b.byWinner.map((r) => ({ ...r, turnoutPct: r1(r.turnoutPct) })),
    segments: b.segments.map((s) => ({ ...s, turnoutPct: r1(s.turnoutPct) })),
    meanChangeSince2021: b.meanChangeSince2021.map((r) => ({ ...r, meanPts: r1(r.meanPts) })),
    changeSince2021Caveat: `Winner's 2026 ward share minus its 2021 share, only where it was first or second in 2021. ${WARD_CORRESPONDENCE_CAVEAT}`,
    wards: b.wards.map((w) => {
      const res = results.get(w.wardNumber)!;
      return {
        wardNumber: w.wardNumber,
        wardId: w.wardId,
        registered: w.registered,
        cast: w.cast,
        turnoutPct: r1(w.turnoutPct),
        winner: w.winnerId,
        winnerSharePct: r1(w.winnerSharePct),
        changeSince2021: w.changeSince2021 === null ? null : r1(w.changeSince2021),
        wardBallotValid: res.valid,
        wardBallot: res.parties.map(([name, votes]) => ({ id: partyId(name), votes })),
      };
    }),
  };
}

export function renderNw405Wards2026(): string {
  return `${JSON.stringify(buildNw405Wards2026(), null, 2)}\n`;
}
