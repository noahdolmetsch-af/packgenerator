// Bereich: Packen
// «Wo schlafen» der Tourvorschläge (Noah 06.12.2026): Orte, Fragen, Zuordnung zum Start, Ziel und den Etappenenden. Erfundene Daten.
import { describe, it, expect } from 'vitest';
import { anchorsOf, buildStayQuery, kindOfTags, parseStays, hutStays, mergeStays, staysAt, loadStays, cacheKey, bookUrl, AROUND_M, WIDE_M, routeOf, nightMs, groupOf, GROUPS } from '../src/lib/vorschlaege/unterkunft.js';
import { variantTour, variantsOf, einkehrNote } from '../src/lib/vorschlaege/einkehr.js';
import { tripFromTour, plannedOf } from '../src/lib/vorschlaege/planen.js';
import { joinStages } from '../src/lib/vorschlaege/tage.js';
import { applyContext, nightFields } from '../src/lib/context.js';

const N = 41;
const line = Array.from({ length: N }, (_, i) => [47 + i * 0.01, 8]); // about 44 km north
const ele = Array.from({ length: N }, (_, i) => 500 + (i <= 20 ? i * 30 : (40 - i) * 30));
const tour = { id: 't1', title: 'Fictional', km: 44, up: 600, down: 600, kind: 'oneway', line, ele, days: 1 };
const at = (km) => 47 + (km / 44) * 0.4;
const el = (id, km, tags, dlon = 0) => ({ type: 'node', id, lat: at(km), lon: 8 + dlon, tags });

describe('the places to sleep near', () => {
  it('a one-way day tour: start and end; a round trip: only the start', () => {
    expect(anchorsOf(tour).map((a) => a.key)).toEqual(['start', 'end']);
    expect(anchorsOf({ ...tour, kind: 'loop' }).map((a) => a.key)).toEqual(['start']);
  });
  it('a tour of several days adds the end of every stage but the last', () => {
    const a = anchorsOf({ ...tour, days: 3, cuts: [15, 30] });
    expect(a.map((x) => x.key)).toEqual(['start', 'stage-1', 'stage-2', 'end']);
    expect(a[1].lat).toBeCloseTo(at(15), 2);
    expect(a[2].lat).toBeCloseTo(at(30), 2);
  });
  it('places closer than 2 km are one place', () => {
    expect(anchorsOf({ ...tour, cuts: [1] }).map((a) => a.key)).toEqual(['start', 'end']);
  });
  it('no line, no anchors', () => {
    expect(anchorsOf({ km: 10, line: [] })).toEqual([]);
    expect(anchorsOf(null)).toEqual([]);
  });
});

describe('joinStages keeps where the stages end', () => {
  const stage = (et, km) => ({ id: `sm-9-${et}`, route: '9', et, title: `A → B${et}`, region: 'zh', km, up: 100, down: 100, lenM: km * 1000, max: 900, min: 400, dz: 3, line: [[47, 8 + et * 0.1], [47.1, 8 + et * 0.1]], ele: [500, 600], cls: 'pp' });
  it('cuts are the km at the end of each stage but the last', () => {
    expect(joinStages([stage(1, 20.5), stage(2, 30), stage(3, 10)]).cuts).toEqual([20.5, 50.5]);
    expect(joinStages([stage(1, 20), stage(2, 30)]).cuts).toEqual([20]);
  });
});

