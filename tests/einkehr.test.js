// Bereich: Packen
// «Eine Einkehr unterwegs» der Tourvorschläge (Noah 06.12.2026): die Orte, die Lücken, die kurze Variante, das Merken. Erfundene Daten.
import { describe, it, expect } from 'vitest';
import { buildFoodQuery, kindOfTags, parseFood, hutsNear, mergeStops, gapsOf, gapsByDay, dayRanges, dayOfKm, reachInDay, climbTo, lineTo, variantsOf, reachHours, loadFood, cacheKey, winterMonth, suggestPicks, starPlace, starredStops, closedStars, HUT_M, FAR_M, ROUND_M, farOnly, detourMin, loadFar, farKey, spreadCap, spreadPick, piecesOf, askPieces, SECTION_KM, BUCKET_KM, PER_BUCKET, VERSION, clustersOf, fitOf, stripOf, gapRowsOf, LUNCH_FROM, holesOnTour, inHoles } from '../src/lib/vorschlaege/einkehr.js';
import { fetchOverpass } from '../src/lib/route/pois.js';
import { originalOf } from '../src/lib/vorschlaege/planen.js';

// a straight tour north from (47, 8): 0.01° of latitude is about 1.11 km, 40 points over about 44 km
const N = 41;
const line = Array.from({ length: N }, (_, i) => [47 + i * 0.01, 8]);
const ele = Array.from({ length: N }, (_, i) => 500 + (i <= 20 ? i * 30 : (40 - i) * 30 + 0)); // up 600 m, then down 600 m
const tour = { id: 't1', title: 'Fictional', km: 44, up: 600, down: 600, kind: 'oneway', line, ele };
const at = (km) => 47 + (km / 44) * 0.4; // the latitude at a km of the straight tour
const el = (id, km, tags, side = 0) => ({ type: 'node', id, lat: at(km), lon: 8 + side, tags });

describe('originalOf', () => {
  it('names the page of the official route with the stage', () => {
    expect(originalOf({ route: '33', et: 2, days: 1 })).toEqual({ url: 'https://veloland.ch/de/mountainbikeland/route-33', src: 'sm', route: '33', stage: 2 });
  });
  it('a day tour of several stages has no single stage, a tour from OpenStreetMap links its relation', () => {
    expect(originalOf({ route: '33', et: 1, days: 2 }).stage).toBe(null);
    expect(originalOf({ src: 'osm', rel: 123 })).toEqual({ url: 'https://www.openstreetmap.org/relation/123', src: 'osm', route: null, stage: null });
  });
  it('gives nothing without a usable route and never an address that could be bent', () => {
    expect(originalOf(null)).toBe(null);
    expect(originalOf({ route: '../x' })).toBe(null);
    expect(originalOf({ src: 'osm' })).toBe(null);
  });
});

describe('the question', () => {
  it('asks for restaurants, cafés, beer gardens and alpine huts with a name, near the line', () => {
    const q = buildFoodQuery(line);
    expect(q).toContain('[out:json]');
    expect(q).toContain('"amenity"~"^(restaurant|cafe|biergarten|pub)$"');
    expect(q).toContain('"tourism"="alpine_hut"');
    expect(q).toContain('47,8');
  });
  it('asks nothing without a line', () => {
    expect(buildFoodQuery([])).toBe('');
    expect(buildFoodQuery([[47, 8]])).toBe('');
  });
  it('knows the kind by the tags', () => {
    expect(kindOfTags({ tourism: 'alpine_hut' })).toBe('hut');
    expect(kindOfTags({ amenity: 'biergarten' })).toBe('restaurant');
    expect(kindOfTags({ amenity: 'cafe' })).toBe('cafe');
    expect(kindOfTags({ amenity: 'bench' })).toBe(null);
  });
});

