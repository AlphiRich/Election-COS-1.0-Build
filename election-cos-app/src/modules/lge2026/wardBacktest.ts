/**
 * Election Campaign OS — the post-election backtest, ward by ward.
 *
 * After 4 November 2026 the question is no longer "who will win" but "where did people vote, where did they not, and how
 * far did the parties move". This reads the Electoral Commission's own results (lge2026Results.ts) and answers it per ward:
 * turnout, who won, the winner's share, and — for JB Marks, the one council with a 2021 ward file — how far the winner's
 * share moved since 2021.
 *
 * TURNOUT IS ON THE PR BALLOT, per ward. A ward's PR-ballot turnout needs the per-voting-district detail (the ward results
 * carry only the ward ballot), so it is available where that detail is held — NW405 today. Elsewhere the row says
 * `turnoutBallot: 'ward'` rather than quietly substituting one ballot for the other. Ballots are never added together.
 *
 * THE SEGMENTS are the ward's winner crossed with turnout above or below the municipality's own turnout on the same
 * ballot. They are a way of grouping wards for a campaign to test, not a finding about the people in them: nothing here
 * says why anyone voted or stayed home.
 *
 * WHAT IS NOT HERE, AND WHY. No age, gender or "psychographic" figures: the Commission publishes none per ward, and an
 * estimate dressed as a ward figure is the defect this page was built to correct. No special-vote count: the results files
 * this build holds do not separate special votes.
 */
import { BASELINE_NW405_2021 } from '@/modules/analytics/baselines';
import { WARD_CORRESPONDENCE_CAVEAT } from '@/modules/analytics/wardResults2021';
import { municipality, partyId, partyLabel, turnout, wardOutcomes } from './lge2026Results';

export { WARD_CORRESPONDENCE_CAVEAT };

export interface BacktestWard {
  wardNumber: number;
  wardId: string;
  registered: number;
  /** Cast (valid + spoilt) on the ballot named by `turnoutBallot`. */
  cast: number;
  turnoutPct: number;
  turnoutBallot: 'pr' | 'ward';
  /** Short party id (ANC, DA, …) of the ward-ballot winner. */
  winnerId: string;
  winnerLabel: string;
  /** The winner's share of the ward ballot's valid votes. */
  winnerSharePct: number;
  /**
   * The winner's ward share in 2026 minus its 2021 share in the ward with the same number, in points. Null where 2021 is
   * not held for this council, or the 2026 winner was neither first nor second there in 2021 (so its share is unknown).
   * Matching by number is a correspondence, not an identity: `WARD_CORRESPONDENCE_CAVEAT`.
   */
  changeSince2021: number | null;
  independentLeads: boolean;
}

export interface BacktestSegment {
  key: string;
  winnerId: string;
  highTurnout: boolean;
  wards: number[];
  registered: number;
  cast: number;
  turnoutPct: number;
  /** Registered voters who did not cast a ballot on that ballot. */
  didNotVote: number;
}

export interface WardBacktest {
  code: string;
  name: string;
  turnoutBallot: 'pr' | 'ward';
  municipalTurnoutPct: number;
  registered: number;
  cast: number;
  wards: BacktestWard[];
  /** Turnout across the wards each party won. */
  byWinner: Array<{ winnerId: string; wards: number; turnoutPct: number }>;
  segments: BacktestSegment[];
  /** Mean change since 2021 across the wards where it is known, per winning party. */
  meanChangeSince2021: Array<{ winnerId: string; wards: number; meanPts: number }>;
}

const pct = (a: number, b: number) => (b > 0 ? (a / b) * 100 : 0);

function prCastByWard(code: string): Map<string, number> | null {
  const vds = municipality(code).votingDistrictDetail;
  if (!vds?.length) return null;
  const out = new Map<string, number>();
  for (const v of vds) {
    const b = v.ballots.pr;
    if (!b) continue;
    const cast = b.parties.reduce((s, [, x]) => s + x, 0) + b.spoilt;
    out.set(v.wardId, (out.get(v.wardId) ?? 0) + cast);
  }
  return out;
}

function share2021(wardNumber: number, id: string): number | null {
  const w = BASELINE_NW405_2021.results.wards.find((x) => x.wardNumber === wardNumber);
  if (!w) return null;
  if (w.winnerPartyId === id) return pct(w.winnerVotes, w.wardVotes);
  if (w.runnerUpPartyId === id) return pct(w.runnerUpVotes, w.wardVotes);
  return null;
}

export function wardBacktest(code: string): WardBacktest {
  const m = municipality(code);
  const prCast = prCastByWard(code);
  const ballot: 'pr' | 'ward' = prCast ? 'pr' : 'ward';
  const has2021 = code === 'NW405';

  const wards: BacktestWard[] = wardOutcomes(code).map((o) => {
    const cast = prCast ? (prCast.get(o.wardId) ?? 0) : o.valid + o.spoilt;
    const winnerId = partyId(o.winner);
    const winnerSharePct = pct(o.winnerVotes, o.valid);
    const before = has2021 && !o.independentLeads ? share2021(o.wardNumber, winnerId) : null;
    return {
      wardNumber: o.wardNumber,
      wardId: o.wardId,
      registered: o.registered,
      cast,
      turnoutPct: pct(cast, o.registered),
      turnoutBallot: ballot,
      winnerId,
      winnerLabel: partyLabel(o.winner),
      winnerSharePct,
      changeSince2021: before === null ? null : winnerSharePct - before,
      independentLeads: o.independentLeads,
    };
  });
  wards.sort((a, b) => a.wardNumber - b.wardNumber);

  const t = turnout(code, ballot);
  const municipalTurnoutPct = t.pct;
  const total = (ws: BacktestWard[]) => ({
    registered: ws.reduce((s, w) => s + w.registered, 0),
    cast: ws.reduce((s, w) => s + w.cast, 0),
  });

  const winners = [...new Set(wards.map((w) => w.winnerId))].sort(
    (a, b) => wards.filter((w) => w.winnerId === b).length - wards.filter((w) => w.winnerId === a).length || a.localeCompare(b),
  );
  const byWinner = winners.map((id) => {
    const ws = wards.filter((w) => w.winnerId === id);
    const s = total(ws);
    return { winnerId: id, wards: ws.length, turnoutPct: pct(s.cast, s.registered) };
  });

  const segments: BacktestSegment[] = [];
  for (const id of winners) {
    for (const high of [true, false]) {
      const ws = wards.filter((w) => w.winnerId === id && w.turnoutPct >= municipalTurnoutPct === high);
      if (ws.length === 0) continue;
      const s = total(ws);
      segments.push({
        key: `${id}-${high ? 'high' : 'low'}`,
        winnerId: id,
        highTurnout: high,
        wards: ws.map((w) => w.wardNumber),
        registered: s.registered,
        cast: s.cast,
        turnoutPct: pct(s.cast, s.registered),
        didNotVote: s.registered - s.cast,
      });
    }
  }

  const meanChangeSince2021 = winners
    .map((id) => {
      const xs = wards.filter((w) => w.winnerId === id && w.changeSince2021 !== null).map((w) => w.changeSince2021!);
      return { winnerId: id, wards: xs.length, meanPts: xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0 };
    })
    .filter((r) => r.wards > 0);

  return {
    code,
    name: m.name,
    turnoutBallot: ballot,
    municipalTurnoutPct,
    registered: t.registered,
    cast: t.cast,
    wards,
    byWinner,
    segments,
    meanChangeSince2021,
  };
}
