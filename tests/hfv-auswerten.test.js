// Bereich: Heute
// «HFV in den Vordergrund» (Noah 29.11.2026 «5a»), Auswerten › Verlauf: limit, highest days, what they have in common, the match with the morning energy. Fictional data.
import { describe, it, expect } from 'vitest';
import { highLimit, topDays, commonOfHigh, feltOfHigh, MIN_HIGH, REST_MIN } from '../src/lib/auswerten/hfv.js';
import { addDays } from '../src/lib/health.js';

const T = '2026-11-20';
/** A year of days: HFV 55–74; every 10th day (not today) is a high day of 90 after a night of 8 h and a rest day before, the rest sleep 7 h and move 90 min. */
function year() {
  const table = new Map();
  for (let i = 0; i < 400; i++) {
    const day = addDays(T, -i);
    const high = i > 0 && i % 10 === 0;
    table.set(day, { hrv: high ? 90 + (i % 7) : 55 + ((i * 7) % 20), sleep: high ? 480 : 420, time: high ? 0 : 5400 });
  }
  // the day before a high day is a rest day: day i+1 is the day before day i
  for (let i = 10; i < 399; i += 10) table.get(addDays(T, -(i + 1))).time = 0;
  return table;
}

describe('the limit', () => {
  it('is the limit of the hint, or the highest 10 % when that is lower, and off when the hint is off', () => {
    const t = year();
    expect(highLimit(t, T, { min: 80, top: false })).toEqual({ on: true, limit: 80 });
    expect(highLimit(t, T, { on: false })).toEqual({ on: false, limit: null });
    // the highest 10 % of this year lie at 90+ (every 10th day), so 80 stays the lower one
    expect(highLimit(t, T, undefined).limit).toBeLessThanOrEqual(80);
    // a tiny table: no highest 10 %, the limit stays
    expect(highLimit(new Map([[addDays(T, -1), { hrv: 60 }]]), T, undefined)).toEqual({ on: true, limit: 80 });
  });
});

describe('your highest days', () => {
  it('the highest first, with the night and the day before', () => {
    const l = topDays(year(), T, 80);
    expect(l).toHaveLength(5);
    expect(l[0].hrv).toBeGreaterThanOrEqual(l[1].hrv);
    expect(l[0]).toMatchObject({ sleepMin: 480, prevMove: 0, rest: true });
    expect(REST_MIN).toBeGreaterThan(0);
  });
  it('days under the limit and today are not in it, no limit means no list', () => {
    const t = year();
    t.set(T, { hrv: 120 });
    expect(topDays(t, T, 80).every((d) => d.day !== T)).toBe(true);
    expect(topDays(t, T, 200)).toEqual([]);
    expect(topDays(t, T, null)).toEqual([]);
  });
});

describe('what they have in common', () => {
  it('sleep and the day before', () => {
    const c = commonOfHigh(year(), T, 80);
    expect(c).toMatchObject({ sleepDiff: 60 });
    expect(c.moveDiff).toBeLessThan(0);
    expect(c.n).toBeGreaterThanOrEqual(MIN_HIGH);
  });
  it('nothing to say under 5 high days or when nothing differs', () => {
    expect(commonOfHigh(year(), T, 98)).toBeNull();
    const flat = new Map();
    for (let i = 1; i < 400; i++) flat.set(addDays(T, -i), { hrv: i % 10 === 0 ? 90 : 60, sleep: 420, time: 5400 });
    expect(commonOfHigh(flat, T, 80)).toBeNull();
  });
});

describe('the match with the morning energy', () => {
  it('means of the high days and of the others, only with enough answers', () => {
    const t = year();
    const felt = new Map();
    for (let i = 1; i < 300; i++) felt.set(addDays(T, -i), { energy: i % 10 === 0 ? 9 : 6 });
    expect(feltOfHigh(t, felt, T, 80)).toEqual({ n: 29, high: 9, other: 6 });
    const few = new Map([[addDays(T, -10), { energy: 9 }]]);
    expect(feltOfHigh(t, few, T, 80)).toBeNull();
    expect(feltOfHigh(t, null, T, 80)).toBeNull();
    expect(feltOfHigh(t, felt, T, null)).toBeNull();
  });
});

/* ---- ideas 1–3 (Noah 29.11.2026 «alle 4») ---- */
import { learnLimit, recoveryAfterRides, weekHfv, GREAT, MIN_GAP, LONG_H, LOOK_AFTER } from '../src/lib/auswerten/hfv.js';

describe('a limit from your own feeling', () => {
  /** 60 days with an answer: every third day felt great (energy 9) and has an HFV of 70–75, the others 50–55 with energy 5. */
  function pairs(great = 72, rest = 52) {
    const table = new Map();
    const felt = new Map();
    for (let i = 1; i <= 60; i++) {
      const day = addDays(T, -i);
      const g = i % 3 === 0;
      table.set(day, { hrv: (g ? great : rest) + (i % 4) });
      felt.set(day, { energy: g ? 9 : 5 });
    }
    return { table, felt };
  }
  it('offers the lower quarter of your great days, rounded to 5', () => {
    const { table, felt } = pairs();
    const r = learnLimit(table, felt, T, 80);
    expect(r.limit).toBe(75);
    expect(r).toMatchObject({ n: 20 });
    expect(r.great).toBeGreaterThan(r.rest + MIN_GAP);
    expect(GREAT).toBe(8);
  });
  it('says nothing when it is near the set limit, when great days are not higher, or when answers are few', () => {
    const { table, felt } = pairs();
    expect(learnLimit(table, felt, T, 75)).toBeNull();
    expect(learnLimit(table, felt, T, 72)).toBeNull();
    const flat = pairs(53, 52);
    expect(learnLimit(flat.table, flat.felt, T, 80)).toBeNull();
    const few = pairs();
    for (const k of [...few.felt.keys()].slice(0, 45)) few.felt.delete(k);
    expect(learnLimit(few.table, few.felt, T, 80)).toBeNull();
    expect(learnLimit(table, null, T, 80)).toBeNull();
    expect(learnLimit(new Map(), felt, T, 80)).toBeNull();
  });
});

