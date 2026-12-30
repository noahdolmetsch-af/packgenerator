// Bereich: Rennen
// «Versorgung an der Strecke» in Stücken (Noah 29.12.2026 «3a»): the places along a route asked piece by piece, kept in the shared place,
// holes written down and asked again. Fictional line and answers, a fake server, no network.
import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import { PIECE_KM, piecesOfRoute, piecesToAsk, holesAfter, missingKm, reaskDue, REASK_MS, loadAlongPieces, readStand, standKey } from '../src/lib/orte/versorgung.js';
import { readRoute, keepRoute } from '../src/lib/orte/strecke.js';
import { cacheGet } from '../src/lib/race/store.js';

// a fictional route going north, 40 km, a point every kilometre
const KM_PER_DEG = 111.2;
const PTS = Array.from({ length: 41 }, (_, i) => ({ lat: 47 + i / KM_PER_DEG, lon: 7.5, km: i }));
const at = (km, tags, id) => ({ type: 'node', id, lat: 47 + km / KM_PER_DEG, lon: 7.501, tags });
const SHOP = (km, id) => at(km, { shop: 'supermarket', name: `test_data_vs_ Laden ${id}` }, id);
const FUEL = (km, id) => at(km, { amenity: 'fuel', name: `test_data_vs_ Tankstelle ${id}`, opening_hours: '24/7' }, id);
const FOUNTAIN = (km, id) => at(km, { amenity: 'drinking_water' }, id);

const ok = (elements) => ({ ok: true, status: 200, json: async () => ({ elements }) });
const bad = () => ({ ok: false, status: 504, text: async () => '', headers: { get: () => null }, json: async () => ({}) });
/**
 * A fake server: answers by the piece asked (found from the first point of the question): `answers[i]` is an element list for piece i,
 * or null for a piece every server fails on. `pieces()` lists the pieces asked, once each.
 */
const server = (answers) => {
  const asked = [];
  const f = async (_url, init) => {
    const lat = Number(/around:\d+,(-?\d+\.\d+),/.exec(decodeURIComponent(String(init?.body ?? '')))?.[1]);
    const i = Math.floor(((lat - 47) * KM_PER_DEG + 1) / PIECE_KM);
    if (!asked.includes(i)) asked.push(i);
    const a = answers[i];
    return a ? ok(a) : bad();
  };
  f.pieces = () => asked;
  return f;
};

describe('pieces of a route', () => {
  it('splits a long route in pieces of PIECE_KM that lie one after the other', () => {
    const pieces = piecesOfRoute(PTS);
    expect(pieces.length).toBe(Math.ceil(40 / PIECE_KM));
    expect(pieces[0].a).toBe(0);
    expect(pieces.at(-1).b).toBe(40);
    for (let i = 1; i < pieces.length; i++) expect(pieces[i].a).toBeLessThanOrEqual(pieces[i - 1].b + 0.5);
  });
  it('gives nothing for a line without km or points', () => {
    expect(piecesOfRoute([])).toEqual([]);
    expect(piecesOfRoute([{ lat: 47, lon: 7.5, km: 0 }])).toEqual([]);
    expect(piecesOfRoute([{ lat: 47, lon: 7.5 }, { lat: 47.1, lon: 7.5 }])).toEqual([]);
  });
});

describe('holes', () => {
  const pieces = [{ a: 0, b: 15 }, { a: 15, b: 30 }, { a: 30, b: 40 }];
  it('asks all pieces, or only the ones that touch a hole', () => {
    expect(piecesToAsk(pieces, [[15, 30]], false)).toHaveLength(3);
    expect(piecesToAsk(pieces, [[15, 30]], true)).toEqual([pieces[1]]);
    expect(piecesToAsk(pieces, [[10, 20]], true)).toEqual([pieces[0], pieces[1]]);
    expect(piecesToAsk(pieces, [], true)).toEqual([]);
  });
  it('keeps the old holes that were not asked and adds the new failed pieces, by km', () => {
    expect(holesAfter([[0, 15], [30, 40]], [pieces[0]], [])).toEqual([[30, 40]]);
    expect(holesAfter([[30, 40]], [pieces[0]], [pieces[0]])).toEqual([[0, 15], [30, 40]]);
    expect(holesAfter([], pieces, [pieces[2], pieces[1]])).toEqual([[15, 30], [30, 40]]);
  });
  it('counts the missing km, at most the route and at least 1', () => {
    expect(missingKm({ holes: [[0, 15], [30, 40]] }, 291)).toBe(25);
    expect(missingKm({ holes: [[0, 15]] }, 10)).toBe(10);
    expect(missingKm({ holes: [[0, 0.2]] }, 100)).toBe(1);
    expect(missingKm({ holes: [] }, 100)).toBe(0);
    expect(missingKm(null, 100)).toBe(0);
  });
  it('asks the holes again by itself only when the last question is old enough', () => {
    const now = Date.parse('2026-12-29T20:00:00Z');
    expect(reaskDue(null, now)).toBe(false);
    expect(reaskDue({ holes: [] }, now)).toBe(false);
    expect(reaskDue({ holes: [[0, 5]], askedAt: new Date(now - REASK_MS + 1000).toISOString() }, now)).toBe(false);
    expect(reaskDue({ holes: [[0, 5]], askedAt: new Date(now - REASK_MS - 1000).toISOString() }, now)).toBe(true);
    expect(reaskDue({ holes: [[0, 5]] }, now)).toBe(true);
  });
});

