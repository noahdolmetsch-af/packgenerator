// Bereich: Auswerten und Analyse
// «Neue Bestwerte» (Noah 13.12.2026): the resting pulse that is the lowest, the HFV that is the highest «since a long time». Fictional data.
import { describe, it, expect } from 'vitest';
import { bestOf, bestsToday, bestLimits, tierOf, BEST_DAYS } from '../src/lib/auswerten/bestwert.js';
import { shiftDays } from '../src/lib/daymath.js';

const T = '2026-12-13';
/** n days up to and including T; rhr 50 every day, hrv 80 every day; `over` sets single days: { [daysAgo]: { rhr, hrv } }. */
function table(n, over = {}) {
  const t = new Map();
  for (let i = 0; i < n; i++) t.set(shiftDays(T, -i), { rhr: 50, hrv: 80, ...(over[i] ?? {}) });
  return t;
}

describe('bestOf', () => {
  it('a resting pulse lower than anything for 65 days is a best since 65 days', () => {
    const t = table(400, { 0: { rhr: 45 }, 65: { rhr: 45 }, 30: { rhr: 49 } });
    const b = bestOf(t, 'rhr', T);
    expect(b).toMatchObject({ key: 'rhr', value: 45, since: 65, record: false });
  });
  it('an equal value counts as «as good»: matched 20 days ago is no best', () => {
    expect(bestOf(table(400, { 0: { rhr: 45 }, 20: { rhr: 45 } }), 'rhr', T)).toBeNull();
  });
  it('a value that never was there is a record', () => {
    const b = bestOf(table(400, { 0: { rhr: 41 } }), 'rhr', T);
    expect(b).toMatchObject({ since: null, record: true });
  });
  it('the HFV goes the other way: higher is better', () => {
    const t = table(400, { 0: { hrv: 109 }, 6: { hrv: 122 }, 90: { hrv: 120 } });
    expect(bestOf(t, 'hrv', T)).toBeNull(); // 122 six days ago
    const t2 = table(400, { 0: { hrv: 109 }, 90: { hrv: 120 } });
    expect(bestOf(t2, 'hrv', T)).toMatchObject({ since: 90 });
  });
  it('says nothing with less history than BEST_DAYS days, and for a day without a value', () => {
    expect(bestOf(table(BEST_DAYS - 5, { 0: { rhr: 30 } }), 'rhr', T)).toBeNull();
    const t = table(400);
    t.delete(T);
    expect(bestOf(t, 'rhr', T)).toBeNull();
    expect(bestOf(table(400), 'sleep', T)).toBeNull();
  });
  it('a plain day is no best', () => {
    expect(bestOf(table(400), 'rhr', T)).toBeNull();
  });
});

describe('bestsToday', () => {
  it('one entry per key, only the keys that are a best', () => {
    const r = bestsToday(table(400, { 0: { rhr: 44, hrv: 80 } }), T);
    expect(r.map((x) => x.key)).toEqual(['rhr']);
  });
  it('looks back lookDays days when asked', () => {
    const r = bestsToday(table(400, { 2: { rhr: 44 } }), T, 3);
    expect(r[0]).toMatchObject({ key: 'rhr', day: shiftDays(T, -2) });
  });
});

describe('bestLimits and tierOf (the numbers for the phone message)', () => {
  const next = shiftDays(T, 1);
  it('a night must beat the best of each window', () => {
    // 100 days: rhr 50 except 80 days ago 44, 30 days ago 47
    const t = table(100, { 80: { rhr: 44 }, 30: { rhr: 47 } });
    const lim = bestLimits(t, 'rhr', next);
    expect(lim.find((l) => l.days === 60).limit).toBe(47);
    expect(lim.find((l) => l.days === 90).limit).toBe(44);
    expect(lim.find((l) => l.days === Infinity).limit).toBe(44);
    expect(tierOf('rhr', 46, lim)).toBe(60);
    expect(tierOf('rhr', 43, lim)).toBe(Infinity);
    expect(tierOf('rhr', 47, lim)).toBeNull(); // equal is not better
    expect(tierOf('rhr', 51, lim)).toBeNull();
  });
  it('the HFV limits are the highest of each window', () => {
    const t = table(200, { 10: { hrv: 100 }, 150: { hrv: 130 } });
    const lim = bestLimits(t, 'hrv', next);
    expect(lim.find((l) => l.days === 60).limit).toBe(100);
    expect(lim.find((l) => l.days === 180).limit).toBe(130);
    expect(tierOf('hrv', 101, lim)).toBe(90);
    expect(tierOf('hrv', 140, lim)).toBe(Infinity);
  });
  it('gives nothing with a short history', () => {
    expect(bestLimits(table(30), 'rhr', next)).toEqual([]);
    expect(tierOf('rhr', 40, [])).toBeNull();
  });
  it('is consistent with bestOf: a value that beats the limit of a tier has since >= that tier', () => {
    const base = table(400, { 65: { rhr: 45 }, 30: { rhr: 49 } });
    const lim = bestLimits(base, 'rhr', next);
    const t = new Map(base);
    t.set(next, { rhr: 44 });
    const tier = tierOf('rhr', 44, lim);
    const b = bestOf(t, 'rhr', next);
    expect(tier).toBe(Infinity);
    expect(b.record).toBe(true);
    t.set(next, { rhr: 45 });
    // 45 equals the value of 66 days ago («as good»): the best since 66 days, so the tier of 60 days, not the longer ones
    expect(tierOf('rhr', 45, lim)).toBe(60);
    expect(bestOf(t, 'rhr', next).since).toBe(66);
  });
});
