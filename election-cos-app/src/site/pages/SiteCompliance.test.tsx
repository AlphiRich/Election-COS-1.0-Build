// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { gatedClaims } from '../claimsGate';
import { CLAIM_ROWS, PLACEHOLDER_RE } from '../siteContent';
import { SiteCompliance } from './SiteCompliance';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.replaceChildren();
});

function mount() {
  const el = document.createElement('div');
  document.body.appendChild(el);
  act(() => createRoot(el).render(<MemoryRouter><SiteCompliance /></MemoryRouter>));
  return el;
}

describe('the compliance page', () => {
  it('prints no bracketed placeholder', () => {
    expect(mount().textContent ?? '').not.toMatch(PLACEHOLDER_RE);
  });

  it('still says which claims are waiting for their check, and does not say every claim is proved', () => {
    const el = mount();
    const pending = gatedClaims(CLAIM_ROWS).filter((c) => c.gate === 'pending').length;
    const labels = (el.textContent ?? '').match(/Draft: check pending/g) ?? [];
    expect(labels.length).toBe(pending);
    if (pending > 0) expect(el.textContent).not.toContain('the test that proves it');
  });
});