describe('the question and the answer', () => {
  it('asks for places to sleep with a name around every anchor', () => {
    const q = buildStayQuery(anchorsOf(tour));
    expect(q).toContain('[out:json]');
    expect(q).toContain('hotel|motel|guest_house|hostel|chalet|apartment|alpine_hut|wilderness_hut|camp_site|caravan_site');
    expect(q.match(/around:3000/g)).toHaveLength(2);
    expect(buildStayQuery([])).toBe('');
  });
  it('knows the kinds', () => {
    expect([kindOfTags({ tourism: 'hotel' }), kindOfTags({ tourism: 'camp_site' }), kindOfTags({ tourism: 'chalet' }), kindOfTags({ tourism: 'museum' })]).toEqual(['hotel', 'camp', 'holiday', null]);
  });
  const json = { elements: [
    el(1, 0, { tourism: 'hotel', name: 'Hotel Fiktiv', stars: '3', phone: '+41 71 000 00 01' }),
    el(2, 0, { tourism: 'hotel' }), // no name
    el(3, 0.5, { tourism: 'guest_house', name: 'Gasthaus Beispiel' }),
    el(4, 44, { tourism: 'camp_site', name: 'Camping Ende' }),
    el(5, 0, { tourism: 'hotel', name: 'Hotel Fiktiv' }), // the same name at the same place
    el(6, 44, { tourism: 'museum', name: 'Museum' }),
  ] };
  const stays = parseStays(json);
  it('keeps the named places of the known kinds, without twins', () => {
    expect(stays.map((s) => s.name).sort()).toEqual(['Camping Ende', 'Gasthaus Beispiel', 'Hotel Fiktiv']);
    expect(stays.find((s) => s.name === 'Hotel Fiktiv')).toMatchObject({ stars: 3, phone: '+41 71 000 00 01', kind: 'hotel' });
  });
  it('assigns them to the places by distance, nearest first', () => {
    const p = staysAt(anchorsOf(tour), stays);
    expect(p.map((x) => x.key)).toEqual(['start', 'end']);
    expect(p[0].stays.map((s) => s.name)).toEqual(['Hotel Fiktiv', 'Gasthaus Beispiel']);
    expect(p[0].stays[1].away).toBeLessThan(1);
    expect(p[1].stays.map((s) => s.name)).toEqual(['Camping Ende']);
  });
  it('shows five at first and every one on request', () => {
    const many = Array.from({ length: 9 }, (_, i) => ({ id: `n/${i}`, kind: 'hotel', name: `H${i}`, lat: 47 + i * 0.001, lon: 8 }));
    const [start] = staysAt(anchorsOf(tour), many);
    expect(start.stays).toHaveLength(5);
    expect(start.total).toBe(9);
    expect(staysAt(anchorsOf(tour), many, { all: true })[0].stays).toHaveLength(9);
  });
  it('a SAC hut and the same hut of OpenStreetMap are one entry with the sign SAC', () => {
    const osm = parseStays({ elements: [{ type: 'node', id: 9, lat: at(44), lon: 8, tags: { tourism: 'alpine_hut', name: 'Hütte Fiktiv', phone: '+41 81 000 00 00' } }] });
    const merged = mergeStays(osm, hutStays([['Hütte Fiktiv', at(44), 8.001, 1800, 'GR'], ['Hütte Zwei', at(30), 8.2, 2100, 'GR']]));
    expect(merged.map((m) => m.name)).toEqual(['Hütte Fiktiv', 'Hütte Zwei']);
    expect(merged[0]).toMatchObject({ sac: true, phone: '+41 81 000 00 00', src: 'osm' });
    expect(merged[1]).toMatchObject({ sac: true, src: 'sac' });
  });
  it('links that book: a hut at the SAC, a room by name', () => {
    expect(bookUrl({ kind: 'hut', name: 'X' })).toBe('https://www.hut-reservation.org/');
    expect(bookUrl({ kind: 'hotel', name: 'Hotel Ä & Co' })).toBe('https://www.booking.com/searchresults.html?ss=Hotel%20%C3%84%20%26%20Co');
    expect(AROUND_M).toBe(3000);
  });
});

describe('asking and keeping', () => {
  const store = new Map();
  const db = { meta: { get: async (k) => (store.has(k) ? { key: k, value: store.get(k) } : undefined), put: async (r) => void store.set(r.key, r.value) } };
  const NOW = Date.parse('2026-12-06T12:00:00Z');
  let calls = 0;
  const ok = async () => (calls++, { ok: true, json: async () => ({ elements: [el(1, 0, { tourism: 'hotel', name: 'Hotel Fiktiv' })] }) });
  const down = async () => {
    throw new TypeError('Failed to fetch');
  };
  it('asks once and keeps it for 30 days; a changed tour asks again', async () => {
    expect((await loadStays(db, tour, { fetcher: ok, now: NOW })).items).toHaveLength(1);
    expect(store.has(cacheKey('t1'))).toBe(true);
    await loadStays(db, tour, { fetcher: ok, now: NOW + 29 * 864e5 });
    expect(calls).toBe(1);
    await loadStays(db, tour, { fetcher: ok, now: NOW + 31 * 864e5 });
    expect(calls).toBe(2);
    await loadStays(db, { ...tour, cuts: [20], days: 2 }, { fetcher: ok, now: NOW + 31 * 864e5 });
    expect(calls).toBe(3);
  });
  it('on an error the kept answer comes back as stale; without one the error says why', async () => {
    const stale = await loadStays(db, { ...tour, cuts: [20], days: 2 }, { fetcher: down, now: NOW + 99 * 864e5 });
    expect(stale.stale).toBe(true);
    const none = await loadStays(db, { ...tour, id: 'other' }, { fetcher: down, now: NOW });
    expect(none).toMatchObject({ items: null, error: 'net' });
  });
});

