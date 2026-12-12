// Bereich: Auswerten und Analyse
// «Selber nachrechnen» (Noah 07.12.2026): the steps shown add up to the numbers of «Form und Erholung».
import { describe, it, expect } from 'vitest';
import { explainDay, pickDays, defaultDay, step, trySpans, cleanSpan, DEFAULT_SPANS, SPAN_MIN, SPAN_MAX } from '../src/lib/flow/form/nachrechnen.js';
import { dayLoads, formSeries, K_FIT, K_FAT } from '../src/lib/form.js';

const OPTS = { ftp: 235, rest: 55, max: 179 };
const ride = (day, np, secs, extra = {}) => ({ day, name: 'Ride', wDevice: true, wNorm: np, movingS: secs, ...extra });
const ACTS = [
  ride('2026-12-01', 200, 5400),
  ride('2026-12-03', 180, 3600),
  { day: '2026-12-05', name: 'Run', movingS: 2400, hrAvg: 150 },
  { day: '2026-12-06', name: 'Spin', effort: 55, movingS: 1800 },
  ride('2026-12-06', 150, 3600),
];

describe('explainDay', () => {
  it('power: (NP ÷ FTP)² × hours × 100, the example 200 W for 1.5 h gives 109', () => {
    const x = explainDay(ACTS, OPTS, '2026-12-01');
    expect(x.items).toHaveLength(1);
    expect(x.items[0]).toMatchObject({ how: 'power', np: 200, ftp: 235, hours: 1.5, load: 109 });
    expect(x.load).toBe(109);
  });

  it('the steps add up to the numbers of the series, for every day', () => {
    const series = formSeries(dayLoads(ACTS, OPTS), '2026-11-20', '2026-12-07');
    for (const row of series) {
      const x = explainDay(ACTS, OPTS, row.day);
      expect(x.after).toEqual({ fit: row.fit, fat: row.fat, form: row.form });
      // by hand from the rounded values of the evening before: at most one rounding step apart
      expect(Math.abs(step(x.before.fit, x.load, x.kFit) - x.after.fit)).toBeLessThanOrEqual(0.15);
      expect(Math.abs(step(x.before.fat, x.load, x.kFat) - x.after.fat)).toBeLessThanOrEqual(0.15);
      expect(Math.abs(x.after.fit - x.after.fat - x.after.form)).toBeLessThanOrEqual(0.15);
      expect(x.shown.form).toBe(x.shown.fit - x.shown.fat); // the page's whole numbers add up
    }
  });

  it('shows how each activity counts: power, pulse or effort, and adds several of a day', () => {
    const run = explainDay(ACTS, OPTS, '2026-12-05');
    expect(run.items[0]).toMatchObject({ how: 'pulse', minutes: 40, hrAvg: 150 });
    const both = explainDay(ACTS, OPTS, '2026-12-06');
    expect(both.items.map((i) => i.how).sort()).toEqual(['effort', 'power']);
    expect(both.load).toBe(both.items.reduce((s, i) => s + i.load, 0));
  });

  it('a rest day has no activity and fatigue falls faster than fitness', () => {
    const x = explainDay(ACTS, OPTS, '2026-12-02');
    expect(x.items).toEqual([]);
    expect(x.load).toBe(0);
    const dFit = x.before.fit - x.after.fit;
    const dFat = x.before.fat - x.after.fat;
    expect(dFat / x.before.fat).toBeGreaterThan(dFit / x.before.fit);
    expect(K_FAT).toBeGreaterThan(K_FIT);
  });
});

describe('days to pick', () => {
  it('are the last 14 days, newest first; the default is the newest day with a load', () => {
    const days = pickDays('2026-12-07');
    expect(days).toHaveLength(14);
    expect(days[0]).toBe('2026-12-07');
    expect(days.at(-1)).toBe('2026-11-24');
    expect(defaultDay(ACTS, OPTS, days)).toBe('2026-12-06');
    expect(defaultDay([], OPTS, days)).toBe('2026-12-07');
  });
});

describe('time spans to try', () => {
  const loads = dayLoads(ACTS, OPTS);

  it('formSeries without spans, or with 42 and 7, is the series of the app', () => {
    const a = formSeries(loads, '2026-11-20', '2026-12-07');
    expect(formSeries(loads, '2026-11-20', '2026-12-07', 120, null)).toEqual(a);
    expect(formSeries(loads, '2026-11-20', '2026-12-07', 120, { fit: 42, fat: 7 })).toEqual(a);
  });

  it('the default spans give two equal columns, seven days ending on the chosen day', () => {
    const rows = trySpans(ACTS, OPTS, '2026-12-07', DEFAULT_SPANS);
    expect(rows).toHaveLength(7);
    expect(rows[0].day).toBe('2026-12-01');
    expect(rows.at(-1).day).toBe('2026-12-07');
    for (const r of rows) expect(r.own).toBe(r.standard);
  });

  it('a short fatigue span reacts faster both ways: higher the day after a hard day, lower after a week of rest', () => {
    const one = new Map([['2026-12-01', 100]]);
    const std = formSeries(one, '2026-12-02', '2026-12-08');
    const short = formSeries(one, '2026-12-02', '2026-12-08', 120, { fit: 42, fat: 3 });
    expect(short[0].fat).toBeGreaterThan(std[0].fat); // 2 December, the day after
    expect(short.at(-1).fat).toBeLessThan(std.at(-1).fat); // 8 December, a week later
    expect(short.at(-1).fit).toBe(std.at(-1).fit); // the fitness span did not change
  });

  it('cleanSpan: whole days between the limits, anything else falls back to the default', () => {
    expect(cleanSpan('28', 42)).toBe(28);
    expect(cleanSpan(1, 42)).toBe(SPAN_MIN);
    expect(cleanSpan(999, 42)).toBe(SPAN_MAX);
    expect(cleanSpan('', 42)).toBe(42);
    expect(cleanSpan('abc', 7)).toBe(7);
    expect(cleanSpan(null, 7)).toBe(7);
    expect(cleanSpan(10.6, 7)).toBe(11);
  });
});
