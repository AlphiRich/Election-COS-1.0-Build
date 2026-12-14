/**
 * Election Campaign OS — the post-election backtest (/analytics/backtest)
 *
 * Ward by ward: who turned out, who won, by how much, and how far the winner moved since 2021. Every figure comes from
 * the Electoral Commission's results through wardBacktest.ts; the segments are groupings for a campaign to test, not
 * findings about voters. No age, gender or attitude figures appear, because none are published per ward.
 */
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BasisNote, Card, Field, PageHeader, SectionLabel, StatTile, Table, Td, Th } from '@/components/ui';
import { MUNICIPALITY_CODES, municipality } from './lge2026Results';
import { WARD_CORRESPONDENCE_CAVEAT, wardBacktest } from './wardBacktest';

const n = (v: number) => v.toLocaleString('en-ZA');
const p1 = (v: number) => v.toFixed(1);
const signed = (v: number) => `${v > 0 ? '+' : ''}${v.toFixed(1)}`;

export function BacktestPage() {
  const [code, setCode] = useState('NW405');
  const b = useMemo(() => wardBacktest(code), [code]);
  const byTurnout = useMemo(() => [...b.wards].sort((x, y) => x.turnoutPct - y.turnoutPct), [b]);
  const ballotName = b.turnoutBallot === 'pr' ? 'PR ballot' : 'ward ballot';
  const has2021 = b.wards.some((w) => w.changeSince2021 !== null);

  return (
    <div className="space-y-6">
      <PageHeader slug="/analytics/backtest" title="Post-Election Backtest" />
      <BasisNote>
        From the Electoral Commission&rsquo;s results for 4 November 2026 (see{' '}
        <Link to="/analytics/lge-2026-results">LGE 2026 Results</Link>). Turnout is cast votes over registered voters on the{' '}
        {ballotName}, per ward; ballots are never added together.{' '}
        {b.turnoutBallot === 'ward' &&
          'Per-ward PR-ballot turnout needs voting-district detail, which this build holds only for JB Marks, so this council shows the ward ballot. '}
        The results files do not separate special votes, and the Commission publishes no age or gender breakdown per ward, so
        neither appears here.
      </BasisNote>

      <Card>
        <Field label="Municipality">
          {(props) => (
            <select {...props} value={code} onChange={(e) => setCode(e.target.value)}>
              {MUNICIPALITY_CODES.map((c) => (
                <option key={c} value={c}>
                  {c} {municipality(c).name}
                </option>
              ))}
            </select>
          )}
        </Field>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile
          label={`Turnout, ${b.turnoutBallot === 'pr' ? 'PR' : 'Ward'} Ballot`}
          value={`${p1(b.municipalTurnoutPct)}%`}
          sub={`${n(b.cast)} cast of ${n(b.registered)}`}
          emphasis
        />
        {b.byWinner.slice(0, 2).map((r) => (
          <StatTile key={r.winnerId} label={`Turnout Where ${r.winnerId} Won`} value={`${p1(r.turnoutPct)}%`} sub={`${r.wards} wards`} />
        ))}
        {b.meanChangeSince2021[0] && (
          <StatTile
            label={`${b.meanChangeSince2021[0].winnerId} Share Since 2021`}
            value={`${signed(b.meanChangeSince2021[0].meanPts)} pts`}
            sub={`Mean over ${b.meanChangeSince2021[0].wards} wards it won`}
          />
        )}
      </div>

      <Card>
        <SectionLabel as="h2">Turnout Segments</SectionLabel>
        <p className="mt-2 text-body-md font-body text-slate">
          Wards grouped by winner and by turnout above or below the municipality&rsquo;s {p1(b.municipalTurnoutPct)}%. Who
          stayed home, and why, is a question for fieldwork; these groups say only where.
        </p>
        <Table caption="Turnout segments">
          <thead>
            <tr>
              <Th>Segment</Th>
              <Th>Wards</Th>
              <Th numeric>Registered</Th>
              <Th numeric>Turnout</Th>
              <Th numeric>Did not vote</Th>
            </tr>
          </thead>
          <tbody>
            {b.segments.map((s) => (
              <tr key={s.key}>
                <Td>
                  {s.winnerId}, {s.highTurnout ? 'higher' : 'lower'} turnout
                </Td>
                <Td mono>{s.wards.join(', ')}</Td>
                <Td numeric>{n(s.registered)}</Td>
                <Td numeric>{p1(s.turnoutPct)}%</Td>
                <Td numeric>{n(s.didNotVote)}</Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>

      <Card>
        <SectionLabel as="h2">All Wards, Lowest Turnout First</SectionLabel>
        <Table caption="Every ward's turnout, winner and winner's share">
          <thead>
            <tr>
              <Th>Ward</Th>
              <Th>Won</Th>
              <Th numeric>Registered</Th>
              <Th numeric>Voted</Th>
              <Th numeric>Turnout</Th>
              <Th numeric>Winner share</Th>
              {has2021 && <Th numeric>Since 2021</Th>}
            </tr>
          </thead>
          <tbody>
            {byTurnout.map((w) => (
              <tr key={w.wardId}>
                <Td mono>{w.wardNumber}</Td>
                <Td>{w.independentLeads ? 'Independents (merged)' : w.winnerId}</Td>
                <Td numeric>{n(w.registered)}</Td>
                <Td numeric>{n(w.cast)}</Td>
                <Td numeric>{p1(w.turnoutPct)}%</Td>
                <Td numeric>{p1(w.winnerSharePct)}%</Td>
                {has2021 && <Td numeric>{w.changeSince2021 === null ? 'not held' : signed(w.changeSince2021)}</Td>}
              </tr>
            ))}
          </tbody>
        </Table>
        {has2021 && (
          <p className="mt-3 text-body-md font-body text-slate">
            Since 2021: the winner&rsquo;s 2026 ward share minus its 2021 share, shown only where it was first or second in
            2021. {WARD_CORRESPONDENCE_CAVEAT}
          </p>
        )}
      </Card>
    </div>
  );
}
