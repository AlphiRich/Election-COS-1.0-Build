/**
 * Ward Casework and Service Delivery Platform, for municipalities (`/casework-tracker`)
 *
 * This page used to sell a "Councillor Casework Tracker" to ward councillors, with a monthly price per ward. That
 * product was never built, and the offer was withdrawn on 8 December 2026 (decisions E2b and D11): ward casework is now
 * a separate product for municipalities (Elephant E06), in development, with a pilot proposed through SALGA.
 * Councillors are its users, not its buyers.
 *
 * So the page says what is planned and says plainly that it is not built. Every line comes from `siteContent.ts`, which
 * takes it from the E06 white paper. There is no price, no purchase or sign-up button, and no example presented as a
 * working screen. The one call to action is the existing contact form, opened with the pilot interest selected.
 *
 * It stays visibly apart from the campaign product: no campaign pillars, packages or campaign enquiry links here.
 */
import { Link } from 'react-router-dom';
import {
  CASEWORK_FAQ,
  CASEWORK_INTEREST_HREF,
  CASEWORK_OFFER,
  CASEWORK_PRINCIPLES,
  CASE_STEPS,
  PILOT_SCOPE,
} from '../siteContent';
import { CtaBand, Eyebrow, SiteCard, SiteSection } from '../SiteChrome';
import { answeredQuestions } from '../claimsGate';

const FAQ = answeredQuestions(CASEWORK_FAQ);

export function SiteCasework() {
  return (
    <>
      {/* ------------------------------------------------------- hero */}
      <SiteSection className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] items-end gap-12 pb-[72px] pt-[88px]">
        <div className="flex flex-col gap-5">
          <Eyebrow>{CASEWORK_OFFER.audience}</Eyebrow>
          <h1 className="m-0 font-site-display text-site-h3 md:text-site-hero">{CASEWORK_OFFER.name}</h1>
          <p className="m-0 max-w-[32em] text-site-lead">{CASEWORK_OFFER.summary}</p>
          <p className="m-0 max-w-[32em] text-site-base">{CASEWORK_OFFER.roles}</p>
        </div>

        <SiteCard className="flex flex-col gap-4 p-8">
          <p className="m-0 text-site-caption text-slate">Status</p>
          <p className="m-0 font-site-display text-site-h4">{CASEWORK_OFFER.status}</p>
          <p className="m-0 text-site-sm">{CASEWORK_OFFER.notBuilt}</p>
          <div className="flex flex-wrap gap-3">
            <Link to={CASEWORK_INTEREST_HREF} className="site-btn-primary">
              {CASEWORK_OFFER.cta}
            </Link>
            <Link to="/casework-tracker/brochure" className="site-btn-outline-ink">
              Print the Pilot Summary
            </Link>
          </div>
        </SiteCard>
      </SiteSection>

      {/* --------------------------------------------------- case flow */}
      <section aria-labelledby="flow-h" className="bg-ink text-paper">
        <div className="mx-auto max-w-[1200px] px-6 py-20">
          <h2 id="flow-h" className="mb-2 mt-0 font-site-display text-site-h3">
            How a Case Is Designed to Move
          </h2>
          <p className="mb-10 mt-0 text-site-sm text-line">A proposed design. It is not yet built.</p>
          <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(100%,190px),1fr))] gap-4 p-0">
            {CASE_STEPS.map((s) => (
              <li
                key={s.n}
                className="flex flex-col gap-2.5 rounded-[10px] border border-teal bg-teal/20 p-6"
              >
                <span className="font-mono text-site-caption text-gold">{s.n}</span>
                <span className="font-site-display text-site-h6">{s.title}</span>
                <span className="text-site-sm text-line">{s.body}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* -------------------------------------------------- principles */}
      <SiteSection
        label="Designed for Institutions"
        className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-5 py-[88px]"
      >
        {CASEWORK_PRINCIPLES.map((p) => (
          <article
            key={p.title}
            className="flex flex-col gap-2.5 rounded-[10px] border border-line bg-white p-7"
          >
            <h3 className="m-0 font-site-display text-site-h6">{p.title}</h3>
            <p className="m-0 text-site-base">{p.body}</p>
          </article>
        ))}
      </SiteSection>

      {/* ------------------------------------------------- pilot scope */}
      <SiteSection
        labelledBy="scope-h"
        className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] gap-5 pb-[88px]"
      >
        <SiteCard className="flex flex-col gap-3 p-8">
          <h2 id="scope-h" className="m-0 font-site-display text-site-h4">
            Proposed for the Pilot
          </h2>
          <ul className="m-0 flex list-disc flex-col gap-2 pl-5">
            {PILOT_SCOPE.in.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </SiteCard>
        <SiteCard className="flex flex-col gap-3 p-8">
          <h2 className="m-0 font-site-display text-site-h4">Not in the Pilot</h2>
          <ul className="m-0 flex list-disc flex-col gap-2 pl-5">
            {PILOT_SCOPE.out.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </SiteCard>
      </SiteSection>

      {/* --------------------------------------------------- questions */}
      <section aria-labelledby="faq-h" className="border-t border-line bg-white">
        <div className="mx-auto max-w-[820px] px-6 py-20">
          <h2 id="faq-h" className="mb-6 mt-0 font-site-display text-site-h3">
            Questions
          </h2>
          {FAQ.map((item, i) => (
            <details
              key={item.q}
              open={i === 0}
              className={`border-t border-line py-[18px] ${
                i === FAQ.length - 1 ? 'border-b' : ''
              }`}
            >
              <summary className="min-h-[28px] cursor-pointer text-site-h6 font-semibold">
                {item.q}
              </summary>
              <p className="mb-0 mt-2.5">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <CtaBand headingId="cta-h" heading="A Municipality, a Province or SALGA?">
        <Link to={CASEWORK_INTEREST_HREF} className="site-btn-primary">
          {CASEWORK_OFFER.cta}
        </Link>
        <Link to="/casework-tracker/brochure" className="site-btn-outline-paper">
          Print the Pilot Summary
        </Link>
      </CtaBand>
    </>
  );
}
