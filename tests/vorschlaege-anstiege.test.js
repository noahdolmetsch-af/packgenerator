// Bereich: Touren
// «Anstiege» der Tourenvorschläge (Noah «1a und b» 17.12.2026): the climbs of a suggested tour from its height profile,
// the ground on each climb and the time up at your pace.
import { describe, it, expect } from 'vitest';
import TOURS from '../src/lib/vorschlaege/data/netz.js';
import { anstiegeOfTour, groundOf, summaryOf, MIN_GAIN } from '../src/lib/vorschlaege/anstiege.js';
import { hoursOf } from '../src/lib/vorschlaege/regeln.js';

const by = (id) => TOURS.find((x) => x.id === id);
/** A made-up tour: heights one per 100 m, flat, then 6 % up for 1 km, then flat. */
const made = (extra = {}) => {
  const ele = [];
  for (let i = 0; i < 20; i++) ele.push(500);
  for (let i = 1; i <= 10; i++) ele.push(500 + i * 6);
  for (let i = 0; i < 20; i++) ele.push(560);
  return { km: (ele.length - 1) / 10, up: 60, ele, cls: 'p'.repeat(20) + 'u'.repeat(10) + 'p'.repeat(20), ...extra };
};

describe('Anstiege der Tourenvorschläge', () => {
  it('findet den einen Anstieg der erfundenen Tour mit den richtigen Zahlen', () => {
    const l = anstiegeOfTour(made());
    expect(l).toHaveLength(1);
    const c = l[0];
    expect(c.gain).toBeGreaterThanOrEqual(50);
    expect(c.gain).toBeLessThanOrEqual(60);
    expect(c.avg).toBeGreaterThan(5.5);
    expect(c.avg).toBeLessThan(6.5);
    expect(c.lengthKm).toBeGreaterThan(0.7);
    expect(c.lengthKm).toBeLessThan(1.1);
    expect(c.n).toBe(1);
  });

  it('findet nichts, wenn der Anstieg unter 50 m bleibt oder unter 4 % im Schnitt', () => {
    const flat = made({ ele: made().ele.map((m) => (m > 500 ? 500 + (m - 500) / 3 : m)) });
    expect(anstiegeOfTour(flat)).toEqual([]);
    expect(anstiegeOfTour({ km: 1, ele: [500, 510] })).toEqual([]);
    expect(MIN_GAIN).toBe(50);
  });

  it('rechnet den Untergrund auf dem Stück aus den Buchstaben und kommt auf 100 Prozent', () => {
    const t = made();
    const g = groundOf(t, 2, 3);
    expect(g.s + g.u + g.p).toBe(100);
    expect(g.u).toBeGreaterThan(80);
    expect(groundOf({ km: 5, ele: [1, 2], cls: '' }, 0, 1)).toBeNull();
    expect(groundOf(t, 3, 2)).toBeNull();
  });

  it('nimmt die Zeit hoch aus deinem Tempo, sonst aus dem Standardtempo', () => {
    const t = made();
    const std = anstiegeOfTour(t)[0].hours;
    const slow = anstiegeOfTour(t, { pace: { kmh: 10, climbMh: 300 } })[0].hours;
    expect(slow).toBeGreaterThan(std);
    const c = anstiegeOfTour(t)[0];
    expect(std).toBe(hoursOf({ km: c.lengthKm, up: c.gain }, null));
  });

  it('läuft auf allen Touren ohne Fehler und die Zahlen stimmen mit sich selbst überein', () => {
    let withClimbs = 0;
    for (const t of TOURS) {
      const l = anstiegeOfTour(t);
      if (l.length) withClimbs++;
      l.forEach((c, i) => {
        expect(c.n).toBe(i + 1);
        expect(c.toKm).toBeGreaterThan(c.fromKm);
        expect(c.gain).toBeGreaterThanOrEqual(MIN_GAIN);
        expect(c.avg).toBeGreaterThanOrEqual(c.gentle ? 3 : 4); // Klicktest 2.7: a tour without a 4 % stretch lists its even rises from 3 %
        expect(c.max).toBeGreaterThanOrEqual(c.avg - 0.1);
        expect(c.hours).toBeGreaterThan(0);
        if (c.ground) expect(c.ground.s + c.ground.u + c.ground.p).toBe(100);
      });
    }
    expect(withClimbs).toBeGreaterThan(TOURS.length / 3);
  });

  it('kennt die Pilot-Tour Davos Platz: zwei Anstiege, der erste ist der schwerste', () => {
    const l = anstiegeOfTour(by('sm-332'));
    expect(l.length).toBeGreaterThanOrEqual(2);
    expect(l[0].gain).toBeGreaterThan(600);
    const s = summaryOf(l);
    expect(s.n).toBe(l.length);
    expect(s.gain).toBe(l.reduce((a, c) => a + c.gain, 0));
    expect(summaryOf([])).toBeNull();
  });
});
