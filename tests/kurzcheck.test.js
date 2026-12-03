// Bereich: Heute
// «Kurzcheck am Velo» (Noah 24.11.2026, Sitemap «Inspektion»): the rules of the quiet row in «Up now». Fictional data only.
import { describe, it, expect } from 'vitest';
import { checkedFor, isNear } from '../src/lib/home/kurzcheck.js';

describe('Kurzcheck: when the row shows', () => {
  it('shows from two days before the start up to the start day, never before and never after', () => {
    expect(isNear('2026-12-10', '2026-12-08')).toBe(true);
    expect(isNear('2026-12-10', '2026-12-10')).toBe(true);
    expect(isNear('2026-12-10', '2026-12-07')).toBe(false);
    expect(isNear('2026-12-10', '2026-12-11')).toBe(false);
    expect(isNear(undefined, '2026-12-10')).toBe(false);
  });
  it('is done by a finished inspection of the same bike in the three days before the start', () => {
    const ins = [{ bikeId: 'b1', done: true, date: '2026-12-08', level: 'quick' }];
    expect(checkedFor(ins, 'b1', '2026-12-10', '2026-12-09')).toBe(true);
    expect(checkedFor(ins, 'b2', '2026-12-10', '2026-12-09')).toBe(false);
    expect(checkedFor([{ ...ins[0], done: false }], 'b1', '2026-12-10', '2026-12-09')).toBe(false);
    expect(checkedFor([{ ...ins[0], date: '2026-12-06' }], 'b1', '2026-12-10', '2026-12-09')).toBe(false);
    expect(checkedFor([], 'b1', '2026-12-10', '2026-12-09')).toBe(false);
  });
});
