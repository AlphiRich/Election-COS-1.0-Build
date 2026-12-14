/**
 * The backtest reproduces, from the Commission's own files, the figures the 14 December 2026 JB Marks backtest page
 * quoted (computed independently by ESP from the same results). Each assertion is a figure on that page.
 */
import { describe, expect, it } from 'vitest';
import { municipality, MUNICIPALITY_CODES } from './lge2026Results';
import { wardBacktest } from './wardBacktest';

const b = wardBacktest('NW405');
const ward = (n: number) => b.wards.find((w) => w.wardNumber === n)!;

describe('wardBacktest NW405 — agrees with the published backtest', () => {
  it('municipal PR turnout: 70,531 of 131,963 = 53.4%', () => {
    expect([b.cast, b.registered, b.turnoutBallot]).toEqual([70531, 131963, 'pr']);
    expect(b.municipalTurnoutPct.toFixed(1)).toBe('53.4');
  });

  it('per-ward PR cast sums to the municipal PR cast, and registrations to the roll', () => {
    expect(b.wards).toHaveLength(34);
    expect(b.wards.reduce((s, w) => s + w.cast, 0)).toBe(b.cast);
    expect(b.wards.reduce((s, w) => s + w.registered, 0)).toBe(b.registered);
  });

  it('the corrected ward turnouts (24, 31, 32) are turnout, not the winner share', () => {
    expect([ward(24).turnoutPct, ward(24).winnerSharePct].map((x) => x.toFixed(1))).toEqual(['63.5', '76.9']);
    expect([ward(31).turnoutPct, ward(31).winnerSharePct].map((x) => x.toFixed(1))).toEqual(['60.5', '32.2']);
    expect([ward(32).turnoutPct, ward(32).winnerSharePct].map((x) => x.toFixed(1))).toEqual(['47.2', '69.9']);
    expect([ward(24).registered, ward(24).cast]).toEqual([2405, 1527]);
  });

  it('turnout by winner: DA wards 58.2%, ANC wards 50.7%', () => {
    expect(b.byWinner.map((r) => [r.winnerId, r.wards, r.turnoutPct.toFixed(1)])).toEqual([
      ['ANC', 22, '50.7'],
      ['DA', 12, '58.2'],
    ]);
  });

  it('the four segments: winner × turnout against the municipal figure', () => {
    const seg = Object.fromEntries(b.segments.map((s) => [s.key, [s.wards.length, s.registered, s.didNotVote, s.turnoutPct.toFixed(1)]]));
    expect(seg).toEqual({
      'DA-high': [8, 30974, 10710, '65.4'],
      'DA-low': [4, 17928, 9740, '45.7'],
      'ANC-high': [6, 20936, 9009, '57.0'],
      'ANC-low': [16, 62125, 31973, '48.5'],
    });
    expect(b.segments.flatMap((s) => s.wards).sort((x, y) => x - y)).toEqual(b.wards.map((w) => w.wardNumber));
  });

  it('change since 2021 only where the 2021 share is known (winner or runner-up there)', () => {
    expect(ward(29).changeSince2021?.toFixed(1)).toBe('-32.0');
    expect(ward(34).changeSince2021?.toFixed(1)).toBe('0.6');
    expect(ward(21).changeSince2021).toBeNull(); // the DA was neither first nor second in ward 21 in 2021
  });
});

describe('wardBacktest elsewhere — never substitutes one ballot for another silently', () => {
  it('falls back to the ward ballot, and says so, where no voting-district detail is held', () => {
    const other = MUNICIPALITY_CODES.find((c) => !municipality(c).votingDistrictDetail)!;
    const r = wardBacktest(other);
    expect(r.turnoutBallot).toBe('ward');
    expect(r.wards.every((w) => w.turnoutBallot === 'ward' && w.changeSince2021 === null)).toBe(true);
  });
});
