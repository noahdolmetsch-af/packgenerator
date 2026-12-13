// Bereich: Auswerten und Analyse
// «Zwei feste Zeitraum-Schalter» (Noah «5a» 13.12.2026): the switch «Verlauf» of Auswerten has the same words on every page,
// and an old choice (30 days, 12 weeks …) finds the nearest new span. Pure, no data.
import { describe, it, expect } from 'vitest';
import { SPANNE, SPANNE_KEYS, WITH_WEEK, spannen, spanneOf, daysOf, keyOfDays, fromOld } from '../src/lib/auswerten/spanne.js';
import DE from '../src/lib/i18n/de/index.js';
import { SPANS as VERLAUF } from '../src/lib/auswerten/verlauf.js';
import { SPANS as FORM } from '../src/lib/flow/form/zeitraum.js';
import { PERIODS as ANALYSE } from '../src/lib/analyse.js';
import { RANGES as KOERPER } from '../src/lib/uebersicht.js';

describe('the switch «Verlauf»', () => {
  it('has 4 Wochen, 3 Monate, 1 Jahr, 2 Jahre, and 7 Tage in front where a page shows single days', () => {
    expect(spannen().map((s) => DE[s.name])).toEqual(['4 Wochen', '3 Monate', '1 Jahr', '2 Jahre']);
    expect(spannen(WITH_WEEK).map((s) => DE[s.name])).toEqual(['7 Tage', '4 Wochen', '3 Monate', '1 Jahr', '2 Jahre']);
    expect(SPANNE.map((s) => s.days)).toEqual([7, 28, 91, 365, 730]);
    expect(SPANNE_KEYS).toEqual(['w4', 'm3', 'y1', 'y2']);
  });
  it('is the same list on Verlauf, Form, Analyse and Körperwerte', () => {
    expect(VERLAUF.map((s) => s.days)).toEqual(spannen().map((s) => s.days));
    expect(FORM.map((s) => s.days)).toEqual(spannen().map((s) => s.days));
    expect(ANALYSE).toEqual(spannen(WITH_WEEK).map((s) => s.days));
    expect(Object.entries(KOERPER)).toEqual(spannen(WITH_WEEK).map((s) => [s.key, s.days]));
  });
  it('finds a span by key and by days', () => {
    expect(spanneOf('y1').days).toBe(365);
    expect(spanneOf('x')).toBeNull();
    expect(daysOf('m3')).toBe(91);
    expect(daysOf('nope', 28)).toBe(28);
    expect(keyOfDays(730)).toBe('y2');
    expect(keyOfDays(30)).toBeNull();
  });
  it('turns an old choice into the nearest new span, so nobody loses it', () => {
    expect(fromOld('w12')).toBe('m3');
    expect(fromOld('m6')).toBe('y1');
    expect(fromOld(30)).toBe('w4');
    expect(fromOld('90')).toBe('m3');
    expect(fromOld(365)).toBe('y1');
    expect(fromOld('y2')).toBe('y2');
    expect(fromOld(7, WITH_WEEK)).toBe('d7');
    expect(fromOld(7)).toBe('w4'); // a page without «7 Tage» takes the shortest it has
    expect(fromOld(null)).toBe('m3');
    expect(fromOld('rubbish', WITH_WEEK, 'w4')).toBe('w4');
  });
});
