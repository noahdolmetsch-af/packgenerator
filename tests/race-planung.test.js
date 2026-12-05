// Bereich: Rennen
// «Rennplanung» (Noah 05.12.2026): the points of the first tab of a race, their state and their count.
import { describe, it, expect } from 'vitest';
import { POINTS, GROUPS, planungOf, countOf, tickPatch, hrefOf, autoOf } from '../src/lib/race/planung-lib.js';
import { PART_KEYS, raceRoute } from '../src/lib/race/parts.js';

const trip = { id: 'trip-1', title: 'Beispiel', startDate: '2027-06-12', entries: [], bikeId: null };
const ctx = (over = {}) => ({ trip, stored: {}, bike: null, items: [], today: '2027-05-01', ...over });

describe('the race planning', () => {
  it('has 21 points in four groups, each point once, each with a known group', () => {
    expect(POINTS.length).toBe(21);
    expect(new Set(POINTS.map((p) => p.key)).size).toBe(21);
    const groups = GROUPS.map((g) => g.key);
    expect(POINTS.every((p) => groups.includes(p.group))).toBe(true);
    expect(POINTS.map((p) => p.group)).toEqual([...POINTS.map((p) => p.group)].sort((a, b) => groups.indexOf(a) - groups.indexOf(b)));
  });

  it('is the first part of a race, and a race still opens on its plan', () => {
    expect(PART_KEYS[0]).toBe('planung');
    expect(raceRoute('#/race/trip-1').part).toBe('plan');
    expect(raceRoute('#/race/trip-1/planung').part).toBe('planung');
  });

  it('leads to the part, the race check or the way', () => {
    expect(hrefOf('map', 'trip-1')).toBe('#/race/trip-1/map');
    expect(hrefOf('check', 'a b')).toBe('#/racecheck/a%20b');
    expect(hrefOf('weg', 'trip-1')).toBe('#/weg');
  });

  it('starts with every point open and nothing counted', () => {
    const pts = planungOf(ctx());
    expect(pts.every((p) => p.state === 'open')).toBe(true);
    expect(countOf(pts)).toMatchObject({ done: 0, of: 21 });
  });

  it('reads what the race knows: bike, route, registration, packing list', () => {
    const c = ctx({
      bike: { id: 'b1', name: 'Gravelrad Beispiel' },
      stored: { atlas: { registered: true }, route: { km: 903 }, way: 'hotel' },
      trip: { ...trip, entries: [{ packed: true }, { packed: false }] },
    });
    const by = Object.fromEntries(planungOf(c).map((p) => [p.key, p]));
    expect(by.bike.state).toBe('done');
    expect(by.register.state).toBe('done');
    expect(by.route.state).toBe('begun');
    expect(by.sleep.state).toBe('done');
    expect(by.bags).toMatchObject({ state: 'begun', args: { a: 1, b: 2 } });
  });

  it('warns when a stretch is longer than your limit without supply', () => {
    const c = ctx({ stored: { route: { km: 400 }, pois: [{ kind: 'shop', km: 10 }] } });
    expect(autoOf(c).food.state).toBe('warn');
  });

  it('counts a point you ticked, and takes the tick back without touching the rest', () => {
    const stored = { sample: true, planung: { ticks: { hygiene: true } } };
    const pts = planungOf(ctx({ stored }));
    expect(pts.find((p) => p.key === 'hygiene')).toMatchObject({ state: 'done', ticked: true });
    expect(countOf(pts)).toMatchObject({ done: 1 });
    expect(tickPatch(stored, 'tracker', true)).toEqual({ planung: { ticks: { hygiene: true, tracker: true } } });
    expect(tickPatch(stored, 'hygiene', false)).toEqual({ planung: { ticks: {} } });
  });

  it('gives the bike service a due day from the bike countdown', () => {
    const p = planungOf(ctx()).find((x) => x.key === 'bikecheck');
    expect(p.due.day).toBe('2027-05-22');
    expect(p.due.days).toBe(21);
  });
});
