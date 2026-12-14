import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  FORBIDDEN_CLAIMS,
  PARTY_NAMES,
  RAND_AMOUNT,
  UNCONFIRMED_PARTNERS,
  WITHDRAWN_CASEWORK_OFFER,
  claimGate,
  gatedClaims,
} from './claimsGate';
import {
  CASEWORK_FAQ,
  CASEWORK_INTEREST_HREF,
  CASEWORK_OFFER,
  CASEWORK_PRINCIPLES,
  CASE_STEPS,
  CLAIM_ROWS,
  CONTACT_INTERESTS,
  HERO,
  PACKAGES,
  PILOT_SCOPE,
  SITE_NAV,
} from './siteContent';

/** Source with comments removed, so prose about a rule does not trip it. */
function code(file: string): string | null {
  try {
    const src = readFileSync(path.resolve(__dirname, file), 'utf-8');
    return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  } catch {
    return null;
  }
}

const MARKETING = [
  'siteContent.ts',
  'platformContent.ts',
  'explainerVideos.ts',
  'pages/SiteWatch.tsx',
  'pages/SiteHome.tsx',
  'pages/SiteForCampaigns.tsx',
  'pages/SiteCasework.tsx',
  'pages/SiteCaseworkBrochure.tsx',
  'pages/SiteWhatsInTheApp.tsx',
  'pages/SiteCompliance.tsx',
  'pages/SitePackages.tsx',
  'pages/SitePlatform.tsx',
  'pages/SiteAbout.tsx',
  'pages/SiteLegal.tsx',
  'pages/SiteContact.tsx',
  'pages/SiteNotFound.tsx',
  'pages/SitePoll.tsx',
];