describe('parseFood', () => {
  const json = {
    elements: [
      el(1, 30, { amenity: 'restaurant', name: 'Alpenblick', opening_hours: 'Mo-Su 09:00-18:00', phone: '+41 71 000 00 00' }),
      el(2, 12, { amenity: 'cafe', name: 'Dorfcafé' }),
      el(3, 12, { amenity: 'cafe' }), // no name: left out
      el(4, 20, { amenity: 'restaurant', name: 'Too far' }, 0.05), // about 3.8 km beside the line
      el(5, 30, { amenity: 'restaurant', name: 'Alpenblick' }), // the same place twice
      { type: 'way', id: 6, center: { lat: at(40), lon: 8 }, tags: { tourism: 'alpine_hut', name: 'Hütte Fiktiv', ele: '1800' } },
    ],
  };
  const out = parseFood(json, line, 44);
  it('keeps what lies at the route, sorted by km, without twins, nameless ones and far ones', () => {
    expect(out.map((p) => p.name)).toEqual(['Dorfcafé', 'Alpenblick', 'Hütte Fiktiv']);
    expect(out[0].km).toBeGreaterThan(11);
    expect(out[0].km).toBeLessThan(13);
  });
  it('carries the hours, the phone and the height as they are', () => {
    expect(out[1]).toMatchObject({ open: 'Mo-Su 09:00-18:00', phone: '+41 71 000 00 00', kind: 'restaurant' });
    expect(out[2]).toMatchObject({ kind: 'hut', alt: 1800 });
  });
  it('survives a wrong answer', () => {
    expect(parseFood(null, line, 44)).toEqual([]);
    expect(parseFood({ elements: [{ type: 'node', id: 1 }] }, line, 44)).toEqual([]);
  });
});

describe('the SAC huts of the app', () => {
  const huts = [['Hütte Fiktiv', at(40), 8.001, 1800, 'GR'], ['Weit Weg', 46.2, 7.2, 2000, 'VS']];
  it('takes the huts near the line only', () => {
    const near = hutsNear(line, huts, 44);
    expect(near.map((h) => h.name)).toEqual(['Hütte Fiktiv']);
    expect(near[0]).toMatchObject({ sac: true, kind: 'hut', src: 'sac' });
    expect(near[0].off).toBeLessThan(HUT_M);
  });
  it('is the same hut as the one of OpenStreetMap: one entry with the sign SAC and the hours of OpenStreetMap', () => {
    const osm = parseFood({ elements: [{ type: 'node', id: 9, lat: at(40), lon: 8, tags: { tourism: 'alpine_hut', name: 'Hütte Fiktiv', opening_hours: 'Jun-Oct' } }] }, line, 44);
    const merged = mergeStops(osm, hutsNear(line, huts, 44));
    expect(merged).toHaveLength(1);
    expect(merged[0]).toMatchObject({ sac: true, open: 'Jun-Oct', src: 'osm' });
  });
  it('a SAC hut alone stays, other places stay too, all sorted by km', () => {
    const osm = parseFood({ elements: [el(1, 5, { amenity: 'cafe', name: 'Früh' })] }, line, 44);
    const merged = mergeStops(osm, hutsNear(line, huts, 44));
    expect(merged.map((s) => s.name)).toEqual(['Früh', 'Hütte Fiktiv']);
  });
});

describe('gaps', () => {
  it('counts the way from the start and to the end', () => {
    expect(gapsOf([{ km: 10 }, { km: 40 }], 44)).toEqual([{ fromKm: 10, toKm: 40, km: 30 }]);
    expect(gapsOf([], 44)).toEqual([{ fromKm: 0, toKm: 44, km: 44 }]);
  });
  it('lists nothing when stops are close, longest first when several', () => {
    expect(gapsOf([{ km: 10 }, { km: 20 }, { km: 30 }, { km: 40 }], 44)).toEqual([]);
    expect(gapsOf([{ km: 5 }, { km: 28 }], 44, 10).map((g) => g.km)).toEqual([23, 16, 5].filter((k) => k >= 10));
  });
});

describe('the profile', () => {
  it('counts climb and descent to a km', () => {
    expect(climbTo(tour, 22)).toMatchObject({ up: 600 });
    const all = climbTo(tour, 44);
    expect(all.up).toBe(600);
    expect(all.down).toBe(600);
  });
  it('cuts the line at a km', () => {
    const cut = lineTo(tour, 22);
    expect(cut.length).toBeGreaterThan(18);
    expect(cut.length).toBeLessThan(23);
    expect(cut[0]).toEqual(line[0]);
  });
});

