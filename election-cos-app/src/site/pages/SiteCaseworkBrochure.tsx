/**
 * Ward Casework and Service Delivery Platform: the one-page pilot summary (`/casework-tracker/brochure`)
 *
 * Laid out for A4 and saved as a PDF from the browser's print dialog ("Save as PDF"), so there is no separate file to
 * fall out of date. Every line comes from the same constants the casework page renders (`siteContent.ts`, taken from the
 * E06 white paper), so the summary cannot claim what the page does not.
 *
 * It replaced the councillor brochure, which carried a monthly price per ward for a product that was never built. The
 * offer was withdrawn on 8 December 2026 (decisions E2b and D11). This summary has no price and no sign-up line: it says
 * the platform is in development and asks a municipality to register interest in the pilot.
 *
 * Print styles: the site header and footer carry `print:hidden`, and this page's buttons do too.
 */
import { Link } from 'react-router-dom';
import {
  CASEWORK_FAQ,
  CASEWORK_INTEREST_HREF,
  CASEWORK_OFFER,
  CASEWORK_PRINCIPLES,
  CASE_STEPS,
  PILOT_SCOPE,
  SITE,
} from '../siteContent';
import { SiteSection } from '../SiteChrome';
import { answeredQuestions } from '../claimsGate';

const FAQ = answeredQuestions(CASEWORK_FAQ);
const SALES = SITE.mailboxes.find((m) => m.address.startsWith('sales@'))!.address;

export function SiteCaseworkBrochure() {
  return (
    <SiteSection className="pb-[88px] pt-10 print:p-0">
      <div className="mb-6 flex flex-wrap items-center gap-3 print:hidden">
        <button type="button" onClick={() => window.print()} className="site-btn-primary">
          Save as PDF
        </button>
        <Link to="/casework-tracker" className="site-btn-outline-ink">
          Back to Ward Casework
        </Link>
        <span className="text-site-caption text-slate">In the print dialog, choose &ldquo;Save as PDF&rdquo; as the printer.</span>
      </div>

      <article className="mx-auto flex max-w-[210mm] flex-col gap-8 rounded-[10px] border border-line bg-white p-10 print:max-w-none print:border-0 print:p-0">
        <header className="flex flex-col gap-3 border-b-2 border-ink pb-6">
          <p className="m-0 text-site-caption font-semibold uppercase tracking-wide text-slate">
            {CASEWORK_OFFER.audience} · {CASEWORK_OFFER.status}
          </p>
          <h1 className="m-0 font-site-display text-site-h2">{CASEWORK_OFFER.name}</h1>
          <p className="m-0 text-site-lead">{CASEWORK_OFFER.summary}</p>
          <p className="m-0">{CASEWORK_OFFER.roles}</p>
          <p className="m-0 text-site-sm">{CASEWORK_OFFER.notBuilt}</p>
        </header>

        <section aria-labelledby="b-flow">
          <h2 id="b-flow" className="m-0 mb-4 font-site-display text-site-h4">
            How a Case Is Designed to Move
          </h2>
          <ol className="m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-5 print:grid-cols-5">
            {CASE_STEPS.map((s) => (
              <li key={s.n} className="flex flex-col gap-1 rounded-md border border-line p-3">
                <span className="font-mono text-site-caption text-slate">{s.n}</span>
                <span className="font-site-display text-site-h6">{s.title}</span>
                <span className="text-site-sm">{s.body}</span>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="b-principles">
          <h2 id="b-principles" className="m-0 mb-4 font-site-display text-site-h4">
            Designed for Institutions
          </h2>
          <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-3 print:grid-cols-3">
            {CASEWORK_PRINCIPLES.map((p) => (
              <li key={p.title} className="rounded-md border border-line p-4">
                <h3 className="m-0 font-site-display text-site-h6">{p.title}</h3>
                <p className="m-0 mt-1 text-site-sm">{p.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="b-scope" className="grid grid-cols-1 gap-4 sm:grid-cols-2 print:grid-cols-2">
          <div>
            <h2 id="b-scope" className="m-0 mb-2 font-site-display text-site-h4">
              Proposed for the Pilot
            </h2>
            <ul className="m-0 flex list-disc flex-col gap-1 pl-5 text-site-sm">
              {PILOT_SCOPE.in.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="m-0 mb-2 font-site-display text-site-h4">Not in the Pilot</h2>
            <ul className="m-0 flex list-disc flex-col gap-1 pl-5 text-site-sm">
              {PILOT_SCOPE.out.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="b-faq" className="print:break-before-page">
          <h2 id="b-faq" className="m-0 mb-3 font-site-display text-site-h4">
            Questions
          </h2>
          <dl className="m-0 flex flex-col gap-4">
            {FAQ.map((item) => (
              <div key={item.q} className="print:break-inside-avoid">
                <dt className="font-semibold">{item.q}</dt>
                <dd className="m-0 mt-1 text-site-sm">{item.a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <footer className="flex flex-col gap-1 border-t border-line pt-6 text-site-sm">
          <p className="m-0 font-semibold">
            <Link to={CASEWORK_INTEREST_HREF}>{CASEWORK_OFFER.cta}</Link>
          </p>
          <p className="m-0">
            {SALES} · WhatsApp {SITE.whatsApp.display} · electioncos.co.za/casework-tracker
          </p>
          <p className="m-0 text-slate">{SITE.address}</p>
        </footer>
      </article>
    </SiteSection>
  );
}
