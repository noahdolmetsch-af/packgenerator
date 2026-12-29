// Bereich: Training, Woche und Challenge
// «Erholungszeit nach langen Tagen» (Noah «alle Ideen 1-9» 29.12.2026, Idee 6): fictional nights only.
import { describe, it, expect } from 'vitest';
import { shiftDays } from '../src/lib/daymath.js';
import { loadDays, recoveryAfter, erholungszeit, rowFor, GAP, MIN_DIP, MIN_NONE } from '../src/lib/erholung/zeit.js';

const START = '2025-06-01';
const TODAY = '2026-12-20';

/** A day table of 570 days with a small, repeatable wobble; a ride of `rideH` hours every `every` days, and `effect(k)` after it. */
function table({ every = 5, rideH = 4, effect = () => ({}), rides = Infinity } = {}) {
  const t = new Map();
  let r = 0;
  for (let i = 0; i < 570; i++) {
    const day = shiftDays(START, i);
    const wob = ((i * 7919) % 5) - 2; // −2 … 2, no pattern with `every`
    t.set(day, { day, rhr: 50 + (wob > 1 ? 1 : 0), hrv: 60 + wob, sleep: 450, time: 0, acts: [] });
  }
  const rideDays = [];
  for (let i = 30; i < 560; i += every) if (r++ < rides) rideDays.push(shiftDays(START, i));
  for (const d of rideDays) {
    t.get(d).time = rideH * 3600;
    for (const k of [1, 2, 3]) {
      const row = t.get(shiftDays(d, k));
      if (row) Object.assign(row, effect(k, row));
    }
  }
  return t;
}

describe('loadDays', () => {
  it('counts a long day once and keeps loads GAP days apart', () => {
    const t = table({ every: 1, rideH: 4, rides: 6 });
    const days = loadDays(t, 'long', START, TODAY);
    expect(days.length).toBe(2);
    expect(days[1] >= shiftDays(days[0], GAP)).toBe(true);
  });
  it('a day under three hours is no long day', () => {
    expect(loadDays(table({ rideH: 2.5 }), 'long', START, TODAY)).toEqual([]);
  });
  it('three days of three hours are a big stretch, one short day is not', () => {
    const t = table({ every: 40, rideH: 3 });
    const d = shiftDays(START, 30);
    for (const k of [1, 2]) t.get(shiftDays(d, k)).time = 3 * 3600;
    expect(loadDays(t, 'big', START, TODAY)[0]).toBe(shiftDays(d, 2));
    expect(loadDays(table({ rideH: 1 }), 'big', START, TODAY)).toEqual([]);
  });
});

describe('recoveryAfter', () => {
  it('names the days of a clear dip', () => {
    const t = table({ effect: (k, row) => (k <= 2 ? { rhr: row.rhr + 4 } : {}) });
    const r = recoveryAfter(t, 'long', TODAY);
    expect(r.verdict).toBe('dip');
    expect(r.days).toBe(2);
    expect(r.n).toBeGreaterThanOrEqual(MIN_DIP);
    expect(r.steps[0].dip.rhr).toBe(true);
    expect(r.steps[2].dip).toBe(null);
  });
  it('finds a dip in the HRV too', () => {
    const t = table({ effect: (k, row) => (k === 1 ? { hrv: row.hrv * 0.7 } : {}) });
    const r = recoveryAfter(t, 'long', TODAY);
    expect(r.verdict).toBe('dip');
    expect(r.days).toBe(1);
    expect(r.steps[0].dip.hrv).toBe(true);
  });
  it('says «none» when enough long days left no trace', () => {
    const r = recoveryAfter(table(), 'long', TODAY);
    expect(r.verdict).toBe('none');
    expect(r.days).toBe(0);
    expect(r.n).toBeGreaterThanOrEqual(MIN_NONE);
  });
  it('a better HRV after a long day is no dip', () => {
    const t = table({ effect: (k, row) => (k === 1 ? { hrv: row.hrv * 1.3 } : {}) });
    expect(recoveryAfter(t, 'long', TODAY).verdict).toBe('none');
  });
  it('says nothing with too few long days', () => {
    const r = recoveryAfter(table({ rides: 5 }), 'long', TODAY);
    expect(r.verdict).toBe('thin');
    expect(r.n).toBe(5);
  });
  it('a few loads with a big dip stay thin below MIN_DIP', () => {
    const t = table({ rides: MIN_DIP - 2, effect: (k, row) => ({ rhr: row.rhr + 6 }) });
    expect(recoveryAfter(t, 'long', TODAY).verdict).toBe('thin');
  });
  it('loads of the last days have no complete days after them and are not counted', () => {
    const t = table({ every: 1, rideH: 4, rides: 1 });
    const last = shiftDays(TODAY, -1);
    t.set(last, { day: last, rhr: 99, hrv: 5, sleep: 450, time: 5 * 3600, acts: [] });
    expect(recoveryAfter(t, 'long', TODAY).n).toBe(1);
  });
});

describe('erholungszeit and rowFor', () => {
  it('gives both kinds and picks the row of a trip', () => {
    const res = erholungszeit(table(), TODAY);
    expect(Object.keys(res)).toEqual(['long', 'big']);
    expect(rowFor(res, { days: 1, hours: 4 })?.kind).toBe('long');
    expect(rowFor(res, { days: 3 })?.kind ?? 'big').toBe('big');
    expect(rowFor(res, { hours: 9 })?.kind ?? 'big').toBe('big');
  });
  it('returns null for a thin row', () => {
    expect(rowFor(erholungszeit(table({ rides: 3 }), TODAY), { hours: 4 })).toBe(null);
  });
});
