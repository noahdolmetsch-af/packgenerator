// Bereich: Rennen
// «Routenbuch bauen»: the book made from the route of a race and the places of the free map data (src/lib/routenbuch/auto.js, autofetch.js). Invented route and places.
import './setup/de.js';
import { describe, it, expect } from 'vitest';
import 'fake-indexeddb/auto';
import { sampleRoute } from '../src/lib/race/sample.js';
import { lineKm } from '../src/lib/race/race.js';
import { bookOf, ahead } from '../src/lib/routenbuch/book.js';
import { planOf, lightAt, paramsOf } from '../src/lib/routenbuch/plan.js';
import { heightLine, climbsOfRoute, slotsOf, poiOfPlace, autoRaw, autoBook, sectionsOf } from '../src/lib/routenbuch/auto.js';
import { buildBook, doneOf, routeChanged, SECTION_KM } from '../src/lib/routenbuch/autofetch.js';
import { readBook } from '../src/lib/routenbuch/bookstore.js';
import { readRoute } from '../src/lib/orte/strecke.js';

const route = sampleRoute();
const pts = lineKm(route);

describe('the height line', () => {
  it('has a point every 100 m and a climb sum that only grows', () => {
    const h = heightLine(route);
    expect(h.ele.length).toBe(Math.round(route.km / 0.1) + 1);
    expect(h.cum.every((c, i) => i === 0 || c >= h.cum[i - 1])).toBe(true);
    expect(h.cum.at(-1)).toBeGreaterThan(1000);
  });
  it('is null for a route without length', () => {
    expect(heightLine({})).toBeNull();
    expect(heightLine(null)).toBeNull();
  });
  it('finds the climbs with their numbers', () => {
    const c = climbsOfRoute(heightLine(route).profile);
    expect(c.length).toBeGreaterThan(3);
    for (const x of c) {
      expect(x.k1).toBeGreaterThan(x.k0);
      expect(x.gain).toBeGreaterThanOrEqual(100);
      expect(x.max).toBeGreaterThanOrEqual(x.avg);
    }
  });
});

describe('opening hours as the slots of the book', () => {
  it('counts the open weekdays and the single moments', () => {
    const o = slotsOf('Mo-Fr 08:00-18:00; Sa 08:00-13:00');
    expect(o).toMatchObject({ wf: 0, wm: 5, wa: 0, sa: 1, so: 0, sf: 0, nt: 0 });
  });
  it('knows 24/7 and gives null for text it cannot read', () => {
    expect(slotsOf('24/7')).toMatchObject({ wf: 5, nt: 1, sf: 1 });
    expect(slotsOf('nach Vereinbarung')).toBeNull();
    expect(slotsOf('')).toBeNull();
  });
});

