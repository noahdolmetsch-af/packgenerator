// Bereich: Touren
// Skitouren-Vorschläge: nur gemachte Touren sagen, was du üblicherweise steigst und welche Gipfel du kennst (Klicktest 18.12.2026, Fund A3).
import { describe, it, expect } from 'vitest';
import { pastOf, usualHm, visitedOf } from '../src/lib/skivorschlaege/regeln.js';

const trip = (startDate, hm, over = {}) => ({ id: `t${startDate}`, domain: 'ski', startDate, ski: { peak: `Gipfel ${startDate}`, plan: { hm } }, ...over });

describe('pastOf: only tours that happened', () => {
  const today = '2026-12-18';
  it('leaves out a tour that is only planned (today or later)', () => {
    const list = [trip('2026-12-19', 900), trip('2026-12-18', 700), trip('2026-12-01', 1100)];
    expect(pastOf(list, today).map((x) => x.startDate)).toEqual(['2026-12-01']);
  });
  it('keeps a finished tour even if its day is today or later, and leaves out a skipped one', () => {
    const list = [trip('2026-12-18', 700, { finished: true }), trip('2026-12-17', 600, { status: 'done' }), trip('2026-12-10', 800, { skipped: true })];
    expect(pastOf(list, today).map((x) => x.startDate)).toEqual(['2026-12-18', '2026-12-17']);
  });
  it('gives no usual climb and no known peak from one planned tour', () => {
    const planned = pastOf([trip('2026-12-19', 900)], today);
    expect(usualHm(planned)).toBe(null);
    expect(visitedOf(null, planned).size).toBe(0);
  });
  it('still gives the usual climb from tours that are over', () => {
    const over = pastOf([trip('2026-11-01', 1000), trip('2026-11-08', 800), trip('2026-11-15', 1200), trip('2026-12-19', 3000)], today);
    expect(usualHm(over)).toBe(1000);
  });
});
