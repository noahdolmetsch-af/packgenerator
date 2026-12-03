// Bereich: Rennen
// «Kommende Rennen» (Noah 29.11.2026 «1b 2a 3a 4a 5a»): races of the app and of the race list side by side.
import { describe, it, expect } from 'vitest';
import { rowOf } from '../src/lib/race/atlas.js';
import { supplyOf, supplyLimit, SUPPLY_KM, comingItems, heroOf, daysToStart, clashGroups, eventsOf, bandOf, nextOf, filterItems, countsOf, isMine, BAND_WEEKS } from '../src/lib/race/coming-lib.js';

const TODAY = '2027-01-10';
const R = (x) => rowOf({ days: '1', ...x });
const ROWS = [
  R({ name: 'Wintertest', date: '2027-01-16', registered: true, land: 'Schweiz', km: 120, hm: 1500 }),
  R({ name: 'Jura Nonstop', date: '2027-05-08', days: '3', fav: true, closes: '2027-03-01', land: 'Schweiz' }),
  R({ name: 'Alpenbogen', date: '2027-06-12', days: '4', registered: true }),
  R({ name: 'Seenrunde', date: '2027-06-13', fav: true, opens: '2027-02-01' }),
  R({ name: 'Altlauf', date: '2026-10-01', registered: true }),
  R({ name: 'Nur in der Liste', date: '2027-08-01' }),
];
const TRIPS = [
  { id: 't1', title: 'Wintertest', startDate: '2027-01-16', days: 1, entries: [{ packed: true }, { packed: false }, { packed: false }] },
  { id: 't2', title: 'Eigenes Rennen', startDate: '2027-03-20', days: 2, entries: [] },
  { id: 't3', title: 'Jura Nonstop', startDate: '2027-05-08', days: 3, entries: [] },
  { id: 't4', title: 'Kein Rennen', startDate: '2027-02-01', days: 1, entries: [] },
];
const RACES = { t1: { route: { km: 118.4, gainM: 1480 } }, t2: {} };
const make = () => comingItems({ trips: TRIPS, races: RACES, atlas: ROWS, today: TODAY });

describe('comingItems', () => {
  it('puts the races of the app and the list in one line by day', () => {
    const items = make();
    expect(items.map((i) => i.name)).toEqual(['Wintertest', 'Eigenes Rennen', 'Jura Nonstop', 'Alpenbogen', 'Seenrunde']);
    expect(items.map((i) => i.kind)).toEqual(['app', 'app', 'list', 'list', 'list']);
  });
  it('shows a race of the list once when it is a race of the app already', () => {
    const items = make();
    expect(items.filter((i) => i.name === 'Wintertest')).toHaveLength(1);
    const w = items[0];
    expect(w.row?.name).toBe('Wintertest');
    expect(w.registered).toBe(true);
    expect(w.km).toBe(118);
    expect(w.hm).toBe(1480);
  });
  it('keeps the trip of a list race that is no race of the app yet, so Prepare only marks it', () => {
    const jura = make().find((i) => i.name === 'Jura Nonstop');
    expect(jura.kind).toBe('list');
    expect(jura.trip?.id).toBe('t3');
  });
  it('leaves out races that are over and rows that are neither registered nor favourite', () => {
    const names = make().map((i) => i.name);
    expect(names).not.toContain('Altlauf');
    expect(names).not.toContain('Nur in der Liste');
    expect(names).not.toContain('Kein Rennen');
  });
  it('works with nothing at all', () => {
    expect(comingItems()).toEqual([]);
  });
  it('counts packing and steps of a race of the app', () => {
    const w = make()[0];
    expect(w.prep.packed).toBe(1);
    expect(w.prep.total).toBe(3);
    expect(w.prep.steps.length).toBeGreaterThan(0);
  });
});

describe('hero, counts and filters', () => {
  it('takes the next race of the app or one you are registered for', () => {
    const items = make();
    expect(heroOf(items, TODAY).name).toBe('Wintertest');
    expect(heroOf(items, '2027-01-17').name).toBe('Eigenes Rennen');
    expect(heroOf(items.filter((i) => !isMine(i)), TODAY)).toBeNull();
  });
  it('counts the days to the start', () => {
    const items = make();
    expect(daysToStart(items[0], TODAY)).toBe(6);
    expect(daysToStart({ date: '' }, TODAY)).toBeNull();
  });
  it('splits mine and favourites', () => {
    const items = make();
    const groups = clashGroups(items);
    expect(countsOf(items, groups)).toEqual({ reg: 3, fav: 2, clash: 1 });
    expect(filterItems(items, 'reg').every(isMine)).toBe(true);
    expect(filterItems(items, 'fav').map((i) => i.name)).toEqual(['Jura Nonstop', 'Seenrunde']);
    expect(filterItems(items, 'all')).toHaveLength(5);
  });
});