describe('the variants', () => {
  const stops = [{ id: 'a', name: 'Dorfcafé', km: 12, off: 0, lat: at(12), lon: 8 }, { id: 'b', name: 'Alpenblick', km: 23, off: 100, lat: at(23), lon: 8 }];
  it('long is the tour as it is; short turns round at the farthest stop that makes it clearly shorter and ends at the start', () => {
    const v = variantsOf(tour, stops, null);
    expect(v.map((x) => x.key)).toEqual(['short', 'long']);
    const short = v[0];
    expect(short.stop.name).toBe('Dorfcafé'); // Alpenblick at km 23 would make 46 km there and back: more than the tour
    expect(short.km).toBe(24);
    expect(short.km).toBeLessThan(44 * 0.85);
    expect(short.line[0]).toEqual(short.line.at(-1));
    expect(short.up).toBeGreaterThan(300);
    expect(v[1]).toMatchObject({ km: 44, up: 600, stops: 2 });
  });
  it('the way beside the route counts in the short variant', () => {
    const v = variantsOf(tour, [{ id: 'a', name: 'Off', km: 12, off: 250, lat: at(12), lon: 8 }], null);
    expect(v[0].km).toBe(24.5);
  });
  it('a short tour, or a stop only in the second half, leaves only the long way', () => {
    expect(variantsOf({ ...tour, km: 8 }, stops, null).map((x) => x.key)).toEqual(['long']);
    expect(variantsOf(tour, [{ id: 'c', name: 'Early', km: 3, off: 0 }], null).map((x) => x.key)).toEqual(['long']);
    expect(variantsOf(tour, [{ id: 'd', name: 'Late', km: 30, off: 0 }], null).map((x) => x.key)).toEqual(['long']);
    expect(variantsOf(null, stops)).toEqual([]);
  });
  it('the time at your pace: a faster pace is less', () => {
    const slow = reachHours(tour, 22, null);
    const fast = reachHours(tour, 22, { kmh: 25, climbMh: 900 });
    expect(fast).toBeLessThan(slow);
  });
});

describe('asking and keeping', () => {
  const store = new Map();
  const db = { meta: { get: async (k) => (store.has(k) ? { key: k, value: store.get(k) } : undefined), put: async (r) => void store.set(r.key, r.value) } };
  const answer = { elements: [el(1, 30, { amenity: 'restaurant', name: 'Alpenblick' })] };
  const ok = async () => ({ ok: true, json: async () => answer });
  const down = async () => {
    throw new TypeError('Failed to fetch');
  };
  const NOW = Date.parse('2026-12-06T12:00:00Z');

  it('asks once, keeps the answer and does not ask again for 30 days', async () => {
    let calls = 0;
    const f = async (...a) => (calls++, ok(...a));
    const a = await loadFood(db, tour, { fetcher: f, now: NOW });
    expect(a.items.map((p) => p.name)).toEqual(['Alpenblick']);
    expect(store.has(cacheKey('t1'))).toBe(true);
    const b = await loadFood(db, tour, { fetcher: f, now: NOW + 29 * 864e5 });
    expect(b.items).toHaveLength(1);
    const callsAfterKept = calls;
    const pieces = piecesOf(line).length; // one question per piece of the tour
    expect(callsAfterKept).toBe(pieces);
    await loadFood(db, tour, { fetcher: f, now: NOW + 31 * 864e5 });
    expect(calls).toBe(2 * pieces);
  });
  it('on an error the kept answer comes back as stale, without one the error says why', async () => {
    const stale = await loadFood(db, tour, { fetcher: down, now: NOW + 90 * 864e5 });
    expect(stale.stale).toBe(true);
    expect(stale.items).toHaveLength(1);
    const none = await loadFood(db, { ...tour, id: 't2' }, { fetcher: down, now: NOW });
    expect(none.items).toBe(null);
    expect(none.error).toBe('net');
  });
  it('winter months', () => {
    expect([11, 12, 1, 4].every(winterMonth)).toBe(true);
    expect([5, 7, 10].some(winterMonth)).toBe(false);
  });
});

