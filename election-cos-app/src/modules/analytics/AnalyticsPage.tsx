/**
 * Election Campaign OS — Analytics index
 * IC-ECOS-BUILD-2026-V2 §8. Landing page for the three sub-views, all
 * real as of session 9: Vote Calculator, Threshold Analyzer, Sentiment
 * Summary Report.
 */
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/ui';

const SUB_VIEWS = [
  { to: '/analytics/seat-calculator', label: 'Vote Calculator', description: 'MMP seat allocation (Schedule 1).' },
  {
    to: '/analytics/thresholds',
    label: 'Threshold Analyzer',
    description: 'Electoral 1% qualification threshold — not PPFA funding thresholds.',
  },
  {
    to: '/analytics/ward-comparison',
    label: 'Ward Comparison & Scenario',
    description:
      'Certified 2021 ward results, the swing each ward would need to turn, captured canvass sentiment, and a Schedule 1 projection under a swing you set.',
  },
  {
    to: '/analytics/build-review',
    label: 'Build Review',
    description:
      'Quota, seats and ward-size band recomputed from sourced figures, field roll usage, and what a supplied dashboard claimed, checked.',
  },
  {
    to: '/analytics/roll-segmentation',
    label: 'Roll Segmentation',
    description:
      'Your own voters’ roll as an aggregate — voters by ward, voting district and address density — for tenant and municipality leads. Counts only, no individual record.',
  },
  {
    to: '/analytics/voter-intelligence',
    label: 'Voter Intelligence',
    description: 'Seats, coalition arithmetic and the ward map for any of the 213 councils, from the certified 2026 results.',
  },
  {
    to: '/analytics/lge-2026-results',
    label: 'LGE 2026 Results',
    description: 'The Commission’s certified results for the North West, with the seat calculation reconciled to its own report.',
  },
  {
    to: '/analytics/backtest',
    label: 'Post-Election Backtest',
    description: 'Ward by ward after 4 November 2026: turnout, winner, change since 2021, and turnout segments for fieldwork.',
  },
  {
    to: '/analytics/lge-2026-party',
    label: 'Party Candidates and Result',
    description: 'One party’s candidates against its result in one municipality, checked against the Commission’s list.',
  },
  {
    to: '/knowledge/councillors-and-electoral-law',
    label: 'Councillors & Electoral Law',
    description:
      'How a council is made up, how its seats are allocated, how long it sits, and the Code of Conduct councillors are bound by — anchored to the Acts.',
  },
  {
    to: '/analytics/hub',
    label: 'Master Hub',
    description: 'Marketing, assets, agents, reference data and the registry in one place.',
  },
  {
    to: '/analytics/scheduled-reports',
    label: 'Sentiment Summary Report',
    description: 'Tenant-wide sentiment breakdown, on demand, CSV export.',
  },
] as const;

export function AnalyticsPage() {
  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader slug="/analytics" title="Analytics" />

      <div className="grid gap-3">
        {SUB_VIEWS.map((view) => (
          <Link
            key={view.to}
            to={view.to}
            className="bg-white border border-ink/10 rounded-lg p-4 hover:border-gold transition-colors"
          >
            <p className="text-headline-md font-display text-ink">{view.label}</p>
            <p className="text-body-md font-body text-slate mt-1">{view.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