describe('claims gate (C.7)', () => {
  it('hides a placeholder row and flags one whose check is unfilled', () => {
    const base = { does: 'Does a thing', not: 'That it does more', ref: '[LEG-03 T-99]' };
    expect(claimGate(base)).toBe('pending');
    expect(claimGate({ ...base, ref: 'LEG-03 T-99' })).toBe('passed');
    expect(claimGate({ ...base, does: '[SIXTH ROW, AS IN LEG-03]' })).toBe('hidden');
  });

  it('renders no row of the live register whose wording is a placeholder', () => {
    const shown = gatedClaims(CLAIM_ROWS);
    expect(shown.length).toBeGreaterThan(0);
    for (const { row } of shown) expect(row.does).not.toMatch(/^\[/);
    expect(shown.length).toBeLessThan(CLAIM_ROWS.length);
  });
});

describe('forbidden claims', () => {
  it('appear only as the negated "not" column', () => {
    let scanned = 0;
    for (const file of MARKETING) {
      let src = code(file);
      if (src === null) continue;
      scanned++;
      if (file === 'siteContent.ts') src = src.replace(/not:\s*'[^']*'/g, '');
      for (const re of FORBIDDEN_CLAIMS) expect(src, `${file} ${re}`).not.toMatch(re);
    }
    expect(scanned).toBeGreaterThan(5);
  });
});

describe('neutrality lint', () => {
  it('finds no party name on the marketing surfaces', () => {
    for (const file of MARKETING) {
      const src = code(file);
      if (src === null) continue;
      for (const re of PARTY_NAMES) expect(src, `${file} ${re}`).not.toMatch(re);
    }
  });
});

/**
 * Every surface that once carried the councillor casework offer: the marketing files above, plus the router's enquiry
 * subjects, the page titles, the menu and footer, the shared page shell, and the in-app marketing hub's ad copy.
 */
const CASEWORK_SURFACES = [
  ...MARKETING,
  'SiteApp.tsx',
  'SiteChrome.tsx',
  'seo.ts',
  '../../site.html',
  '../modules/hub/hubData.ts',
];

describe('the withdrawn councillor casework offer (decisions E2b and D11)', () => {
  it('recognises the old offer, and lets the honest negation through', () => {
    // The guard's own near misses, so a regex that drifts is caught here rather than on a page.
    for (const old of [
      'R2,500 per ward a month',
      'R2 500',
      'Councillor Casework Tracker',
      'See the Casework Tracker',
      'Request a Tracker Call',
      'Start With One Ward.',
      '50 paid ward commitments by 31 January 2027',
      'fifty wards',
    ]) {
      expect(WITHDRAWN_CASEWORK_OFFER.some((re) => re.test(old)), old).toBe(true);
    }
    for (const fine of [
      'No price is published.',
      'It is not sold to councillors.',
      'In development: municipal pilot proposed',
      '/casework-tracker',
      'R1,800 per ward licence',
      '4,488 wards',
    ]) {
      expect(WITHDRAWN_CASEWORK_OFFER.some((re) => re.test(fine)), fine).toBe(false);
    }
  });

  it('appears on no surface of the site, in no menu and in no ad copy', () => {
    let scanned = 0;
    for (const file of CASEWORK_SURFACES) {
      const src = code(file);
      if (src === null) continue;
      scanned++;
      for (const re of WITHDRAWN_CASEWORK_OFFER) expect(src, `${file} ${re}`).not.toMatch(re);
    }
    expect(scanned).toBeGreaterThan(15);
    for (const extra of CASEWORK_SURFACES.slice(MARKETING.length)) expect(code(extra), extra).not.toBeNull();
  });

  it('names no partner that has not agreed to be named', () => {
    for (const file of CASEWORK_SURFACES) {
      const src = code(file);
      if (src === null) continue;
      for (const re of UNCONFIRMED_PARTNERS) expect(src, `${file} ${re}`).not.toMatch(re);
    }
  });

  it('puts no casework or councillor package on the published price list', () => {
    for (const p of PACKAGES) {
      expect(`${p.buyer} ${p.pkg} ${p.href}`, p.pkg).not.toMatch(/casework|councillor/i);
    }
    expect(JSON.stringify(HERO)).not.toMatch(/casework/i);
  });

  it('gives ward casework no price, and no call to action but the pilot interest', () => {
    const casework = JSON.stringify({ CASEWORK_OFFER, CASE_STEPS, CASEWORK_PRINCIPLES, PILOT_SCOPE, CASEWORK_FAQ });
    expect(casework).not.toMatch(RAND_AMOUNT);
    expect(casework).not.toMatch(/\b(?:sign[ -]?up|subscribe|buy now|free trial|start (?:a|your) (?:trial|subscription))\b/i);
    expect(CASEWORK_OFFER.cta).toBe('Register Interest in the Municipal Pilot');
    expect(CASEWORK_OFFER.status).toMatch(/^In development/);
    expect(CASEWORK_OFFER.notBuilt).toMatch(/not yet built/);
    expect(CASEWORK_INTEREST_HREF.startsWith('/contact?interest=')).toBe(true);
    expect(CONTACT_INTERESTS).toContain(decodeURIComponent(CASEWORK_INTEREST_HREF.split('=')[1]));

    for (const page of ['pages/SiteCasework.tsx', 'pages/SiteCaseworkBrochure.tsx']) {
      const src = code(page)!;
      expect(src, page).not.toMatch(RAND_AMOUNT);
      expect(src, page).not.toMatch(/\b(?:PACKAGES|VAT_NOTE|whatsAppHref|PILLARS)\b/);
      const links = [...src.matchAll(/<Link to=\{?["']?([^"'}\s>]+)/g)].map((m) => m[1]);
      for (const to of links) {
        expect(['CASEWORK_INTEREST_HREF', '/casework-tracker/brochure', '/casework-tracker'], `${page} links to ${to}`).toContain(to);
      }
    }
  });

  it('keeps ward casework out of the campaign product menu', () => {
    const campaigns = SITE_NAV.find((g) => g.label === 'For Campaigns')!;
    expect(campaigns.items.map((i) => i.href)).not.toContain('/casework-tracker');
    const municipal = SITE_NAV.find((g) => g.items.some((i) => i.href === '/casework-tracker'))!;
    expect(municipal.label).toBe('For Municipalities');
  });
});