describe('shops and fountains (Noah 1b/2a 06.12.2026)', () => {
  it('asks for shops and drinking water too', () => {
    const q = buildFoodQuery(line);
    expect(q).toContain('"shop"~"^(bakery|supermarket');
    expect(q).toContain('"amenity"="drinking_water"');
    expect(q).toContain('"man_made"="water_tap"');
  });
  it('knows shops and fountains by the tags', () => {
    expect(kindOfTags({ shop: 'bakery' })).toBe('shop');
    expect(kindOfTags({ shop: 'clothes' })).toBe(null);
    expect(kindOfTags({ amenity: 'drinking_water' })).toBe('fountain');
    expect(kindOfTags({ amenity: 'fountain', drinking_water: 'yes' })).toBe('fountain');
    expect(kindOfTags({ amenity: 'fountain' })).toBe(null);
    expect(kindOfTags({ man_made: 'water_tap', drinking_water: 'no' })).toBe(null);
  });
  it('a fountain needs no name, a shop needs a name or a brand, a fountain far from the line is no stop', () => {
    const json = {
      elements: [
        el(1, 10, { shop: 'bakery', name: 'Bäckerei Fiktiv' }),
        el(2, 11, { shop: 'convenience', brand: 'Kiosk AG' }),
        el(3, 12, { shop: 'bakery' }), // no name, no brand
        el(4, 15, { amenity: 'drinking_water' }),
        el(5, 15, { amenity: 'drinking_water' }), // the same spot twice
        el(6, 20, { amenity: 'drinking_water' }, 0.01), // about 0.8 km beside the line
      ],
    };
    const out = parseFood(json, line, 44);
    expect(out.map((p) => `${p.kind}:${p.name}`)).toEqual(['shop:Bäckerei Fiktiv', 'shop:Kiosk AG', 'fountain:']);
  });
  it('many fountains never push the restaurants out', () => {
    const els = [el(1, 10, { amenity: 'restaurant', name: 'Gasthaus A' })];
    for (let i = 0; i < 150; i++) els.push({ type: 'node', id: 100 + i, lat: at(2 + i * 0.25), lon: 8, tags: { amenity: 'drinking_water' } });
    const out = parseFood({ elements: els }, line, 44);
    expect(out.filter((p) => p.kind === 'restaurant').length).toBe(1);
    expect(out.filter((p) => p.kind === 'fountain').length).toBeLessThanOrEqual(80);
  });
  it('a kept answer from before shops and fountains is shown, but asked again', async () => {
    const store = new Map([[cacheKey('old-v1'), { items: [{ id: 'x', kind: 'restaurant', name: 'Old', km: 3, off: 0 }], fetchedAt: new Date(Date.now()).toISOString() }]]);
    const db = { meta: { get: async (k) => (store.has(k) ? { key: k, value: store.get(k) } : undefined), put: async (r) => void store.set(r.key, r.value) } };
    let asked = 0;
    const f = async () => { asked++; return { ok: true, status: 200, json: async () => ({ elements: [] }) }; };
    const r = await loadFood(db, { ...tour, id: 'old-v1' }, { fetcher: f });
    expect(asked).toBe(piecesOf(line).length);
    expect(r.v).toBe(VERSION);
  });
});

describe('suggestPicks: the stops ticked beforehand', () => {
  const st = (id, km, kind = 'restaurant', extra = {}) => ({ id, km, kind, off: 0, ...extra });
  it('takes the places that cut the longest stretch, at most three, by km', () => {
    const stops = [st('a', 5), st('b', 20), st('c', 22), st('d', 35), st('e', 36), st('f', 58)];
    const ids = suggestPicks(stops, 60);
    expect(ids.length).toBeLessThanOrEqual(3);
    // the longest stretch without a stop gets shorter than 25 km, which one stop at 20 km and one at 35 km could not do alone
    const marks = [0, ...stops.filter((s) => ids.includes(s.id)).map((s) => s.km), 60];
    expect(Math.max(...marks.slice(1).map((k, i) => k - marks[i]))).toBeLessThan(25);
  });
  it('stops as soon as no stretch of 15 km is left, but takes one place at least', () => {
    expect(suggestPicks([st('a', 5), st('b', 10), st('c', 14)], 20)).toHaveLength(1);
    expect(suggestPicks([], 20)).toEqual([]);
  });
  it('leaves out a place that is closed when you get there, a fountain and a place beyond the turning point', () => {
    const stops = [st('closed', 20, 'restaurant', { state: 'closed' }), st('well', 25, 'fountain'), st('far', 70), st('ok', 30, 'cafe', { state: 'open' })];
    expect(suggestPicks(stops, 60)).toEqual(['ok']);
  });
  it('always takes the stop a short variant turns round at, then fills the longest stretches', () => {
    const stops = [st('bakery', 4, 'shop'), st('turn', 20, 'cafe')];
    expect(suggestPicks(stops, 20, 3, { must: 'turn' })).toEqual(['bakery', 'turn']);
    expect(suggestPicks([...stops, st('mid', 12)], 40, 3, { must: 'turn' })).toEqual(['bakery', 'mid', 'turn']); // a stretch of 20 km is left, so the third place comes too
  });
  it('prefers a place to sit down to a shop at the same distance', () => {
    expect(suggestPicks([st('shop', 20, 'shop'), st('inn', 20, 'restaurant')], 40, 1)).toEqual(['inn']);
  });
});