describe('clashGroups', () => {
  it('finds races that touch, rest days included, and names the others', () => {
    const items = make();
    const groups = clashGroups(items);
    expect(groups).toHaveLength(1);
    expect(groups[0].map((i) => i.name)).toEqual(['Alpenbogen', 'Seenrunde']);
    expect(items.find((i) => i.name === 'Alpenbogen').clash).toEqual(['Seenrunde']);
    expect(items.find((i) => i.name === 'Wintertest').clash).toEqual([]);
  });
  it('ignores races without a day', () => {
    const items = comingItems({ atlas: [R({ name: 'A', registered: true, date: '' }), R({ name: 'B', registered: true, date: '' })], today: TODAY });
    expect(clashGroups(items)).toEqual([]);
  });
});

describe('eventsOf', () => {
  it('lists the dates that wait, nearest first', () => {
    const items = make();
    const ev = eventsOf(items, TODAY);
    expect(ev.map((e) => e.d)).toEqual([...ev.map((e) => e.d)].sort());
    const kinds = ev.map((e) => e.kind);
    expect(kinds).toContain('closes');
    expect(kinds).toContain('opens');
    expect(ev.find((e) => e.kind === 'closes').item.name).toBe('Jura Nonstop');
    expect(ev.find((e) => e.kind === 'opens').n).toBe(22);
  });
  it('gives a step of the bike countdown that is late and leaves out one that is ticked', () => {
    const items = make();
    const ev = eventsOf(items, TODAY).filter((e) => e.item.name === 'Wintertest');
    expect(ev.length).toBeGreaterThan(0);
    expect(ev.every((e) => e.late)).toBe(true);
    const done = comingItems({
      trips: TRIPS,
      races: { ...RACES, t1: { ...RACES.t1, countdown: [{ id: 'cd-freeze', text: 'Stop', weeks: 6, done: true }] } },
      atlas: ROWS,
      today: TODAY,
    });
    expect(eventsOf(done, TODAY).filter((e) => e.item.name === 'Wintertest')).toEqual([]);
  });
});

describe('bandOf and nextOf', () => {
  it('draws the steps on the line of 8 weeks before the start', () => {
    const items = make();
    const b = bandOf(items[0], TODAY);
    expect(b.from).toBe('2026-11-21');
    expect(BAND_WEEKS).toBe(8);
    expect(b.started).toBe(true);
    expect(b.todayPos).toBeGreaterThan(0);
    expect(b.todayPos).toBeLessThanOrEqual(100);
    expect(b.steps.every((s) => s.pos >= 0 && s.pos <= 100)).toBe(true);
    expect(b.next).toBeTruthy();
  });
  it('has no band for a list race', () => {
    expect(bandOf(make().find((i) => i.kind === 'list'), TODAY)).toBeNull();
  });
  it('says what comes next', () => {
    const items = make();
    expect(nextOf(items.find((i) => i.kind === 'list'))).toBe('prepare');
    expect(nextOf(items[0])).toBe('pack');
    expect(nextOf(items[1])).toBe('route');
    const ready = comingItems({ trips: [{ ...TRIPS[0], entries: [{ packed: true }] }], races: RACES, atlas: [], today: TODAY })[0];
    expect(nextOf(ready)).toBe('race');
  });
});

describe('supplyOf (Versorgungs-Check)', () => {
  const P = (kind, km) => ({ kind, km });
  it('needs a route and stops first', () => {
    expect(supplyOf(0, [P('shop', 10)]).state).toBe('noroute');
    expect(supplyOf(120, []).state).toBe('nostops');
  });
  it('finds the longest stretch without shop, food, fuel or water and compares it with the limit', () => {
    const pois = [P('shop', 40), P('water', 70), P('sleep', 90), P('fuel', 190)];
    const s = supplyOf(250, pois, 80);
    expect(s).toMatchObject({ state: 'gap', km: 120, fromKm: 70, toKm: 190, limit: 80 });
    expect(supplyOf(250, pois, 130).state).toBe('ok');
    expect(supplyOf(250, pois, 120).state).toBe('ok');
  });
  it('counts the end of the route: the last stop to the finish is a stretch too', () => {
    expect(supplyOf(200, [P('shop', 20)], 80)).toMatchObject({ state: 'gap', km: 180, fromKm: 20, toKm: 200 });
  });
  it('limit: 80 km until the user sets another one (10 km or more)', () => {
    expect(SUPPLY_KM).toBe(80);
    expect(supplyLimit({})).toBe(80);
    expect(supplyLimit({ supplyKm: 50 })).toBe(50);
    expect(supplyLimit({ supplyKm: 5 })).toBe(80);
    expect(supplyLimit({ supplyKm: null })).toBe(80);
  });
  it('reaches the race of the app: own stops of the race and the places from OpenStreetMap count together', () => {
    const races = { t1: { route: { km: 100 }, pois: [{ kind: 'shop', km: 10 }], supplyKm: 40 } };
    const osm = { t1: [{ kind: 'water', km: 50 }] };
    const item = comingItems({ trips: TRIPS, races, atlas: ROWS, today: TODAY, osm }).find((i) => i.key === 't1');
    expect(item.prep.supply).toMatchObject({ state: 'gap', km: 50, limit: 40 });
    const without = comingItems({ trips: TRIPS, races, atlas: ROWS, today: TODAY }).find((i) => i.key === 't1');
    expect(without.prep.supply).toMatchObject({ state: 'gap', km: 90 });
    expect(make().find((i) => i.key === 't2').prep.supply.state).toBe('noroute');
  });
});
