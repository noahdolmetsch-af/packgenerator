// Bereich: Auswerten und Analyse
// Lernkreislauf (Auswerten P2): a kept try is looked at again 4 weeks after its end; nothing new is stored.
import { describe, it, expect } from 'vitest';
import { newExp } from '../src/lib/ruhig/versuche.js';
import { addDays } from '../src/lib/ruhig/base.js';
import { recheckOf, lastDoneTry, canRecheck, triedEnd, recheckFrom, RECHECK_AFTER } from '../src/lib/ruhig/nachpruefung.js';

const FROM = '2026-10-01';
const kept = (extra = {}) => ({ ...newExp({ q: 'Sauna?', from: FROM, days: 14, metric: 'hrv' }, 'x1'), review: { learned: '', keep: 'keep', at: '2026-10-15' }, ...extra });
/** a small daily wiggle so the spread is not 0 */
const wig = (d) => [0, 1, -1, 2, -2][Number(d.slice(8, 10)) % 5];
/** before the try 48, during it 52, after the try `after` */
const series = (after) => (d) => (d < FROM ? 48 + wig(d) : d <= '2026-10-14' ? 52 + wig(d) : after + wig(d));

describe('which tries are looked at again', () => {
  it('only kept tries with a day value (not a ride value)', () => {
    expect(canRecheck(kept())).toBe(true);
    expect(canRecheck(kept({ review: { learned: '', keep: 'drop', at: '2026-10-15' } }))).toBe(false);
    expect(canRecheck(kept({ metric: undefined }))).toBe(false);
    expect(canRecheck(kept({ metric: 'spd' }))).toBe(false);
  });
  it('the end is the early end when there is one; data starts the length of the try before it', () => {
    expect(triedEnd(kept())).toBe('2026-10-14');
    expect(triedEnd(kept({ stopped: '2026-10-08' }))).toBe('2026-10-08');
    expect(recheckFrom(kept())).toBe('2026-09-17');
  });
});

describe('the look again', () => {
  it('before 4 weeks it only says when', () => {
    expect(recheckOf(kept(), series(52), '2026-10-20')).toEqual({ due: false, at: addDays('2026-10-14', RECHECK_AFTER) });
  });
  it('holds when the value still clearly differs the same way', () => {
    const r = recheckOf(kept(), series(52), '2026-11-20');
    expect(r).toMatchObject({ due: true, tried: 'up', verdict: 'holds', weeks: 5 });
    expect(r.now.mean).toBeGreaterThan(r.before.mean);
  });
  it('faded when the difference is gone, turned when it goes the other way', () => {
    expect(recheckOf(kept(), series(48), '2026-11-20').verdict).toBe('faded');
    expect(recheckOf(kept(), series(42), '2026-11-20').verdict).toBe('turned');
  });
  it('few values: says so, never a 0', () => {
    const r = recheckOf(kept(), (d) => (d < '2026-11-09' ? series(52)(d) : null), '2026-11-20');
    expect(r.verdict).toBe('few');
    expect(r.diff).toBeNull();
  });
  it('not for a try still waiting for its look back', () => {
    expect(recheckOf({ ...kept(), review: null }, series(52), '2026-11-20')).toBeNull();
  });
});

describe('the outcome in «Gut tut»', () => {
  it('the newest finished try with the same question', () => {
    const a = kept();
    const b = kept({ id: 'x2', from: '2026-11-01' });
    const open = { ...kept({ id: 'x3', from: '2026-12-01' }), review: null };
    expect(lastDoneTry([a, open, b], 'Sauna?', '2026-12-05').id).toBe('x2');
    expect(lastDoneTry([a], 'Other?', '2026-12-05')).toBeNull();
  });
});