describe('the short variant as a trip', () => {
  const stops = [{ id: 'a', name: 'Dorfcafé', km: 12, off: 0, lat: at(12), lon: 8 }];
  const v = variantsOf(tour, stops)[0];
  const vt = variantTour(tour, v);
  it('is a one-day round trip that keeps the id and says where it turns round', () => {
    expect(vt).toMatchObject({ id: 't1', variant: 'short', via: 'Dorfcafé', reachKm: 12, kind: 'loop', days: 1, km: 24 });
    expect(vt.title).toBe('Fictional · Dorfcafé');
    expect(vt.line[0]).toEqual(vt.line.at(-1));
    expect(variantTour(tour, { key: 'long' })).toBe(tour);
  });
  const bike = { id: 'b1', name: 'MTB', kind: 'mtb', setup: {} };
  it('tripFromTour: the note carries the extra lines; fromVariant tells the trips apart', () => {
    const trip = tripFromTour(vt, { name: '', start: '2026-12-12', days: 1, bike, extra: 'Einkehr: Dorfcafé' }, [], []);
    expect(trip.fromTour).toBe('t1');
    expect(trip.fromVariant).toBe('short');
    expect(trip.note).toContain('\nEinkehr: Dorfcafé');
    expect(trip.route.km).toBe(24);
    const full = tripFromTour(tour, { name: '', start: '2026-12-12', days: 1, bike }, [], []);
    expect(full.fromVariant).toBeUndefined();
    expect(plannedOf([trip], tour, '2026-12-06')).toBe(null); // the short one is not the whole tour
    expect(plannedOf([trip], vt, '2026-12-06')).toBe(trip);
    expect(plannedOf([full], tour, '2026-12-06')).toBe(full);
    expect(plannedOf([full], vt, '2026-12-06')).toBe(null);
  });
});

describe('the note of the trip', () => {
  const t = (k, v = {}) => k.replace(/\{(\w+)\}/g, (_, n) => v[n]);
  const num = (x) => String(x);
  it('lists the stops and names a long stretch without one', () => {
    const text = einkehrNote([{ name: 'A', km: 5 }, { name: 'B', km: 12 }], 44, { t, num });
    expect(text).toContain('Stops on the way: A (km 5), B (km 12).');
    expect(text).toContain('No stop for 32 km (km 12–44): take food and water with you.');
  });
  it('only to where the trip goes; without any stop on a long tour the word, on a short one nothing', () => {
    expect(einkehrNote([{ name: 'A', km: 5 }, { name: 'B', km: 40 }], 24, { t, num })).not.toContain('B (km');
    expect(einkehrNote([], 40, { t, num })).toBe('No stop known on this tour: take food and water with you.');
    expect(einkehrNote([], 10, { t, num })).toBe('');
  });
});

describe('Mehr, Art, Abstand zur Strecke und Nacht (Noah «1, 2 und 5»)', () => {
  it('ordnet die Arten vier Gruppen zu, Biwak kommt dazu', () => {
    expect(['hotel', 'guest_house', 'hostel', 'holiday', 'hut', 'camp', 'bivouac'].map(groupOf)).toEqual(['room', 'room', 'room', 'room', 'hut', 'camp', 'bivouac']);
    expect(GROUPS).toEqual(['room', 'hut', 'camp', 'bivouac']);
    expect(kindOfTags({ tourism: 'wilderness_hut' })).toBe('bivouac');
    expect(parseStays({ elements: [el(9, 20, { tourism: 'wilderness_hut', name: 'Biwak Fiktiv', ele: '2400', opening_hours: 'Jun-Sep' })] })[0]).toMatchObject({ kind: 'bivouac', alt: 2400, open: 'Jun-Sep' });
  });
  it('filtert nach Gruppe und zählt danach', () => {
    const list = parseStays({ elements: [el(1, 0, { tourism: 'hotel', name: 'H' }), el(2, 0.2, { tourism: 'camp_site', name: 'C1' }), el(3, 0.4, { tourism: 'caravan_site', name: 'C2' })] });
    const a = anchorsOf(tour);
    expect(staysAt(a, list, { all: true })[0].total).toBe(3);
    const camp = staysAt(a, list, { all: true, group: 'camp' })[0];
    expect(camp.total).toBe(2);
    expect(camp.stays.map((s) => s.name)).toEqual(['C1', 'C2']);
  });
  it('wide: zehn Kilometer statt drei, eigener Schlüssel im Speicher', async () => {
    const far = parseStays({ elements: [{ type: 'node', id: 7, lat: 47 + 0.07, lon: 8, tags: { tourism: 'camp_site', name: 'Camping Weit' } }] }); // etwa 7,7 km vom Start
    expect(staysAt(anchorsOf(tour), far)[0].total).toBe(0);
    expect(staysAt(anchorsOf(tour), far, { around: WIDE_M })[0].total).toBe(1);
    expect(cacheKey('t1', WIDE_M)).not.toBe(cacheKey('t1'));
    const rows = new Map();
    const db = { meta: { get: async (k) => rows.get(k), put: async (r) => rows.set(r.key, r) } };
    let q = '';
    const fetcher = async (u, init) => { q = String(init?.body ?? u); return { ok: true, json: async () => ({ elements: [] }) }; };
    await loadStays(db, tour, { fetcher, around: WIDE_M });
    expect(decodeURIComponent(q)).toContain(`around:${WIDE_M}`);
    expect(rows.has(cacheKey('t1', WIDE_M))).toBe(true);
    expect(rows.has(cacheKey('t1'))).toBe(false);
  });
  it('routeOf: neben der Route, Umweg und Höhenmeter nur mit bekannter Höhe', () => {
    const beside = routeOf(tour, { lat: at(10), lon: 8.003, alt: null }); // etwa 220 m
    expect(beside.off).toBeGreaterThan(150);
    expect(beside.off).toBeLessThan(300);
    expect(beside.detour).toBe(null);
    const far = routeOf(tour, { lat: at(10), lon: 8.02, alt: 900 }); // etwa 1,5 km
    expect(far.detour.km).toBeGreaterThan(2);
    expect(far.detour.up).toBeGreaterThan(0);
    expect(routeOf(tour, { lat: at(10), lon: 8.02, alt: null }).detour.up).toBe(null);
    expect(routeOf({ line: [] }, { lat: 1, lon: 1 }).off).toBe(null);
  });
  it('nightMs: Start am Starttag, Etappe n am Tag n, Ziel am letzten Tag, 20 Uhr Schweizer Zeit', () => {
    const start = Date.parse('2026-12-07T08:00:00Z'); // 09:00 in Zürich
    const hh = (ms) => new Date(ms).toLocaleString('sv-SE', { timeZone: 'Europe/Zurich' });
    const t3 = { ...tour, days: 3 };
    expect(hh(nightMs(start, 'start', t3))).toBe('2026-12-07 20:00:00');
    expect(hh(nightMs(start, 'stage-1', t3))).toBe('2026-12-07 20:00:00');
    expect(hh(nightMs(start, 'stage-2', t3))).toBe('2026-12-08 20:00:00');
    expect(hh(nightMs(start, 'end', t3))).toBe('2026-12-09 20:00:00');
  });
});