describe('eine Tour ueber mehrere Tage: Einkehr je Tag', () => {
  // the straight tour of 44 km with the night at km 20 (two days)
  const two = { ...tour, days: 2, cuts: [20] };
  it('die Tage: Etappen bis zu den Schnitten, eine Tagestour hat keine', () => {
    expect(dayRanges(two)).toEqual([{ day: 1, from: 0, to: 20 }, { day: 2, from: 20, to: 44 }]);
    expect(dayRanges(tour)).toEqual([]);
    expect(dayRanges({ ...tour, cuts: [0, 44, 60] })).toEqual([]);
  });
  it('ein Ort gehoert zu seinem Tag, am Schnitt noch zum Abend des ersten', () => {
    expect(dayOfKm(two, 5)).toBe(1);
    expect(dayOfKm(two, 20)).toBe(1);
    expect(dayOfKm(two, 20.1)).toBe(2);
    expect(dayOfKm(tour, 30)).toBe(1);
  });
  it('die Fahrzeit zaehlt ab dem Start des Tages', () => {
    const whole = reachHours(two, 30);
    const day = reachInDay(two, 30);
    expect(day).toBeLessThan(whole);
    expect(day).toBeCloseTo(reachHours(two, 30) - reachHours(two, 20), 5);
    expect(reachInDay(two, 5)).toBeCloseTo(reachHours(two, 5), 5);
    expect(reachInDay(tour, 30)).toBeCloseTo(reachHours(tour, 30), 5);
  });
  it('Luecken je Tag: die Strecke ueber die Nacht zaehlt nicht', () => {
    // one stop at km 10 and none on day 2: day 1 has 10 + 10 km, day 2 has 24 km without a stop; without a cut the stretch would be 34 km
    const stops = [{ km: 10 }];
    expect(gapsOf(stops, 44)[0].km).toBe(34);
    const g = gapsByDay(two, stops, 5);
    expect(g[0]).toEqual({ fromKm: 20, toKm: 44, km: 24, day: 2 });
    expect(g.map((x) => x.km)).toEqual([24, 10, 10]);
    expect(gapsOf([{ km: 25 }], 44, 5, 20).map((x) => x.km)).toEqual([19, 5]);
  });
});

describe('further places beside the tour', () => {
  // 0.009 degrees of longitude at 47 degrees is about 680 m; 0.012 is about 910 m
  const near = el(1, 10, { amenity: 'restaurant', name: 'An der Strecke' });
  const off7 = el(2, 20, { amenity: 'cafe', name: 'Dorfbeiz abseits' }, 0.01);
  const off9 = el(3, 30, { shop: 'bakery', name: 'Bäckerei abseits' }, 0.012);
  const tooFar = el(4, 35, { amenity: 'restaurant', name: 'Zu weit' }, 0.03);
  const tap = el(5, 25, { amenity: 'drinking_water' }, 0.01);
  const json = { elements: [near, off7, off9, tooFar, tap] };

  it('asks with the far radius and keeps up to FAR_M', () => {
    expect(buildFoodQuery(line, { around: FAR_M })).toContain(`around:${FAR_M}`);
    const usual = parseFood(json, line, 44).map((p) => p.name);
    expect(usual).toEqual(['An der Strecke']);
    const far = parseFood(json, line, 44, { reach: FAR_M }).map((p) => p.name);
    expect(far).toEqual(expect.arrayContaining(['An der Strecke', 'Dorfbeiz abseits', 'Bäckerei abseits']));
    expect(far).not.toContain('Zu weit');
  });
  it('shows only what is not on the way yet, no fountains and no huts', () => {
    const all = parseFood(json, line, 44, { reach: FAR_M });
    const known = parseFood(json, line, 44);
    const only = farOnly(all, known);
    expect(only.map((p) => p.name)).toEqual(['Dorfbeiz abseits', 'Bäckerei abseits']);
    expect(only.every((p) => p.off > ROUND_M)).toBe(true);
  });
  it('says the detour in whole minutes, at least five', () => {
    expect(detourMin(700)).toBe(7);
    expect(detourMin(1000)).toBe(10);
    expect(detourMin(100)).toBe(5);
  });
  it('asks on a tap, keeps the answer apart from the places of the way', async () => {
    const store = new Map();
    const db = { meta: { get: async (k) => (store.has(k) ? { key: k, value: store.get(k) } : undefined), put: async (r) => void store.set(r.key, r.value) } };
    let calls = 0;
    const f = async () => (calls++, { ok: true, json: async () => json });
    const NOW = Date.parse('2026-12-13T12:00:00Z');
    const a = await loadFar(db, tour, { fetcher: f, now: NOW });
    expect(a.items.length).toBe(3);
    expect(store.has(farKey('t1'))).toBe(true);
    expect(store.has(cacheKey('t1'))).toBe(false);
    await loadFar(db, tour, { fetcher: f, now: NOW + 864e5 });
    expect(calls).toBe(piecesOf(line).length); // one question per piece, and none the day after
    const down = async () => {
      throw new TypeError('Failed to fetch');
    };
    expect((await loadFar(db, tour, { fetcher: down, now: NOW + 60 * 864e5 })).stale).toBe(true);
    expect((await loadFar(db, { ...tour, id: 'x' }, { fetcher: down, now: NOW })).items).toBe(null);
  });
});

