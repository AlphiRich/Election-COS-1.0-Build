// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import {
  CASEWORK_FAQ,
  CASEWORK_OFFER,
  CASEWORK_PRINCIPLES,
  CASE_STEPS,
  PLACEHOLDER_RE,
} from '../siteContent';
import { RAND_AMOUNT, WITHDRAWN_CASEWORK_OFFER } from '../claimsGate';
import { SiteCasework } from './SiteCasework';
import { SiteCaseworkBrochure } from './SiteCaseworkBrochure';
import { readFileSync } from 'node:fs';
import path from 'node:path';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.replaceChildren();
});

function mount(Page: () => JSX.Element = SiteCaseworkBrochure) {
  const el = document.createElement('div');
  document.body.appendChild(el);
  act(() => createRoot(el).render(<MemoryRouter><Page /></MemoryRouter>));
  return el;
}

describe('the ward casework page and its pilot summary', () => {
  it('the summary carries the page’s own steps, principles, status, questions and contact line', () => {
    const text = mount().textContent ?? '';
    for (const s of CASE_STEPS) expect(text).toContain(s.title);
    for (const p of CASEWORK_PRINCIPLES) expect(text).toContain(p.title);
    expect(text).toContain(CASEWORK_OFFER.name);
    expect(text).toContain(CASEWORK_OFFER.status);
    expect(text).toContain(CASEWORK_FAQ[0].q);
    expect(text).toContain('sales@electioncos.co.za');
  });

  it('says on both surfaces that it is in development and not yet built, and shows no price or old offer', () => {
    for (const Page of [SiteCaseworkBrochure, SiteCasework]) {
      const el = mount(Page);
      const text = el.textContent ?? '';
      expect(text, Page.name).toContain('In development');
      expect(text, Page.name).toContain('not yet built');
      expect(text, Page.name).toContain('Register Interest in the Municipal Pilot');
      expect(text, Page.name).not.toMatch(RAND_AMOUNT);
      for (const re of WITHDRAWN_CASEWORK_OFFER) expect(text, `${Page.name} ${re}`).not.toMatch(re);
      expect(text, Page.name).not.toMatch(PLACEHOLDER_RE);
      // The data-ownership answer waits for the attorney-reviewed terms, so it is not shown yet.
      expect(text, Page.name).not.toContain('Who Owns the Case Data?');
      document.body.replaceChildren();
    }
  });

  it('sends every call to action to the existing contact form with the pilot interest selected', () => {
    const el = mount(SiteCasework);
    const hrefs = [...el.querySelectorAll('a')].map((a) => a.getAttribute('href'));
    const interest = hrefs.filter((h) => h?.startsWith('/contact'));
    expect(interest.length).toBe(2);
    for (const h of interest) {
      expect(decodeURIComponent(h!.split('interest=')[1])).toBe('Municipal casework pilot: register interest');
    }
    expect(hrefs.filter((h) => !h?.startsWith('/contact'))).toEqual([
      '/casework-tracker/brochure',
      '/casework-tracker/brochure',
    ]);
  });

  it('is what both "Print the Pilot Summary" buttons open', () => {
    const page = readFileSync(path.resolve(__dirname, 'SiteCasework.tsx'), 'utf8');
    const links = [...page.matchAll(/<Link to="([^"]+)"[^>]*>\s*Print the Pilot Summary/g)].map((m) => m[1]);
    expect(links).toEqual(['/casework-tracker/brochure', '/casework-tracker/brochure']);
  });
});
