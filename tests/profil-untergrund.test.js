// Bereich: Unterwegs und Karte
// «Untergrund» under the profile of your own tour (Noah 29.12.2026 «3a», like komoot): the fountain search asks the ways of the route
// in the same 15-km pieces; one letter per 100 m; the shares come from one place (vorschlaege/osmtour.js groundParts). Fictional data, no network.
import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { clearPauses } from '../src/lib/route/serverpause.js';
import { buildQuery, pieceRanges, piecesOf, groundOf, loadPois, readPois, GROUND_STEP_KM, GROUND_V, cumKm } from '../src/lib/route/pois.js';
import { groundParts } from '../src/lib/vorschlaege/osmtour.js';
import { technikOf } from '../src/lib/vorschlaege/technik.js';
import { groundIn, groundRuns } from '../src/lib/map/profilkarte.js';

const ok = (body) => ({ ok: true, status: 200, json: async () => body, text: async () => JSON.stringify(body) });
beforeEach(() => clearPauses());

// a straight line east at 47° N, 0.001° lon ≈ 76 m
const line = (n, lon0 = 7) => Array.from({ length: n }, (_, i) => [47, lon0 + i * 0.001]);
const way = (id, from, to, tags) => ({ type: 'way', id, tags: { highway: 'residential', ...tags }, geometry: line(to - from + 1, 7 + from * 0.001).map(([lat, lon]) => ({ lat, lon })) });

describe('the question', () => {
  it('asks the ways of the route only when wanted, in the same question as the places', () => {
    const l = line(20);
    expect(buildQuery(l)).not.toMatch(/highway/);
    const q = buildQuery(l, { ways: true });
    expect(q).toMatch(/drinking_water/);
    expect(q).toMatch(/way\(around:30,[^)]+\)\["highway"\];\nout tags geom;$/);
  });
});

describe('pieces and their km', () => {
  it('a short tour is one piece from 0 to its end', () => {
    const l = line(100);
    const total = cumKm(l).at(-1);
    expect(pieceRanges(l)).toEqual([{ fromKm: 0, toKm: total }]);
  });
  it('a long tour: as many ranges as pieces, without gaps or overlap', () => {
    const l = line(800); // about 60 km
    const r = pieceRanges(l);
    expect(r).toHaveLength(piecesOf(l).length);
    expect(r[0].fromKm).toBe(0);
    for (let i = 1; i < r.length; i++) expect(r[i].fromKm).toBeCloseTo(r[i - 1].toKm, 9);
    expect(r.at(-1).toKm).toBeCloseTo(cumKm(l).at(-1), 9);
  });
});

describe('the letters of a piece', () => {
  it('one letter per 100 m by the nearest way; - where no way is near', () => {
    const l = line(40); // about 3 km
    const json = { elements: [way(1, 0, 13, { surface: 'asphalt' }), way(2, 13, 26, { highway: 'track', surface: 'gravel' })] };
    const g = groundOf(json, l, 0, cumKm(l).at(-1), true);
    expect(g).toHaveLength(Math.floor(cumKm(l).at(-1) / GROUND_STEP_KM) + 1);
    expect(g).toMatch(/^p+u+-+$/);
  });
  it('no answer: only - for the km of the piece', () => {
    const l = line(40);
    expect(groundOf(null, l, 0, 1)).toBe('----------');
  });
  it('pieces one after the other give the same letters as the whole line at once', () => {
    const l = line(40);
    const total = cumKm(l).at(-1);
    const json = { elements: [way(1, 0, 20, { surface: 'asphalt' }), way(2, 20, 39, { highway: 'path' })] };
    const whole = groundOf(json, l, 0, total, true);
    const cut = 1.3;
    expect(groundOf(json, l, 0, cut) + groundOf(json, l, cut, total, true)).toBe(whole);
  });
});