describe('the star on a place (Noah «Stern 1-5» 13.12.2026)', () => {
  const st = (id, km, kind = 'restaurant', extra = {}) => ({ id, km, kind, off: 0, ...extra });
  it('a starred place is ticked beforehand, also when it closes no long stretch; a closed or far one is not', () => {
    const stops = [st('a', 5), st('b', 20), st('c', 22), st('d', 35), st('e', 36, 'restaurant', { state: 'closed' }), st('f', 70)];
    const ids = suggestPicks(stops, 60, 3, { musts: ['c', 'e', 'f'] });
    expect(ids).toContain('c');
    expect(ids).not.toContain('e'); // closed when you get there
    expect(ids).not.toContain('f'); // beyond the reach
  });
  it('the short variant turns round at the farthest STARRED stop that fits, not at the farthest one', () => {
    const stops = [{ id: 'a', name: 'Dorfcafé', km: 8, off: 0, lat: at(8), lon: 8 }, { id: 'b', name: 'Alpenblick', km: 12, off: 0, lat: at(12), lon: 8 }];
    expect(variantsOf(tour, stops, null)[0].stop.name).toBe('Alpenblick');
    expect(variantsOf(tour, stops, null, { starIds: ['a'] })[0].stop.name).toBe('Dorfcafé');
    expect(variantsOf(tour, stops, null, { starIds: ['zzz'] })[0].stop.name).toBe('Alpenblick'); // a star that does not fit changes nothing
  });
  it('a place of the tour becomes a place of the star with the kind of the shared list; the closed stars are named', () => {
    expect(starPlace({ id: 'n1', name: 'Hütte', kind: 'hut', lat: 1, lon: 2, phone: '+41 1' })).toEqual({ id: 'n1', name: 'Hütte', kind: 'food', sub: 'alpine_hut', lat: 1, lon: 2, phone: '+41 1' });
    expect(starPlace({ id: 5, name: 'Quelle', kind: 'fountain', lat: 1, lon: 2 })).toMatchObject({ id: '5', kind: 'water' });
    const stops = [st('a', 9, 'cafe', { state: 'closed' }), st('b', 3, 'cafe', { state: 'closed' }), st('c', 4, 'cafe', { state: 'open' })];
    expect(closedStars(stops, (s) => s.id !== 'c').map((s) => s.id)).toEqual(['b', 'a']);
    expect(starredStops(stops, (s) => s.id === 'c').map((s) => s.id)).toEqual(['c']);
  });
});

