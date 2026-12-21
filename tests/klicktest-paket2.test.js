// Bereich: Packen
// Klicktest «Ganze Tour-Reise» Paket 2 (Noah 21.12.2026): Entscheiden leichter machen. Erfundene Daten.
import { describe, it, expect } from 'vitest';
import { localCore, freeOn } from '../src/lib/vorschlaege/passt.js';
import { planClimbs } from '../src/lib/route/routeclimbs.js';

describe('2.8 «Heute machbar» without weather data', () => {
  const home = { lat: 47.34, lon: 8.57 };
  it('calculates the sunset for the home place', () => {
    const now = Date.parse('2026-12-21T15:40:00Z'); // 16:40 in Zurich
    const core = localCore(home, now);
    const d = core.days[0];
    const setH = new Date(d.set).getUTCHours() + new Date(d.set).getUTCMinutes() / 60;
    expect(d.date).toBe('2026-12-21');
    expect(setH).toBeGreaterThan(15); // about 15:38 UTC = 16:38
    expect(setH).toBeLessThan(16);
  });
  it('a 10-hour tour at 16:40 has no free window: it is not doable', () => {
    const now = Date.parse('2026-12-21T15:40:00Z');
    const w = freeOn(localCore(home, now), [], [], '2026-12-21', now);
    expect(w.hours).toBeLessThan(1);
    expect(w.until).toBe('sunset');
  });
  it('without a place: nothing is claimed', () => {
    expect(localCore(null)).toBeNull();
    expect(localCore({})).toBeNull();
  });
});

describe('2.7 an even rise without a 4 % stretch is still a climb', () => {
  // 20 km at a steady 3.5 %: 700 m up
  const profile = Array.from({ length: 41 }, (_, i) => ([i * 0.5, 500 + i * 0.5 * 35]));
  const route = { profile };
  it('is listed as gentle', () => {
    const list = planClimbs({ route });
    expect(list.length).toBeGreaterThan(0);
    expect(list.every((c) => c.gentle)).toBe(true);
  });
  it('can be switched off', () => {
    expect(planClimbs({ route, fallback: false })).toEqual([]);
  });
  it('a small even rise stays «no climb»', () => {
    const small = Array.from({ length: 41 }, (_, i) => ([i * 0.5, 500 + i * 0.5 * 12]));
    expect(planClimbs({ route: { profile: small } })).toEqual([]);
  });
});
