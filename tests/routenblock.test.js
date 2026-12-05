// Bereich: Packen
import { describe, it, expect } from 'vitest';
import { routesForSport, orderRoutes, chosenOf, routeFields, hoursParts, ROUTE_KIND } from '../src/lib/routen/sportroutes.js';

const tour = (id, o = {}) => ({ id, title: id, km: 30, up: 800, down: 800, single: 10, unpaved: 10, kind: 'loop', days: 1, cond: 'medium', ...o });
const trail = tour('trail', { single: 60 });
const gravel = tour('gravel', { unpaved: 70 });
const descent = tour('descent', { kind: 'descent', up: 50, down: 900 });
const mostlyDown = tour('down', { kind: 'oneway', up: 100, down: 600 });
const flatOneWay = tour('flat', { kind: 'oneway', up: 600, down: 650 });
const multi = tour('multi', { days: 2, single: 60 });
const all = [trail, gravel, descent, mostlyDown, flatOneWay, multi];
const ids = (l) => l.map((x) => x.id);

describe('routesForSport', () => {
  it('cycling takes every tour', () => expect(ids(routesForSport(all, 'cycling'))).toEqual(ids(all)));
  it('cross country takes the single trails of one day', () => expect(ids(routesForSport(all, 'xc'))).toEqual(['trail']));
  it('gravel takes the unpaved tours', () => expect(ids(routesForSport(all, 'gravel'))).toEqual(['gravel']));
  it('downhill takes the descent and the tours that mostly go down', () => expect(ids(routesForSport(all, 'downhill'))).toEqual(['descent', 'down']));
  it('bikepacking takes the tours of several days', () => expect(ids(routesForSport(all, 'bikepacking'))).toEqual(['multi']));
  it('a sport the list does not know counts as cycling', () => expect(ids(routesForSport(all, undefined))).toEqual(ids(all)));
  it('knows the five bike sports', () => expect(Object.keys(ROUTE_KIND)).toEqual(['cycling', 'gravel', 'xc', 'downhill', 'bikepacking']));
});

describe('orderRoutes', () => {
  const t = (id, cond) => tour(id, { cond });
  it('difficult first, snow-bound last, the order inside a group stays', () => {
    const list = [t('a', 'medium'), t('b', 'difficult'), t('c', 'difficult'), t('d', 'easy'), t('e', 'difficult')];
    const out = orderRoutes(list, (x) => x.id === 'c');
    expect(ids(out)).toEqual(['b', 'e', 'a', 'd', 'c']);
  });
  it('does not change the list it gets', () => {
    const list = [t('a', 'medium'), t('b', 'difficult')];
    orderRoutes(list);
    expect(ids(list)).toEqual(['a', 'b']);
  });
});

describe('chosenOf and routeFields', () => {
  const route = { name: 'Runde', km: 40, start: { lat: 47.1, lon: 8.2 }, line: [[47.1, 8.2], [47.2, 8.3]] };
  it('keeps the route, trims the name, at least one day, hours rounded', () => {
    const c = chosenOf({ id: 'sm-1', src: 'app' }, { route, name: '  Runde ', start: '2026-12-12', days: 0, hours: 3.14159 });
    expect(c).toMatchObject({ name: 'Runde', start: '2026-12-12', days: 1, hours: 3.1, fromTour: 'sm-1', src: 'app' });
    expect(c.route).toBe(route);
  });
  it('a route of your own has no tour it comes from', () => {
    expect(chosenOf({ id: 'own-1', src: 'own' }, { route, name: 'x', days: 2 }).fromTour).toBeNull();
  });
  it('the trip gets the route, the start as the weather place and the tour it comes from', () => {
    const c = chosenOf({ id: 'sm-1', src: 'app' }, { route, name: 'Runde', days: 1 });
    expect(routeFields(c, (n) => `Start of ${n}`)).toEqual({ route, place: { name: 'Start of Runde', lat: 47.1, lon: 8.2 }, fromTour: 'sm-1' });
  });
  it('no route, no fields', () => expect(routeFields(null)).toEqual({}));
});

describe('hoursParts', () => {
  it('minutes in steps of ten', () => {
    expect(hoursParts(3.2)).toEqual({ h: 3, min: 10 });
    expect(hoursParts(0.1)).toEqual({ h: 0, min: 10 });
    expect(hoursParts(4)).toEqual({ h: 4, min: 0 });
  });
});
