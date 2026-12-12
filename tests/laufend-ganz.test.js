// Bereich: Auswerten und Analyse
// «Jeder Balken sagt, ob er ganz ist» (Noah «D1» 10.12.2026, Datenprüfung mit seinem Backup): on a Wednesday every earlier week,
// month and year counts in full, and only the running one is marked (so far / the same days before). Fictional data only.
import { describe, it, expect } from 'vitest';
import { weekTotals } from '../src/lib/flow/hakenzahlen.js';
import { prevRange } from '../src/lib/auswerten/woche.js';
import { rangeOf } from '../src/lib/flow/zeitraum.js';
import { addDays } from '../src/lib/health.js';

const WED = '2026-12-09'; // a Wednesday
const units = [];
for (let d = '2026-10-01'; d <= WED; d = addDays(d, 1)) units.push({ id: `u-${d}`, day: d, min: 30, minQuelle: 'gemessen', ring: 'move' });

describe('earlier spans are whole, the running one is marked', () => {
  it('Wochenpensum: every earlier week has all seven days, the running week is «current» and counts to today', () => {
    const t = weekTotals(units, WED, 30);
    const earlier = t.weeks.filter((w) => !w.current && w.key >= '2026-10-05');
    expect(earlier.length).toBeGreaterThan(4);
    for (const w of earlier) expect(w.min).toBe(7 * 30);
    expect(t.weeks.at(-1)).toMatchObject({ current: true, min: 3 * 30 });
    expect(t.prevSame).toBe(3 * 30);
    expect(t.prev).toBe(7 * 30);
  });

  it('Auswerten › Woche: the shown running period ends today, the one before meets the same days', () => {
    for (const mode of ['week', 'month', 'year']) {
      const now = rangeOf({ mode, back: 0 }, WED);
      expect(now.to).toBe(WED);
      const before = prevRange({ mode, back: 0 }, WED);
      expect(before.part).toBe(true);
      expect(before.to < now.from).toBe(true);
    }
    expect(prevRange({ mode: 'week', back: 0 }, WED)).toEqual({ from: '2026-11-30', to: '2026-12-02', part: true });
    expect(prevRange({ mode: 'month', back: 0 }, WED)).toEqual({ from: '2026-11-01', to: '2026-11-09', part: true });
    expect(prevRange({ mode: 'year', back: 0 }, WED)).toEqual({ from: '2025-01-01', to: '2025-12-09', part: true });
  });

  it('a period in the past is whole, and so is the one before it', () => {
    for (const mode of ['week', 'month', 'year']) {
      const before = prevRange({ mode, back: 1 }, WED);
      expect(before.part).toBeUndefined();
    }
  });
});