describe('after a long ride', () => {
  const ride = (h) => ({ acts: [{ kind: 'bike', movingS: h * 3600 }] });
  /** A year of HFV 60 ± 4; on every 20th day a long ride after which the HFV is low (50) for `low` days. */
  function table(low) {
    const t = new Map();
    for (let i = 0; i < 400; i++) t.set(addDays(T, -i), { hrv: 56 + (i % 9) });
    for (let i = 10; i < 380; i += 20) {
      t.get(addDays(T, -i)).acts = ride(4).acts;
      for (let k = 1; k <= low; k++) t.get(addDays(T, -i + k)).hrv = 45;
    }
    return t;
  }
  it('counts the days until your HFV is back at the usual one (the middle one of all rides)', () => {
    expect(recoveryAfterRides(table(0), T)).toMatchObject({ days: 1 });
    expect(recoveryAfterRides(table(1), T)).toMatchObject({ days: 2 });
    expect(recoveryAfterRides(table(2), T)).toMatchObject({ days: 3 });
    const r = recoveryAfterRides(table(LOOK_AFTER), T);
    expect(r.days).toBe(LOOK_AFTER + 1);
    expect(r.later).toBe(r.n);
    expect(LONG_H).toBe(3);
  });
  it('says nothing under 4 rides, with short rides only, or without a usual range', () => {
    const short = table(2);
    for (const d of short.values()) if (d.acts) d.acts = ride(1.5).acts;
    expect(recoveryAfterRides(short, T)).toBeNull();
    const t = new Map([...table(2)].slice(0, 25));
    expect(recoveryAfterRides(t, T)).toBeNull();
    expect(recoveryAfterRides(new Map(), T)).toBeNull();
  });
});

describe('the sentence of the week', () => {
  const MON = '2026-11-16';
  const SUN = '2026-11-22';
  function t(week) {
    const m = new Map();
    for (let i = 1; i <= 200; i++) m.set(addDays(MON, -i), { hrv: 60 });
    week.forEach((v, i) => v != null && m.set(addDays(MON, i), { hrv: v }));
    return m;
  }
  it('is the mean of the week against your usual', () => {
    expect(weekHfv(t([66, 70, 68, null, 72, 64, 70]), MON, SUN)).toEqual({ v: 68, diff: 8, n: 6, lo: 60, hi: 60, place: 'above' });
    expect(weekHfv(t([50, 52, 54, 50, 52, 54, 52]), MON, SUN)).toMatchObject({ v: 52, diff: -8, place: 'below' });
    expect(weekHfv(t([60, 61, 60, 61, 60, 61, 60]), MON, SUN).diff).toBe(0);
    expect(weekHfv(t([60, 60, 60, 60, 60, 60, 60]), MON, SUN).place).toBe('in');
  });
  it('needs 3 days with a value and a usual range', () => {
    expect(weekHfv(t([70, 70, null, null, null, null, null]), MON, SUN)).toBeNull();
    expect(weekHfv(new Map([[MON, { hrv: 70 }], [addDays(MON, 1), { hrv: 70 }], [addDays(MON, 2), { hrv: 70 }]]), MON, SUN)).toBeNull();
  });
});

describe('resting pulse after a long ride (Noah 09.12.2026, Idee 12)', () => {
  const ride = (h) => ({ acts: [{ kind: 'bike', movingS: h * 3600 }] });
  /** A year of resting pulse 50 to 52 (usual 51); on every 20th day a long ride, after which it is 60 for `high` days. */
  function table(high) {
    const t = new Map();
    for (let i = 0; i < 400; i++) t.set(addDays(T, -i), { rhr: 50 + (i % 3) });
    for (let i = 10; i < 380; i += 20) {
      t.get(addDays(T, -i)).acts = ride(4).acts;
      for (let k = 1; k <= high; k++) t.get(addDays(T, -i + k)).rhr = 60;
    }
    return t;
  }
  it('counts the days until the resting pulse is at or under the usual one', () => {
    expect(recoveryAfterRides(table(0), T, 'rhr')).toMatchObject({ days: 1, usual: 51 });
    expect(recoveryAfterRides(table(1), T, 'rhr')).toMatchObject({ days: 2 });
    expect(recoveryAfterRides(table(2), T, 'rhr')).toMatchObject({ days: 3 });
    const r = recoveryAfterRides(table(LOOK_AFTER), T, 'rhr');
    expect(r.days).toBe(LOOK_AFTER + 1);
    expect(r.later).toBe(r.n);
  });
  it('keeps the HRV answer as it was and says nothing without a resting pulse', () => {
    const t = table(1);
    expect(recoveryAfterRides(t, T)).toBeNull(); // no hrv in this table
    const none = new Map([...t].map(([d, row]) => [d, { acts: row.acts }]));
    expect(recoveryAfterRides(none, T, 'rhr')).toBeNull();
  });
});
