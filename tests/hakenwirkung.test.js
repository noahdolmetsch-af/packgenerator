// Bereich: Auswerten und Analyse
// «Was bewirkt dieser Haken?» (Noah «2c» 21.12.2026, Klicktest C2): src/lib/auswerten/hakenwirkung.js. Fiktive Tage, Kalendertage.
import { describe, it, expect } from 'vitest';
import { hakenWirkung, wirkungen, WIRKUNG_MIN } from '../src/lib/auswerten/hakenwirkung.js';
import { addDays } from '../src/lib/flow.js';

const TODAY = '2026-12-21';

/** Every 4th day has a tick (30 ticks in 120 days); the morning after a tick sleeps 30 minutes longer, the HRV is the same, the pulse 3 bpm lower. */
function fixture() {
  const days = new Set();
  const vals = new Map();
  for (let i = 120; i >= 1; i--) {
    const d = addDays(TODAY, -i);
    const tick = i % 4 === 0;
    if (tick) days.add(d);
    const next = addDays(d, 1);
    vals.set(next, { sleep: tick ? 450 : 420, hrv: 60 + (i % 2), rhr: tick ? 52 : 55, energy: null });
  }
  return { days, get: (key) => (d) => vals.get(d)?.[key] ?? null };
}

describe('hakenWirkung', () => {
  it('vergleicht den Morgen nach einem Haken mit den Tagen ohne', () => {
    const { days, get } = fixture();
    const out = hakenWirkung({ today: TODAY, days, get });
    const by = Object.fromEntries(out.map((l) => [l.key, l]));
    expect(by.sleep.word).toBe('up');
    expect(by.sleep.withMean).toBe(450);
    expect(by.sleep.withoutMean).toBe(420);
    expect(by.sleep.nWith).toBe(30);
    expect(by.rhr.word).toBe('down');
    expect(by.rhr.diff).toBe(-3);
    expect(by.hrv.word).toBe('same');
    expect(by.sleep.withSpan).toEqual([450, 450]);
  });
  it('lässt eine Grösse ohne genug Morgen weg', () => {
    const { days, get } = fixture();
    const out = hakenWirkung({ today: TODAY, days, get });
    expect(out.find((l) => l.key === 'energy')).toBeUndefined(); // keine Werte
    const few = new Set([...days].slice(0, WIRKUNG_MIN - 1));
    expect(hakenWirkung({ today: TODAY, days: few, get })).toEqual([]);
  });
  it('zählt den heutigen Tag nicht (sein Morgen danach ist noch nicht da)', () => {
    const { days, get } = fixture();
    days.add(TODAY);
    const a = hakenWirkung({ today: TODAY, days, get });
    expect(a.find((l) => l.key === 'sleep').nWith).toBe(30);
  });
});

describe('wirkungen', () => {
  it('listet nur Sportarten mit genug Tagen, die mit den meisten Zeilen zuerst', () => {
    const { days, get } = fixture();
    const units = [...days].map((day) => ({ day, sport: 'gym' }));
    units.push({ day: addDays(TODAY, -3), sport: 'yoga' }, { day: addDays(TODAY, -9), sport: 'yoga' });
    const rows = wirkungen({ today: TODAY, units, get });
    expect(rows.map((r) => r.sport)).toEqual(['gym']);
    expect(rows[0].days.size).toBe(30);
    expect(rows[0].lines.length).toBe(3);
  });
  it('ignoriert Einheiten ausserhalb der 12 Monate und ohne Sportart', () => {
    const { get } = fixture();
    const units = [{ day: '2020-01-01', sport: 'gym' }, { day: addDays(TODAY, -2) }];
    expect(wirkungen({ today: TODAY, units, get })).toEqual([]);
  });
});