describe('a place of the map data as a place of the book', () => {
  const base = { lat: 46.5, lon: 8.1, km: 12.34, offKm: 0.2, phone: '', hours: '' };
  it('translates the kinds', () => {
    expect(poiOfPlace({ ...base, kind: 'shop', sub: 'supermarket', name: 'Muster-Markt' }, 0)).toMatchObject({ kind: 'food', sub: 'Supermarkt', km: 12.3, off: 200 });
    expect(poiOfPlace({ ...base, kind: 'fuel' }, 1)).toMatchObject({ kind: 'food', sub: 'Tankstelle' });
    expect(poiOfPlace({ ...base, kind: 'water', sub: 'drinking_water' }, 2)).toMatchObject({ kind: 'water', conf: 'ok' });
    expect(poiOfPlace({ ...base, kind: 'water', sub: 'fountain' }, 3)).toMatchObject({ kind: 'water', conf: 'mid' });
    expect(poiOfPlace({ ...base, kind: 'shelter', sub: 'bus_stop' }, 4)).toMatchObject({ kind: 'sleep', sub: 'Unterstand' });
    expect(poiOfPlace({ ...base, kind: 'station' }, 5)).toMatchObject({ kind: 'other', sub: 'Bahnhof (Ausstieg)' });
    expect(poiOfPlace({ ...base, kind: 'bike' }, 6)).toMatchObject({ kind: 'bike', sub: 'Velowerkstatt' });
  });
  it('leaves out what the book does not keep and places without a position', () => {
    expect(poiOfPlace({ ...base, kind: 'toilet' }, 0)).toBeNull();
    expect(poiOfPlace({ ...base, kind: 'atm' }, 0)).toBeNull();
    expect(poiOfPlace({ ...base, kind: 'shop', lat: NaN }, 0)).toBeNull();
  });
  it('marks places far from the route as «wide»', () => {
    expect(poiOfPlace({ ...base, kind: 'food', sub: 'cafe', offKm: 0.4 }, 0).w).toBeUndefined();
    expect(poiOfPlace({ ...base, kind: 'food', sub: 'cafe', offKm: 1.4 }, 0).w).toBe(1);
  });
  it('gives hotels a comfort level from stars and spa', () => {
    const h = (o) => poiOfPlace({ ...base, kind: 'sleep', sub: 'hotel', ...o }, 0);
    expect(h({ stars: 4 })).toMatchObject({ lx: 3, st: 4 });
    expect(h({ stars: 3, spa: true })).toMatchObject({ lx: 3, spa: 1 });
    expect(h({ stars: 3 }).lx).toBe(2);
    expect(h({}).lx).toBe(1);
    expect(poiOfPlace({ ...base, kind: 'sleep', sub: 'hostel' }, 0).lx).toBeUndefined();
  });
  it('reads the hours and marks places without hours as less sure', () => {
    const a = poiOfPlace({ ...base, kind: 'shop', hours: 'Mo-Sa 08:00-18:00' }, 0);
    expect(a.hours).toBe('Mo-Sa 08:00-18:00');
    expect(a.oh.wm).toBe(5);
    expect(poiOfPlace({ ...base, kind: 'shop' }, 0).conf).toBe('mid');
  });
});

describe('the book', () => {
  const places = [
    { id: 'node/1', kind: 'shop', sub: 'bakery', name: 'Bäckerei Muster', lat: 46.5, lon: 8.1, km: 30, offKm: 0.1, hours: 'Mo-Fr 06:00-17:00' },
    { id: 'node/2', kind: 'water', sub: 'drinking_water', name: '', lat: 46.5, lon: 8.1, km: 55, offKm: 0.05 },
  ];
  it('is a book that the pages can read, with the line for the light', () => {
    const book = autoBook({ route, pts, places, title: 'Muster' });
    expect(book.k1).toBeCloseTo(route.km, 0);
    expect(book.pois.length).toBe(2);
    expect(book.rt.length).toBeGreaterThan(10);
    expect(ahead(book, 'food', 0, 1, 'egal', true)[0].lead.name).toBe('Bäckerei Muster');
    const plan = planOf(book, paramsOf({ start: '2027-06-12T06:00' }));
    expect(lightAt(plan, book, 50)).toMatch(/day|dusk|night/);
  });
  it('is allowed without places (the places follow), but a file without places is still refused', () => {
    expect(autoBook({ route, pts, places: [] }).pois).toEqual([]);
    expect(bookOf(autoRaw({ route, pts, places: [] }))).toBeNull();
  });
  it('keeps how far the places are loaded', () => {
    const book = autoBook({ route, pts, auto: { len: 40, total: 5, done: [0, 1], at: '2026-12-14T10:00:00Z' } });
    expect(book.meta.auto).toEqual({ len: 40, total: 5, done: [0, 1], at: '2026-12-14T10:00:00Z', km: 0, n: 0 });
    expect(autoBook({ route, pts, auto: { len: 40, total: 5, done: [], at: '', km: 988.8, n: 500 } }).meta.auto).toMatchObject({ km: 988.8, n: 500 });
  });
  it('is null for a route without length', () => {
    expect(autoBook({ route: {}, pts: [] })).toBeNull();
  });
});