describe('over the whole way (Noah 20.12.2026: «vor allem Orte am Anfang der Strecke»)', () => {
  const town = (n, km0 = 0.2) => Array.from({ length: n }, (_, i) => el(1000 + i, km0 + (i % 40) * 0.1, { amenity: 'restaurant', name: `Stadtbeiz ${i}` }, (i % 7) * 0.00005));
  it('a town at the start never pushes out the places further on', () => {
    const els = [...town(80), el(1, 22, { amenity: 'restaurant', name: 'Gasthaus Mitte' }), el(2, 41, { amenity: 'cafe', name: 'Café Ende' })];
    const out = parseFood({ elements: els }, line, 44);
    expect(out.map((p) => p.name)).toContain('Gasthaus Mitte');
    expect(out.map((p) => p.name)).toContain('Café Ende');
    expect(out.filter((p) => p.km < BUCKET_KM).length).toBe(PER_BUCKET.sit);
  });
  it('in a full stretch the hut, then the place with hours, then the nearest stays', () => {
    const ps = Array.from({ length: 10 }, (_, i) => ({ id: `n${i}`, kind: 'restaurant', name: `R${i}`, km: 1 + i * 0.1, off: 400 - i * 10, open: '' }));
    ps.push({ id: 'h', kind: 'hut', name: 'Hütte', km: 2, off: 450, open: '' }, { id: 'o', kind: 'restaurant', name: 'Mit Zeiten', km: 2.1, off: 480, open: 'Mo-Su 08:00-20:00' });
    const kept = spreadCap(ps).map((p) => p.id);
    expect(kept).toHaveLength(PER_BUCKET.sit);
    expect(kept).toContain('h');
    expect(kept).toContain('o');
    expect(kept).toContain('n9'); // the nearest to the line
    expect(kept).not.toContain('n0'); // the farthest
  });
  it('a long tour is asked in pieces that overlap, a short one in one', () => {
    expect(piecesOf(line.slice(0, 15))).toHaveLength(1); // about 15.5 km
    const ps = piecesOf(line);
    expect(ps.length).toBe(Math.ceil(44.4 / SECTION_KM));
    expect(ps[0][0]).toEqual(line[0]);
    expect(ps.at(-1).at(-1)).toEqual(line.at(-1));
    for (let i = 1; i < ps.length; i++) expect(ps[i][0][0]).toBeLessThanOrEqual(ps[i - 1].at(-1)[0]); // the seams lie over each other
    expect(piecesOf([])).toEqual([]);
  });
  it('a piece that fails leaves the others, every piece failing is an error', async () => {
    let n = 0;
    const some = async () => (++n === 2 ? { ok: false, status: 504 } : { ok: true, json: async () => ({ elements: [el(n, n * 12, { amenity: 'cafe', name: `Café ${n}` }), el(99, 30, { amenity: 'cafe', name: 'Überall' })] }) });
    const r = await askPieces(line, { fetcher: some, urls: ['u'] });
    expect(r.failed).toBe(1);
    expect(r.elements.filter((e) => e.id === 99)).toHaveLength(1); // the same place of two pieces once
    await expect(askPieces(line, { fetcher: async () => ({ ok: false, status: 504 }), urls: ['u'] })).rejects.toThrow();
  });
  it('a cut answer is kept and shown, but asked again next time', async () => {
    const store = new Map();
    const db = { meta: { get: async (k) => (store.has(k) ? { key: k, value: store.get(k) } : undefined), put: async (r) => void store.set(r.key, r.value) } };
    let n = 0;
    const once = async () => (++n === 1 ? { ok: false, status: 504 } : { ok: true, json: async () => ({ elements: [el(5, 30, { amenity: 'cafe', name: 'Café' })] }) });
    const a = await loadFood(db, { ...tour, id: 'cut' }, { fetcher: once, urls: ['u'] });
    expect(a.partial).toBe(1);
    expect(a.items.map((p) => p.name)).toEqual(['Café']);
    // the first piece failed: its km on the tour are kept, so the page does not call it «nothing open»
    expect(a.holes).toHaveLength(1);
    expect(a.holes[0][0]).toBe(0);
    expect(a.holes[0][1]).toBeGreaterThan(10);
    expect(a.holes[0][1]).toBeLessThan(tour.km);
    const before = n;
    const b = await loadFood(db, { ...tour, id: 'cut' }, { fetcher: once, urls: ['u'] });
    expect(n).toBeGreaterThan(before);
    expect(b.partial).toBeUndefined();
  });
  it('a stretch in a piece that failed is not known: no warning there (live test 20.12.2026)', async () => {
    let n = 0;
    const some = async () => (++n === 2 ? { ok: false, status: 504 } : { ok: true, json: async () => ({ elements: [] }) });
    const r = await askPieces(line, { fetcher: some, urls: ['u'] });
    expect(r.holes).toHaveLength(1);
    const [a, b] = r.holes[0];
    expect(a).toBeGreaterThan(10);
    expect(b).toBeGreaterThan(a);
    expect(r.lineKm).toBeGreaterThan(40);
    expect(holesOnTour([[10, 20]], 40, 44)).toEqual([[11, 22]]);
    expect(holesOnTour([[10, 20]], 0, 44)).toEqual([[10, 20]]);
    expect(inHoles({ fromKm: 0, toKm: 16 }, [[0, 15.3]])).toBe(true);
    expect(inHoles({ fromKm: 16, toKm: 30 }, [[0, 15.3]])).toBe(false);
    expect(inHoles({ fromKm: 16, toKm: 30 }, [])).toBe(false);
  });
  it('a server that ran out of time is no answer: the next one is asked', async () => {
    const urls = [];
    const f = async (u) => (urls.push(u), u === 'a' ? { ok: true, json: async () => ({ elements: [], remark: 'runtime error: Query timed out in "query" at line 5 after 26 seconds.' }) } : { ok: true, json: async () => ({ elements: [{ id: 1 }] }) });
    const j = await fetchOverpass('Q', { fetcher: f, urls: ['a', 'b'] });
    expect(urls).toEqual(['a', 'b']);
    expect(j.elements).toHaveLength(1);
    await expect(fetchOverpass('Q', { fetcher: async () => ({ ok: true, json: async () => ({ elements: [], remark: 'runtime error: Query timed out' }) }), urls: ['a'] })).rejects.toThrow();
  });
  it('the closed list takes one place from every part of the way, the best of each', () => {
    const st = (id, km, extra = {}) => ({ id, km, kind: 'restaurant', off: 100, state: 'unknown', ...extra });
    const list = [...Array.from({ length: 20 }, (_, i) => st(`a${i}`, 0.1 * i)), st('m', 20), st('m2', 21, { state: 'open' }), st('e', 40), st('f', 43, { kind: 'shop' })];
    const out = spreadPick(list, 6, 0, 44).map((s) => s.id);
    expect(out).toHaveLength(6);
    expect(out).toContain('m2'); // open beats unknown in its part
    expect(out).toContain('e');
    expect(out.filter((x) => x.startsWith('a')).length).toBeLessThanOrEqual(3);
    expect(spreadPick(list.slice(0, 4), 6, 0, 44)).toHaveLength(4);
    const star = spreadPick(list, 6, 0, 44, { isStar: (s) => s.id === 'a7' }).map((s) => s.id);
    expect(star).toContain('a7');
  });
});

