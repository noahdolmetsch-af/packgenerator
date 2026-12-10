// Bereich: Auswerten und Analyse
// «Zahlen-Wächter Woche» (Noah 05.12.2026 «1a»): for the SAME week the report, the week volume, the Wochenrückblick and the usual week say
// the same hours, units and days. The week is Monday to Sunday everywhere. Fictional data; calendar days as text.
import { describe, it, expect } from 'vitest';
import { rangeOf } from '../src/lib/flow/zeitraum.js';
import { prevRange } from '../src/lib/auswerten/woche.js';
import { einheiten } from '../src/lib/flow/einheiten.js';
import { totals, training, windowOf } from '../src/lib/flow/sportjahr.js';
import { weekTotals } from '../src/lib/flow/hakenzahlen.js';
import { weekCalc, moveLog } from '../src/lib/weekcalc.js';
import { weekAhead } from '../src/lib/weekreview.js';

const TODAY = '2026-12-05'; // a Saturday; the week runs Monday 30.11. to Sunday 06.12.
const MONDAY = '2026-11-30';
const acts = [
  { id: 'gym', name: 'Gym', ring: 'move', goals: [{ id: 'g', count: 2, days: 7 }] },
  { id: 'yoga', name: 'Yoga', ring: 'move', goals: [{ id: 'g', count: 1, days: 7 }], minMin: 30 },
  { id: 'teeth', name: 'Teeth', ring: 'move', perTap: 1, goals: [{ id: 'g', count: 1, days: 1 }] }, // a daily habit
];
const tick = (id, actId, day, min) => ({ id, actId, day, at: `${day}T18:00:00+01:00`, ...(min ? { min } : {}) });
const log = [
  tick('a1', 'gym', '2026-11-29', 60), // Sunday BEFORE the week: belongs to last week, not to «this week»
  tick('a2', 'gym', '2026-11-30', 45),
  tick('a3', 'yoga', '2026-12-02'), // no minutes: estimated
  tick('a4', 'gym', '2026-12-04', 50),
  ...['2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05'].map((d, i) => tick(`t${i}`, 'teeth', d)), // brushing teeth every day
  tick('b1', 'gym', '2026-11-23', 60),
  tick('b2', 'gym', '2026-11-25', 60),
];
const data = { acts: [], log, flowActs: acts, usual: {}, map: {} };
const mine = (from, to) => training(einheiten({ log: moveLog(log, acts), acts, activities: [] })).filter((u) => u.day >= from && u.day <= to);

describe('one week, one calculation', () => {
  it('the period «week» is Monday to Sunday', () => {
    expect(rangeOf({ mode: 'week', back: 0 }, TODAY)).toMatchObject({ from: MONDAY, to: TODAY });
    expect(rangeOf({ mode: 'week', back: 1 }, TODAY)).toMatchObject({ from: '2026-11-23', to: '2026-11-29' });
  });
  it('the report, the week volume and the Wochenrückblick count the same hours, units and days', () => {
    const win = windowOf(rangeOf({ mode: 'week', back: 0 }, TODAY), [], TODAY);
    const report = totals(mine(win.from, win.to));
    const calc = weekCalc(data, MONDAY, TODAY);
    const pensum = weekTotals(mine('2026-01-01', TODAY), TODAY, 10).weeks.at(-1);
    expect(report.mins * 60).toBe(calc.secs);
    expect(report.n).toBe(calc.n);
    expect(report.days).toBe(calc.days.length);
    expect(pensum.min).toBe(report.mins);
    expect(pensum.key).toBe(MONDAY);
    expect(report.n).toBe(3); // the daily habit and the Sunday of last week are not in it
  });
  it('a running week meets the same days of the week before', () => {
    expect(prevRange({ mode: 'week', back: 0 }, TODAY)).toEqual({ from: '2026-11-23', to: '2026-11-28', part: true });
    expect(prevRange({ mode: 'week', back: 1 }, TODAY)).toEqual({ from: '2026-11-16', to: '2026-11-22' });
  });
  it('«your usual week» in the outlook is worked out from the same hours', () => {
    const secsOf = (m) => weekCalc(data, m, '2026-12-06').secs;
    const ahead = weekAhead([], [], MONDAY, TODAY, secsOf);
    // no Strava load: the series is the time of the shared calculation
    expect(ahead).not.toBeNull();
    expect(ahead.secs).toBe(weekCalc(data, MONDAY, TODAY).secs);
  });
});
