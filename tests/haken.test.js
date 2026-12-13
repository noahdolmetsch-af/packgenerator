// «Heute abhaken» as the first block of Heute (Noah 23.11.2026 «2a»). Fictional data.
import { describe, it, expect } from 'vitest';
import { hakenPick, hakenIds, inFuerHeute, hakenNames, inGrid } from '../src/lib/home/haken.js';
import { openTicks } from '../src/lib/nav/punkte.js';
import { TILE, READY, wallOf, wallRecord, withHaken, HEAD_N2 } from '../src/lib/home/tiles.js';
import { SECTION_OF, sectionsOf } from '../src/lib/home/sections.js';
import DE from '../src/lib/i18n/de/index.js';

const st = (id, extra = {}) => ({ act: { id }, resting: false, todayDone: false, ...extra });
const ids = (l) => l.map((x) => x.id);

describe('hakenPick', () => {
  it('shows ALL ticks in the order of the states, a done one stays where it is', () => {
    const states = [st('a'), st('b', { todayDone: true }), st('c'), st('d'), st('e'), st('f'), st('g'), st('h'), st('i'), st('j')];
    const p = hakenPick(states);
    expect(p.shown.map((s) => s.act.id)).toEqual(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j']);
    expect(p.done).toBe(1);
    expect(p.total).toBe(10);
  });
  it('leaves the resting ones out and shows the meditation as a tile again (Noah 13.12.2026; before it stood only in «Für heute», 30.11.2026 «2a»)', () => {
    const states = [st('a'), st('rest', { resting: true }), st('meditation'), st('b'), st('x', { act: { id: 'x', page: 'meditation' } })];
    const p = hakenPick(states);
    expect(p.shown.map((s) => s.act.id)).toEqual(['a', 'meditation', 'b', 'x']);
    expect(inFuerHeute(states[2])).toBe(true);
    expect(inFuerHeute(states[0])).toBe(false);
  });
  it('counts the meditation in «x of y», like the page «Heute abhaken» (Noah 04.12.2026 «2a»), and shows its tile (13.12.2026)', () => {
    const states = [st('a', { todayDone: true }), st('rest', { resting: true }), st('meditation', { todayDone: true }), st('b'), st('x', { act: { id: 'x', page: 'meditation' } })];
    const p = hakenPick(states);
    expect(p.shown.map((s) => s.act.id)).toEqual(['a', 'meditation', 'b', 'x']);
    expect(p.done).toBe(2);
    expect(p.total).toBe(4);
    expect(p.total).toBe(p.shown.length);
    expect(hakenPick([st('a'), st('meditation', { todayDone: true })])).toMatchObject({ done: 1, total: 2 });
  });
  it('the menu counts the open ticks without the meditation, like the block (its tile does not change the open number)', () => {
    const states = [st('a', { open: true }), st('meditation', { open: true }), st('b', { open: true })];
    expect(openTicks(states)).toBe(2);
    expect(openTicks(states)).toBe(hakenPick(states).open);
  });
  it('counts the open ticks like the menu at «Plan» (not resting, a daily goal not reached)', () => {
    const states = [st('a', { open: true }), st('b', { open: false, todayDone: true }), st('r', { open: true, resting: true }), st('c', { open: true })];
    expect(hakenPick(states).open).toBe(2);
  });
  it('is empty without activities', () => {
    expect(hakenPick([])).toEqual({ shown: [], done: 0, total: 0, open: 0 });
  });
  it('hakenIds are the ones «Active today» must not show again', () => {
    const states = [st('a'), st('b'), st('c', { resting: true })];
    expect([...hakenIds(states)]).toEqual(['a', 'b']);
  });
  it('hakenIds hold the meditation too (its tile is in the block), so «Active today» does not show it either', () => {
    expect([...hakenIds([st('a'), st('meditation')])].sort()).toEqual(['a', 'meditation']);
  });
});

describe('the block on the wall', () => {
  it('is in the catalog, in the first area, the first tile of the ready wall and of the head', () => {
    expect(TILE.haken.sizes).toContain(TILE.haken.size);
    expect(SECTION_OF.haken).toBe('now');
    expect(ids(READY)[0]).toBe('haken');
    expect(ids(READY)[1]).toBe('pins'); // «Favoriten» stand right under it (Noah 27.11.2026 «1-5a», moved by Noah 29.11.2026 «b», impeccable F-13)
    expect(HEAD_N2.slice(0, 2)).toEqual(['haken', 'pins']);
    expect(DE[TILE.haken.label]).toBeTruthy();
    expect(DE[TILE.haken.pitch]).toBeTruthy();
    expect(ids(sectionsOf(READY)[0].tiles).slice(0, 2)).toEqual(['haken', 'pins']);
  });
  it('a wall of before (v < 23) gets it on top once; taken away or moved after that, it stays so', () => {
    expect(ids(withHaken([{ id: 'body', size: 'l' }, { id: 'week', size: 'l' }]))).toEqual(['haken', 'body', 'week']);
    expect(ids(withHaken([{ id: 'week', size: 'l' }, { id: 'haken', size: 'long' }]))).toEqual(['week', 'haken']);
    expect(ids(wallOf({ v: 22, tiles: [{ id: 'body', size: 'l' }, { id: 'week', size: 'l' }] }))).toEqual(['haken', 'pins', 'body', 'week']);
    expect(ids(wallOf({ v: 23, tiles: [{ id: 'body', size: 'l' }, { id: 'week', size: 'l' }] }))).toEqual(['pins', 'body', 'week']); // «Favoriten» come once on top (v 24); «Heute abhaken» taken away by hand: stays away
    expect(ids(wallOf({ v: 24, tiles: [{ id: 'body', size: 'l' }, { id: 'week', size: 'l' }] }))).toEqual(['body', 'week']); // both taken away by hand: stay away
    expect(ids(wallOf({ v: 21, tiles: [{ id: 'body', size: 'l' }, { id: 'week', size: 'l' }] }))).toEqual(['haken', 'pins', 'body', 'week']);
    expect(wallRecord([]).v).toBe(25);
  });
});

describe('every tick stands once on Heute (Noah 05.12.2026 «1a»)', () => {
  const nameOf = (a) => a.name;
  const states = [
    { act: { id: 'gym', name: 'Gym' }, todayDone: false, open: true },
    { act: { id: 'med', name: 'Meditation', page: 'meditation' }, todayDone: false, open: true },
    { act: { id: 'cold', name: ' Kaltwasser ' }, resting: true, todayDone: false },
  ];
  it('names what the block shows, in lower case, with the meditation and without the resting ones', () => {
    expect([...hakenNames(states, nameOf)]).toEqual(['gym', 'meditation']);
  });
  it('finds a name of another list in that set, regardless of case and spaces', () => {
    const names = hakenNames(states, nameOf);
    expect(inGrid(names, ' GYM')).toBe(true);
    expect(inGrid(names, 'Kaltwasser')).toBe(false);
    expect(inGrid(names, 'Yoga')).toBe(false);
    expect(inGrid(undefined, 'Gym')).toBe(false);
  });
});
