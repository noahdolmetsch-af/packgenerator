// Bereich: Auswerten und Analyse
// «Puls und Körper klarer» (Noah «alle lösen mit deinen vorschlägen» 02.01.2027, Impeccable-Test der Puls- und Körperdiagramme): fictional data only.
import { describe, it, expect } from 'vitest';
import { hrStats } from '../src/lib/uebersicht.js';
import { pausesOf, stretchesOf } from '../src/lib/flow/pulsdiagramm.js';
import { axisOf, SLEEP_AXIS_STEPS } from '../src/lib/auswerten/verlauf.js';
import { hintFor } from '../src/lib/charts/hint.js';
import { autoLimit, highLimit } from '../src/lib/auswerten/hfv.js';
import { cleanHfv, limitOf } from '../src/lib/home/hfv.js';
import { shiftDays as addDays } from '../src/lib/daymath.js';

const TODAY = '2027-01-02';

describe('R1: a day that is still running does not count in the line or the means', () => {
  const table = (rows) => new Map(Object.entries(rows));
  it('today with a highest pulse but no resting pulse stays out of the line and the mean, but stays in the list', () => {
    const t = table({
      [addDays(TODAY, -3)]: { rhr: 50, hrMax: 161 },
      [addDays(TODAY, -2)]: { rhr: 51, hrMax: 176 },
      [addDays(TODAY, -1)]: { rhr: 50, hrMax: 187 },
      [TODAY]: { hrMax: 99 },
    });
    const r = hrStats(t, TODAY, 'd7', 0);
    expect(r.high).toBe(Math.round((161 + 176 + 187) / 3)); // not 156: the 99 of the morning is no day yet
    const last = r.points.at(-1);
    expect(last.key).toBe(TODAY);
    expect(last.high).toBeNull();
    const row = r.days.find((d) => d.key === TODAY);
    expect(row.high).toBe(99);
    expect(row.open).toBe(true);
  });
  it('a finished day of today (resting pulse there) counts as before', () => {
    const t = table({ [TODAY]: { rhr: 52, hrMax: 140 }, [addDays(TODAY, -1)]: { rhr: 50, hrMax: 160 } });
    const r = hrStats(t, TODAY, 'd7', 0);
    expect(r.high).toBe(150);
  });
});

describe('R10: a pause is a gap in the line', () => {
  const run = (from, to, step = 1) => {
    const out = [];
    for (let m = from; m <= to; m += step) out.push([m, 120 + (m % 7)]);
    return out;
  };
  it('finds the hole of a 22-minute stop and cuts the curve there', () => {
    const curve = [...run(0, 30), ...run(52, 80)];
    expect(pausesOf(curve)).toEqual([{ from: 30, to: 52, min: 22 }]);
    const parts = stretchesOf(curve);
    expect(parts).toHaveLength(2);
    expect(parts[0].at(-1)[0]).toBe(30);
    expect(parts[1][0][0]).toBe(52);
  });
  it('an even curve has no pause, a coarse one (every 5 minutes) does not make every step a pause', () => {
    expect(pausesOf(run(0, 60))).toEqual([]);
    expect(pausesOf(run(0, 60, 5))).toEqual([]);
    expect(stretchesOf(run(0, 60))).toHaveLength(1);
    expect(stretchesOf([])).toEqual([]);
  });
});

describe('R3 and F2a: whole steps and a zoomed axis', () => {
  it('the resting pulse axis has whole numbers only', () => {
    const { scale } = axisOf('rhr', [44, 47, 52, 49], [46, 51]);
    for (const v of scale.ticks) expect(Number.isInteger(v)).toBe(true);
    expect(scale.lo).toBeLessThanOrEqual(44);
  });
  it('the sleep axis steps in whole hours and writes «6 h»', () => {
    const { scale, tick } = axisOf('sleep', [5.2, 6.1, 7.4, 8.9], [6, 7.5]);
    for (const v of scale.ticks) expect(SLEEP_AXIS_STEPS).toContain(scale.step);
    for (const v of scale.ticks) expect(Number.isInteger(v)).toBe(true);
    expect(tick(6)).toBe('6 h');
  });
  it('without the outlier the HFV axis is about the data, not 0 to 200', () => {
    const { scale } = axisOf('hrv', [60, 72, 95, 88, 101], [70, 90]);
    expect(scale.hi).toBeLessThanOrEqual(120);
    expect(scale.lo).toBeGreaterThanOrEqual(40);
  });
});

describe('R9: one verb for pointing', () => {
  it('a mouse keeps «Zeig auf», a phone says «Tippe auf»', () => {
    const s = 'Zeig auf einen Tag für seine Zahlen, tippe ihn an für das Dahinter.';
    expect(hintFor(s, false)).toBe(s);
    expect(hintFor(s, true)).toBe('Tippe auf einen Tag für seine Zahlen, tippe ihn an für das Dahinter.');
    expect(hintFor('Fahre über eine Woche für ihre Zahlen.', true)).toBe('Tippe auf eine Woche für ihre Zahlen.');
    expect(hintFor('Point at a day for its value.', true)).toBe('Tap a day for its value.');
    expect(hintFor('Nur ein Satz.', true)).toBe('Nur ein Satz.');
  });
});

describe('F1a: the hint limit is your own top tenth unless you set a limit', () => {
  const table = new Map();
  for (let i = 1; i <= 200; i++) table.set(addDays(TODAY, -i), { hrv: 60 + (i % 50) }); // 60..109
  it('autoLimit is the top tenth of the year (a whole number) when no own limit is set', () => {
    const a = autoLimit(table, TODAY, null);
    expect(Number.isInteger(a)).toBe(true);
    expect(a).toBeGreaterThan(100);
    expect(highLimit(table, TODAY, null).limit).toBe(a);
  });
  it('an own limit wins (also the typed number 80 of the default is taken as typed when it is marked own)', () => {
    expect(autoLimit(table, TODAY, { min: 90, own: true })).toBeNull();
    expect(highLimit(table, TODAY, { min: 90 }).limit).toBeLessThanOrEqual(90);
    expect(highLimit(table, TODAY, { min: 80, own: true }).limit).toBe(80);
  });
  it('an old row with a number that is not 80 counts as your own (nothing changes silently)', () => {
    expect(cleanHfv({ min: 95 }).own).toBe(true);
    expect(cleanHfv({}).own).toBeUndefined();
  });
  it('limitOf: without a normal yet the limit is the 80', () => {
    expect(limitOf(cleanHfv(null), null)).toEqual({ limit: 80, via: 'min' });
  });
});