describe('the sections', () => {
  it('cover the route without a gap', () => {
    const s = sectionsOf(988.8, 40);
    expect(s.length).toBe(25);
    expect(s[0].a).toBe(0);
    expect(s.at(-1).b).toBeCloseTo(988.8, 0);
    s.slice(1).forEach((x, i) => expect(x.a).toBeCloseTo(s[i].b, 0));
  });
  it('is one section for a short route', () => {
    expect(sectionsOf(12, 40)).toEqual([{ n: 0, a: 0, b: 12 }]);
  });
});

describe('loading the places', () => {
  const answer = (body) => ({ ok: true, json: async () => body });
  const one = (km) => {
    const p = pts.find((x) => x.km >= km);
    return { type: 'node', id: Math.round(km * 10), lat: p.lat, lon: p.lon, tags: { shop: 'bakery', name: `Laden ${Math.round(km)}` } };
  };
  it('builds the book part by part, keeps the places and goes on where it stopped', async () => {
    const id = 'race-auto-1';
    const total = sectionsOf(route.km, SECTION_KM).length;
    let calls = 0;
    const doneOrder = Array.from({ length: total }, (_, i) => i);
    const steps = [];
    const fetcher = async () => {
      calls++;
      const sec = sectionsOf(route.km, SECTION_KM)[doneOrder[calls - 1]];
      return answer({ elements: [one((sec.a + sec.b) / 2)] });
    };
    let stopAfter = 2;
    const r1 = await buildBook({ id, route, pts, title: 'Muster', fetcher, onStep: (d) => steps.push(d), stop: () => steps.at(-1) >= stopAfter });
    expect(r1.stopped).toBe(true);
    expect(calls).toBe(2);
    let rec = await readBook(id);
    expect(rec.data.meta.auto.done).toEqual([0, 1]);
    expect((await readRoute(id)).length).toBe(2);
    stopAfter = 1e9;
    const r2 = await buildBook({ id, route, pts, title: 'Muster', fetcher });
    expect(r2.stopped).toBe(false);
    expect(calls).toBe(total);
    rec = await readBook(id);
    expect(rec.data.meta.auto.done.length).toBe(total);
    expect(rec.data.pois.length).toBe(total);
  });
  it('tries the next server when one is busy and gives a plain error when all fail', async () => {
    const id = 'race-auto-2';
    const seen = [];
    const busy = async (url) => {
      seen.push(url);
      return { ok: false, status: 429, json: async () => ({}) };
    };
    await expect(buildBook({ id, route, pts, fetcher: busy })).rejects.toThrow('busy');
    expect(new Set(seen).size).toBe(3);
    const rec = await readBook(id);
    expect(rec.data.meta.auto.done).toEqual([]);
  });
  it('does not continue a book that was loaded from a file, it makes its own', () => {
    expect(doneOf({ meta: { title: '', sectors: [] } }, sectionsOf(100, 40)).size).toBe(0);
  });
});

describe('a changed route', () => {
  const made = (km, n) => ({ meta: { auto: { len: SECTION_KM, total: sectionsOf(km, SECTION_KM).length, done: [0, 1], at: '', km, n } } });
  it('is noticed from the length and the number of points, for a book of the app only', () => {
    expect(routeChanged(made(500, 200), { km: 500 }, new Array(200))).toBe(false);
    expect(routeChanged(made(500, 200), { km: 503.4 }, new Array(200))).toBe(true);
    expect(routeChanged(made(500, 200), { km: 500 }, new Array(240))).toBe(true);
    expect(routeChanged({ meta: { title: '', sectors: [] } }, { km: 500 }, [])).toBe(false);
    expect(routeChanged(null, { km: 500 }, [])).toBe(false);
  });
  it('does not count the loaded parts of a route that has another length', () => {
    const secs = sectionsOf(500, SECTION_KM);
    expect(doneOf(made(500, 200), secs, 500).size).toBe(2);
    expect(doneOf(made(500, 200), secs, 507).size).toBe(0);
  });
});