describe('die Nacht kommt mit in die Tour (Noah «5»): Camping bringt Zelt und Schlafsack', () => {
  const it_ = (id, f = {}) => ({ id, name: `test_data_gtp_ ${id}`, ownership: 'owned', role: null, sets: [], defaultBag: 'seat', domains: ['bikepacking'], ...f });
  const bike = { id: 'b1', name: 'MTB', kind: 'mtb', setup: {} };
  const gear = [it_('TOOL', { role: 'standard', defaultBag: 'frame' }), it_('SLEEPBAG', { sets: ['sleep', 'bivy'] }), it_('TENT', { sets: ['tent'] }), it_('SHOWER', { sets: ['lodging', 'hotel'] })];
  const ids = (t) => t.entries.map((e) => e.itemId);
  const plan = (night) => tripFromTour(tour, { name: '', start: '2026-12-12', days: 2, bike, night }, [], gear);
  it('Camping: Zelt und Schlafsack, einmal, als Kontext; keine Hotel-Dinge', () => {
    const tr = plan('tent');
    expect(tr.overnight).toBe('outdoor');
    expect(tr.tent).toBe(true);
    expect(ids(tr)).toEqual(expect.arrayContaining(['TENT', 'SLEEPBAG']));
    expect(ids(tr)).not.toContain('SHOWER');
    expect(new Set(ids(tr)).size).toBe(ids(tr).length);
    expect(tr.entries.filter((e) => e.itemId === 'TENT')[0].src).toBe('context');
  });
  it('Biwak ohne Zelt, Hotel ohne Zelt und Schlafsack', () => {
    expect(ids(plan('bivy'))).toContain('SLEEPBAG');
    expect(ids(plan('bivy'))).not.toContain('TENT');
    expect(ids(plan('hotel'))).toContain('SHOWER');
    expect(ids(plan('hotel'))).not.toContain('SLEEPBAG');
  });
  it('ohne Wahl bleibt die Tour wie bisher: keine Nacht, nichts von der Nacht', () => {
    const tr = plan(null);
    expect(tr.overnight).toBeUndefined();
    expect(ids(tr)).not.toContain('TENT');
  });
  it('Rückgängig: die Nacht in Packen auf Hotel stellen nimmt Zelt und Schlafsack wieder weg', () => {
    const tr = plan('tent');
    const back = { ...tr, ...nightFields('hotel') };
    const changed = applyContext(back, gear, tr);
    expect((changed.entries ?? back.entries).map((e) => e.itemId)).not.toContain('TENT');
    expect((changed.entries ?? back.entries).map((e) => e.itemId)).not.toContain('SLEEPBAG');
  });
});