describe('the shares (one place)', () => {
  it('paved, gravel or path, single trail of the cuts with a way; known of all cuts', () => {
    expect(groundParts('ppppppuuss')).toEqual({ single: 20, unpaved: 20, paved: 60, known: 100 });
    expect(groundParts('pppp--uu--')).toEqual({ single: 0, unpaved: 33, paved: 67, known: 60 });
    expect(groundParts('')).toEqual({ single: 0, unpaved: 0, paved: 0, known: 0 });
    expect(groundParts('---')).toEqual({ single: 0, unpaved: 0, paved: 0, known: 0 });
  });
  it('the tour suggestions count the same way', () => {
    const l = line(40);
    const json = { elements: [way(1, 0, 20, { surface: 'asphalt' }), way(2, 20, 39, { highway: 'path' })] };
    const rec = technikOf(json, l);
    const gp = groundParts(rec.ground);
    expect([rec.single, rec.unpaved, rec.paved]).toEqual([gp.single, gp.unpaved, gp.paved]);
  });
});

describe('the strip follows the zoom of the profile', () => {
  it('letters of a stretch and runs in km of the profile', () => {
    const g = 'ppppuuuuss';
    expect(groundIn(g, 10)).toBe(g);
    expect(groundIn(g, 10, 4, 8)).toBe('uuuu');
    expect(groundRuns(g, 10)).toEqual([
      { c: 'p', fromKm: 0, toKm: 4 },
      { c: 'u', fromKm: 4, toKm: 8 },
      { c: 's', fromKm: 8, toKm: 10 },
    ]);
    expect(groundRuns(g, 10, 5, 7).map((r) => r.c)).toEqual(['u']);
    expect(groundRuns('', 10)).toEqual([]);
  });
});

describe('stored with the fountains', () => {
  it('a long tour: the letters of every piece end to end; an old list without the ground is asked once more', async () => {
    const db = createDb(`untergrund-${Math.random()}`);
    const l = line(400); // about 30 km: 2 pieces
    const tour = { id: 'test_data_gtp_untergrund', route: { line: l, km: 30 } };
    const json = { elements: [way(1, 0, 399, { surface: 'asphalt' }), { type: 'node', id: 7, lat: 47, lon: 7.01, tags: { amenity: 'drinking_water' } }] };
    let n = 0;
    const fetcher = async () => (n++, ok(json));
    const r = await loadPois(db, tour, { fetcher, urls: ['https://a.test'] });
    const pieces = piecesOf(l).length;
    expect(n).toBe(pieces);
    expect(r.gv).toBe(GROUND_V);
    expect(r.items.map((p) => p.kind)).toEqual(['water']); // the ways are not places
    expect(r.ground).toHaveLength(Math.floor(cumKm(l).at(-1) / GROUND_STEP_KM) + 1);
    expect(r.ground).toMatch(/^p+$/);
    // from the cache now
    await loadPois(db, tour, { fetcher, urls: ['https://a.test'] });
    expect(n).toBe(pieces);
    // a list stored before the ground strip: asked once more
    const stored = await readPois(db, tour.id);
    await db.meta.put({ key: `pois.${tour.id}`, value: { ...stored, gv: undefined, ground: undefined } });
    const again = await loadPois(db, tour, { fetcher, urls: ['https://a.test'] });
    expect(n).toBe(2 * pieces);
    expect(again.ground).toMatch(/^p+$/);
    db.close();
  });
  it('a piece without an answer stays - in the letters', async () => {
    const db = createDb(`untergrund-${Math.random()}`);
    const l = line(400);
    const tour = { id: 'test_data_gtp_untergrund2', route: { line: l, km: 30 } };
    const json = { elements: [way(1, 0, 399, { surface: 'asphalt' })] };
    let n = 0;
    const fetcher = async () => (++n === 2 ? { ok: false, status: 504, json: async () => ({}), text: async () => '', headers: { get: () => null } } : ok(json));
    const r = await loadPois(db, tour, { fetcher, urls: ['https://a.test'] });
    expect(r.partial).toBe(1);
    expect(r.ground).toMatch(/^p+-+p*$/); // the second piece got no answer
    db.close();
  });
});
