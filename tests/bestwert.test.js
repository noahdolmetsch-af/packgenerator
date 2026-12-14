// Bereich: Auswerten und Analyse
// «Neue Bestwerte» (Noah 13.12.2026): the resting pulse that is the lowest, the HFV that is the highest «since a long time». Fictional data.
import { describe, it, expect } from 'vitest';
import { bestOf, bestsToday, bestLimits, tierOf, beforeOf, trendBests, allTimeBests, longestSleep, rideBests, BEST_DAYS } from '../src/lib/auswerten/bestwert.js';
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

describe('what came before (A)', () => {
  it('the night of the day and the moving time of the day before; a rest day under 10 minutes', () => {
    const t = table(10, { 0: { sleep: 460 }, 1: { time: 5400 }, 2: { time: 120 } });
    expect(beforeOf(t, T)).toEqual({ sleepMin: 460, prevMove: 90, rest: false });
    expect(beforeOf(t, shiftDays(T, -1))).toMatchObject({ prevMove: 2, rest: true });
    expect(beforeOf(table(1), T)).toEqual({ sleepMin: null, prevMove: null, rest: false });
  });
});

describe('the trend (B): the mean of 7 days', () => {
  it('a week that is lower than any week for 60 days is a best of the trend', () => {
    // 100 days rhr 50, the last 7 days 46: the mean of the last 7 days is 46, lower than any week before
    const over = {};
    for (let i = 0; i < 7; i++) over[i] = { rhr: 46 };
    const r = trendBests(table(100, over), T);
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ key: 'rhr7', value: 46 });
    expect(r[0].record).toBe(true); // lower than any week in all the days there are
  });
  it('the trend is the mean of the week, not the single morning', () => {
    const r = trendBests(table(100, { 0: { rhr: 40 } }), T).filter((b) => b.key === 'rhr7');
    expect(r[0].value).toBeCloseTo(48.571, 2);
    // a week with an equal mean 30 days ago is no best
    const over = { 0: { rhr: 40 } };
    for (let i = 30; i < 36; i++) over[i] = { rhr: i === 30 ? 40 : 50 };
    expect(trendBests(table(100, over), T).filter((b) => b.key === 'rhr7')).toHaveLength(0);
  });
  it('needs 5 values of the 7', () => {
    const t = table(100);
    for (let i = 0; i < 3; i++) t.get(shiftDays(T, -i)).rhr = undefined;
    expect(trendBests(t, T).filter((b) => b.key === 'rhr7')).toHaveLength(0);
  });
});

describe('the list «Meine Bestwerte» (C and D)', () => {
  it('best day of each value, the newer day when equal; the longest night', () => {
    const t = table(50, { 10: { rhr: 43, hrv: 150, sleep: 500 }, 3: { rhr: 43, sleep: 480 } });
    const b = allTimeBests(t);
    expect(b.rhr).toEqual({ day: shiftDays(T, -3), value: 43 });
    expect(b.hrv).toEqual({ day: shiftDays(T, -10), value: 150 });
    expect(longestSleep(t)).toEqual({ day: shiftDays(T, -10), value: 500 });
    expect(allTimeBests(t, shiftDays(T, -2)).rhr).toEqual({ day: T, value: 50 });
  });
  it('the rides: longest, most climbing, highest 20-minute power (pCurve)', () => {
    const t = new Map([
      ['2026-05-01', { acts: [{ kind: 'bike', movingS: 7200, hm: 800, wDevice: true, pCurve: [[300, 250], [1200, 190]] }] }],
      ['2026-06-01', { acts: [{ kind: 'bike', movingS: 3000, hm: 1500, wDevice: true, pCurve: [[1200, 235]] }, { kind: 'run', movingS: 9000, hm: 900 }] }],
      ['2026-07-01', { acts: [{ kind: 'bike', movingS: 10800, hm: 400, wDevice: true, pCurve: [[1200, 205]] }, { kind: 'bike', movingS: 9000, hm: 100, wDevice: false, pCurve: [[1200, 300]] }, { kind: 'bike', movingS: 1200, wDevice: true, pCurve: [[1200, null]] }, { hidden: true, kind: 'bike', movingS: 99999 }] }],
    ]);
    expect(rideBests(t)).toEqual({ time: { day: '2026-07-01', value: 10800 }, hm: { day: '2026-06-01', value: 1500 }, w20: { day: '2026-06-01', value: 235 } });
    expect(rideBests(new Map())).toEqual({});
  });
});