describe('step 2 (Noah «1-5a» 20.12.2026): villages, coffee and lunch, the strip, the warning', () => {
  const st = (id, km, extra = {}) => ({ id, km, kind: 'restaurant', off: 50, state: 'unknown', ...extra });
  it('three or more places close together are one village, named after their address', () => {
    const list = [st('a', 1), st('b', 1.3, { town: 'Fiktivdorf' }), st('c', 1.9, { town: 'Fiktivdorf' }), st('d', 2.2, { town: 'Nachbarort' }), st('e', 9), st('f', 9.4)];
    const units = clustersOf(list);
    expect(units.map((u) => u.places.length)).toEqual([4, 1, 1]);
    expect(units[0].town).toBe('Fiktivdorf');
    expect(units[0]).toMatchObject({ from: 1, to: 2.2, km: 1 });
    expect(units[1].key).toBe('e');
  });
  it('a village never stretches over more than a few km', () => {
    const chain = Array.from({ length: 12 }, (_, i) => st(`p${i}`, i * 0.7));
    const units = clustersOf(chain);
    expect(units.every((u) => u.to - u.from <= 2.5)).toBe(true);
    expect(units.reduce((n, u) => n + u.places.length, 0)).toBe(12);
  });
  it('lunch between half past eleven and half past one at a place to sit, coffee after about two hours', () => {
    expect(fitOf(st('a', 10), LUNCH_FROM + 30, 3)).toBe('lunch');
    expect(fitOf(st('a', 10, { kind: 'shop' }), LUNCH_FROM + 30, 2)).toBe('coffee'); // a bakery is no lunch, but a coffee
    expect(fitOf(st('a', 10), 10 * 60, 2)).toBe('coffee');
    expect(fitOf(st('a', 10), 10 * 60, 1)).toBe(null);
    expect(fitOf(st('a', 10, { state: 'closed' }), LUNCH_FROM + 30, 2)).toBe(null);
    expect(fitOf(st('a', 10, { kind: 'fountain' }), LUNCH_FROM + 30, 2)).toBe(null);
  });
  it('the strip cuts the tour in parts of about 8 km, each with its places', () => {
    const parts = stripOf([st('a', 1), st('b', 20), st('c', 44)], 0, 44);
    expect(parts.length).toBe(Math.round(44 / 8));
    expect(parts.reduce((n, p) => n + p.places.length, 0)).toBe(3);
    expect(parts[0].a).toBe(0);
    expect(parts.at(-1).b).toBe(44);
    expect(parts.at(-1).places.map((s) => s.id)).toEqual(['c']);
    expect(stripOf([], 0, 10)).toHaveLength(4);
    expect(stripOf([], 0, 0)).toEqual([]);
  });
  it('the warning names the last open place before a long stretch, and the start', () => {
    const rows = gapRowsOf([st('a', 20, { name: 'Café Fiktiv' }), st('b', 50)], 0, 60);
    expect(rows.map((g) => [g.fromKm, g.toKm])).toEqual([[0, 20], [20, 50]]);
    expect(rows[0].last).toBe(null);
    expect(rows[1].last.name).toBe('Café Fiktiv');
    expect(gapRowsOf([st('a', 5), st('b', 14)], 0, 20)).toEqual([]);
  });
});
