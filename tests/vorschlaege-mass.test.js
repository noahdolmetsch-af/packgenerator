// Bereich: Touren
// «Mehr Filter» der Tourenvorschläge (Noah «1a und b» 17.12.2026): Länge, Höhenmeter, Höhenmeter je km, höchster Punkt, Anstiege, Untergrund
// und die neuen Sortierungen. Jede Gruppe hat eine Wahl; eine zweite Wahl derselben Stufe nimmt sie zurück.
import { describe, it, expect } from 'vitest';
import TOURS from '../src/lib/vorschlaege/data/netz.js';
import MORE from '../src/lib/vorschlaege/data/netz-mehr.js';
import { MASS, massOf, withStep, massCount, massFn, massCounts, massNames } from '../src/lib/vorschlaege/mass.js';
import { sortTours, SORTS, SORT_NAME } from '../src/lib/vorschlaege/sortieren.js';
import { filterTours } from '../src/lib/vorschlaege/regeln.js';

const ALL = [...TOURS, ...MORE];
const mk = (id, km, up, extra = {}) => ({ id, km, up, max: 1200, single: 20, unpaved: 50, paved: 30, ele: [], ...extra });

describe('Mehr Filter: die Wahl', () => {
  it('kennt nur bekannte Gruppen und Stufen und nimmt eine Stufe mit dem zweiten Tipp zurück', () => {
    expect(massOf({ km: 'k20', foo: 'x', up: 'gibt-es-nicht' })).toEqual({ km: 'k20' });
    expect(massOf(null)).toEqual({});
    expect(massOf([])).toEqual({});
    let m = withStep({}, 'km', 'k20');
    expect(m).toEqual({ km: 'k20' });
    m = withStep(m, 'km', 'k40');
    expect(m).toEqual({ km: 'k40' });
    m = withStep(m, 'km', 'k40');
    expect(m).toEqual({});
    expect(withStep({}, 'km', 'nope')).toEqual({});
    expect(massCount({ km: 'k20', up: 'u500' })).toBe(2);
  });

  it('ohne Wahl gibt es keinen Test, mit Wahl müssen alle Stufen stimmen', () => {
    expect(massFn({})).toBeNull();
    const fn = massFn({ km: 'k20', up: 'u500' });
    expect(fn(mk('a', 15, 400))).toBe(true);
    expect(fn(mk('b', 15, 700))).toBe(false);
    expect(fn(mk('c', 30, 400))).toBe(false);
  });

  it('die Stufen einer Gruppe decken jede Tour genau einmal ab (Länge, Höhenmeter, je km)', () => {
    for (const g of ['km', 'up', 'perkm']) {
      const steps = MASS.find((x) => x.key === g).steps;
      for (const t of ALL) expect(steps.filter((s) => s.test(t)).length).toBe(1);
    }
  });

  it('zählt die Touren je Stufe und jede Stufe führt irgendwohin', () => {
    const c = massCounts(ALL);
    for (const g of MASS) for (const s of g.steps) expect(c[`${g.key}.${s.key}`]).toBeGreaterThan(0);
    expect(massNames({ km: 'k20', ground: 'trail' })).toEqual(['Up to 20 km', 'A lot of single trail (half or more)']);
  });

  it('die Anstiegs-Stufen stimmen mit den Anstiegen überein', () => {
    const gentle = massFn({ climbs: 'gentle' });
    const long = massFn({ climbs: 'long' });
    // Davos Platz, Route 332 hat einen Anstieg mit 27 % und einen von über 6 km
    const davos = ALL.find((t) => t.id === 'sm-332');
    expect(gentle(davos)).toBe(false);
    expect(long(davos)).toBe(true);
    // eine Tour ohne Anstiege ist «sanft» und hat keinen langen Anstieg
    const flat = mk('f', 10, 0, { ele: Array.from({ length: 40 }, () => 500) });
    expect(gentle(flat)).toBe(true);
    expect(long(flat)).toBe(false);
  });

  it('filterTours nimmt den Test über «ok» und bleibt ohne Wahl unverändert', () => {
    const base = filterTours(ALL, { conds: ['easy', 'medium', 'difficult'], techs: [] });
    const fn = massFn({ km: 'k20' });
    const some = filterTours(ALL, { conds: ['easy', 'medium', 'difficult'], techs: [], ok: fn });
    expect(some.length).toBeLessThan(base.length);
    expect(some.every((t) => t.km <= 20)).toBe(true);
  });
});

describe('Neue Sortierungen', () => {
  const a = mk('a', 10, 500);
  const b = mk('b', 40, 400, { max: 2200 });
  const c = mk('c', 20, 900, { max: 800 });
  it('längste, meiste Höhenmeter, im Schnitt am steilsten, höchster Punkt', () => {
    expect(sortTours([a, b, c], 'longer').map((x) => x.id)).toEqual(['b', 'c', 'a']);
    expect(sortTours([a, b, c], 'up').map((x) => x.id)).toEqual(['c', 'a', 'b']);
    expect(sortTours([a, b, c], 'steep').map((x) => x.id)).toEqual(['a', 'c', 'b']); // 50, 45, 10 m per km
    expect(sortTours([a, b, c], 'high').map((x) => x.id)).toEqual(['b', 'a', 'c']);
  });
  it('am meisten Schotter und Wege zuerst, Touren ohne Angabe zuletzt', () => {
    const x = mk('x', 10, 100, { unpaved: 30 });
    const y = mk('y', 10, 100, { unpaved: 80 });
    const z = mk('z', 10, 100, { unpaved: undefined });
    expect(sortTours([x, z, y], 'gravel').map((e) => e.id)).toEqual(['y', 'x', 'z']);
    expect(SORT_NAME.gravel).toBeTruthy();
  });
  it('am meisten Asphalt zuerst, bei gleichem Anteil die flachere, ohne Angabe zuletzt', () => {
    const x = mk('x', 10, 500, { paved: 80 });
    const y = mk('y', 10, 100, { paved: 80 });
    const z = mk('z', 10, 100, { paved: 20 });
    const w = mk('w', 10, 100, { paved: undefined });
    expect(sortTours([z, x, w, y], 'road').map((e) => e.id)).toEqual(['y', 'x', 'z', 'w']);
    expect(SORT_NAME.road).toBeTruthy();
  });
  it('jede Sortierung hat einen Namen und die Eingabe bleibt unverändert', () => {
    for (const k of SORTS) expect(SORT_NAME[k]).toBeTruthy();
    const input = [a, b, c];
    sortTours(input, 'up');
    expect(input.map((x) => x.id)).toEqual(['a', 'b', 'c']);
    expect(SORTS[0]).toBe('default');
  });
});