describe('loadAlongPieces', () => {
  it('asks piece by piece, keeps the places by km in the shared place and writes no hole when all answer', async () => {
    const id = 'test_data_vs_all';
    const f = server([[SHOP(3, 1), FUEL(4, 2)], [FOUNTAIN(20, 3)], [SHOP(35, 4)]]);
    const steps = [];
    const r = await loadAlongPieces(id, PTS, { fetcher: f, onprogress: (i, n) => steps.push([i, n]) });
    expect(f.pieces()).toEqual([0, 1, 2]);
    expect(steps).toEqual([[1, 3], [2, 3], [3, 3]]);
    expect(r).toMatchObject({ asked: 3, ok: 3, failed: 0, why: null });
    expect(r.list.map((p) => p.kind)).toEqual(['shop', 'fuel', 'water', 'shop']);
    expect(r.list.map((p) => Math.round(p.km))).toEqual([3, 4, 20, 35]);
    expect((await readRoute(id)).length).toBe(4);
    const stand = await readStand(id);
    expect(stand.holes).toEqual([]);
    expect(stand.pieces).toBe(3);
    expect(reaskDue(stand)).toBe(false);
  });

  it('a piece without an answer becomes a hole; the other pieces still give their places', async () => {
    const id = 'test_data_vs_hole';
    const f = server([[SHOP(3, 11)], null, [SHOP(35, 12)]]);
    const r = await loadAlongPieces(id, PTS, { fetcher: f });
    expect(r.ok).toBe(2);
    expect(r.failed).toBe(1);
    expect(r.why).toBeTruthy();
    expect(r.list.map((p) => p.id)).toEqual(['node/11', 'node/12']);
    const stand = await readStand(id);
    expect(stand.holes.length).toBe(1);
    expect(stand.holes[0][0]).toBeGreaterThan(10);
    expect(stand.holes[0][1]).toBeLessThan(35);
    expect(missingKm(stand, 40)).toBeGreaterThan(0);
  });

  it('asking again with onlyHoles asks only the failed piece, keeps the rest and clears the hole', async () => {
    const id = 'test_data_vs_again';
    await loadAlongPieces(id, PTS, { fetcher: server([[SHOP(3, 21)], null, [SHOP(35, 22)]]) });
    expect((await readStand(id)).holes.length).toBe(1);
    const f = server([null, [FOUNTAIN(20, 23)], null]);
    const r = await loadAlongPieces(id, PTS, { fetcher: f, onlyHoles: true });
    expect(f.pieces()).toEqual([1]);
    expect(r.asked).toBe(1);
    expect(r.failed).toBe(0);
    expect(r.list.map((p) => p.id)).toEqual(['node/21', 'node/23', 'node/22']);
    expect((await readStand(id)).holes).toEqual([]);
  });

  it('a place the person planned stays when a new answer for its stretch does not have it', async () => {
    const id = 'test_data_vs_planned';
    await keepRoute(id, [{ id: 'mine', kind: 'food', sub: 'cafe', name: 'test_data_vs_ Mein Café', lat: 47.03, lon: 7.5, km: 3.3, planned: true }, { id: 'node/old', kind: 'shop', km: 4, name: 'alt' }]);
    const r = await loadAlongPieces(id, PTS, { fetcher: server([[SHOP(5, 31)], [], []]) });
    expect(r.list.map((p) => p.id)).toEqual(['mine', 'node/31']);
  });

  it('when no piece answers, the old list stays and every piece is a hole', async () => {
    const id = 'test_data_vs_none';
    await keepRoute(id, [{ id: 'node/keep', kind: 'shop', km: 4, name: 'bleibt' }]);
    const r = await loadAlongPieces(id, PTS, { fetcher: server([null]) });
    expect(r.ok).toBe(0);
    expect(r.failed).toBe(3);
    expect(r.list.map((p) => p.id)).toEqual(['node/keep']);
    expect((await readStand(id)).holes.length).toBe(3);
    expect((await cacheGet(standKey(id))).data.pieces).toBe(3);
  });

  it('asks nothing for a route without a line', async () => {
    const f = server([[]]);
    const r = await loadAlongPieces('test_data_vs_empty', [], { fetcher: f });
    expect(f.pieces()).toEqual([]);
    expect(r).toMatchObject({ asked: 0, ok: 0, failed: 0 });
    expect(await readStand('test_data_vs_empty')).toBeNull();
  });
});
