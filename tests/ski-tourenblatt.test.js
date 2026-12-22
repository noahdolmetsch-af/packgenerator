// Bereich: Touren
// «Das Tourenblatt» (Noah 19.12.2026 «1-4a 5b, zudem Webcams»): the readers of the free sources and the loader, with answers shaped like the real ones.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  identifyUrl, xyOf, parseSchutz, parseWinter, parseStationLayer, parseStationMeta, parseStationNow, parseWebcams, nearest, osmQuery, parseOsm, aussicht,
  parseBulletin, parseSlfSector, SLF_SECTOR, coordsOf, mapUrl, isoOfOgd, sectorOf, geojsonUrl, stationNowUrl, LAYER,
} from '../src/lib/skivorschlaege/blatt/quellen.js';
import { loadBlatt, loadBulletin, findRegion, geoOf, keptBlatt, preload, BLATT_KEY, PARTS } from '../src/lib/skivorschlaege/blatt/lade.js';

// Hohmad (Melchtal) from Melchsee-Frutt, a public SAC route: the line as [lat, lon]
const LINE = [[46.7755, 8.2691], [46.7761, 8.2812], [46.7822, 8.2966], [46.7886, 8.3144]];
const ROUTE = { id: 1853, line: LINE, alt: 2442 };

describe('geometry and addresses', () => {
  it('turns a line into LV95 points and spreads at most max of them', () => {
    const xy = xyOf(LINE);
    expect(xy).toHaveLength(4);
    expect(xy[3][0]).toBeGreaterThan(2660000);
    expect(xyOf(Array.from({ length: 100 }, (_, i) => [46.7 + i * 0.001, 8.3]), 10)).toHaveLength(10);
  });
  it('builds the identify question with the polyline and the layers', () => {
    const u = new URL(identifyUrl(xyOf(LINE), [LAYER.jagd, LAYER.ruhe], 0));
    expect(u.hostname).toBe('api3.geo.admin.ch');
    expect(u.searchParams.get('layers')).toBe(`all:${LAYER.jagd},${LAYER.ruhe}`);
    expect(u.searchParams.get('geometryType')).toBe('esriGeometryPolyline');
    expect(JSON.parse(u.searchParams.get('geometry')).paths[0]).toHaveLength(4);
  });
  it('names the compass sector', () => {
    expect(sectorOf(0)).toBe('N');
    expect(sectorOf(121)).toBe('SE');
    expect(sectorOf(359)).toBe('N');
  });
  it('builds the data addresses', () => {
    expect(geojsonUrl('ch.meteoschweiz.messnetz-webcams')).toBe('https://data.geo.admin.ch/ch.meteoschweiz.messnetz-webcams/ch.meteoschweiz.messnetz-webcams_de.json');
    expect(stationNowUrl('PIL')).toBe('https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn/pil/ogd-smn_pil_t_now.csv');
  });
});

describe('wildlife protection and winter trails', () => {
  const answer = {
    results: [
      { layerBodId: LAYER.jagd, properties: { jb_name: 'Hutstock (Nr. 11.00)', schutzs_de: 'rechtsverbindlich', bestimmung: 'R170', best_de: 'Schneesportarten verboten ausserhalb markierter Pisten, Routen und Loipen', schutzzeit: '01.01.-31.12.', zusatzinformation: ' ' } },
      { layerBodId: LAYER.jagd, properties: { weg_id: 480, wegtyp_de: 'Erlaubter Weg / Route' } },
      { layerBodId: LAYER.ruhe, properties: { wrz_name: 'Sitenwald (Nr. 5.00)', best_de: 'Zutrittsverbot abseits der eingezeichneten Wege', schutzzeit: '21.12. - 31.03.', url_kanton: 'https://example.org/x', bestimmung: 'R70' } },
      { layerBodId: LAYER.ruhe, properties: { wrz_name: 'Sitenwald (Nr. 5.00)', bestimmung: 'R70' } },
    ],
  };
  it('reads the zones with their rule and period, counts permitted ways, drops doubles', () => {
    const s = parseSchutz(answer);
    expect(s.zones.map((z) => z.name)).toEqual(['Hutstock', 'Sitenwald']);
    expect(s.zones[0]).toMatchObject({ kind: 'jagd', period: '01.01.-31.12.', status: 'rechtsverbindlich' });
    expect(s.zones[0].rule).toMatch(/Schneesportarten verboten/);
    expect(s.zones[1].url).toBe('https://example.org/x');
    expect(s.ways).toBe(1);
  });
  it('says nothing is found for an empty answer', () => {
    expect(parseSchutz({ results: [] })).toEqual({ zones: [], ways: 0 });
    expect(parseSchutz(null)).toEqual({ zones: [], ways: 0 });
  });
  it('reads winter trails, snowshoe trails and snowshoe routes', () => {
    const w = parseWinter({
      results: [
        { layerBodId: LAYER.winter, properties: { namer: 'Tannalp-Winterwanderweg', nrr: '540', laenger: 9.2, hoeheaufr: '240', zeitstzir: '180', chmurl_de: 'https://schweizmobil.ch/de/winterwandern/route-540' } },
        { layerBodId: LAYER.schuhe, properties: { namer: 'Bonistock Trail', nrr: '791', laenger: 9.5, technikr_de: 'blau' } },
        { layerBodId: LAYER.schuhrouten, properties: { target_name: 'Rotsandnollen', name_de: 'Von Melchsee-Frutt', difficulty_de: 'WT3', ascent_altitude: '800', url_sac_de: 'https://www.sac-cas.ch/x' } },
      ],
    });
    expect(w.map((x) => x.kind)).toEqual(['winter', 'schuhe', 'schuhroute']);
    expect(w[0]).toMatchObject({ nr: '540', km: 9.2, hm: 240, min: 180 });
    expect(w[2]).toMatchObject({ grade: 'WT3', hm: 800, target: 'Rotsandnollen' });
  });
});

describe('snowshoe routes of the SAC', () => {
  it('are named by their peak and never by the text «no route info»', () => {
    const w = parseWinter({ results: [
      { layerBodId: LAYER.schuhrouten, properties: { target_name: 'Rotsandnollen', name_de: 'Von Melchsee-Frutt' } },
      { layerBodId: LAYER.schuhrouten, properties: { target_name: 'Hochstollen', name_de: 'Keine Routeninfo verfügbar' } },
    ] });
    expect(w.map((x) => x.name)).toEqual(['Rotsandnollen · Von Melchsee-Frutt', 'Hochstollen']);
  });
});

describe('stations and webcams', () => {
  const layer = {
    features: [
      { type: 'Feature', id: 'GAD', geometry: { type: 'Point', coordinates: [2672000, 1176000] }, properties: { station_name: 'Gadmen', value: 16, unit: 'cm', altitude: '1190.00', reference_ts: '2026-12-19T06:00:00Z' } },
      { type: 'Feature', id: 'MER', geometry: { type: 'Point', coordinates: [2660000, 1175000] }, properties: { station_name: 'Meiringen', value: 99999, unit: 'cm', altitude: '592.00', reference_ts: '-' } },
    ],
  };
  it('reads a station layer and turns «no value» into null', () => {
    const s = parseStationLayer(layer);
    expect(s[0]).toMatchObject({ id: 'GAD', name: 'Gadmen', m: 1190, value: 16, unit: 'cm', at: '2026-12-19T06:00:00Z' });
    expect(s[1].value).toBeNull();
    expect(s[1].at).toBeNull();
  });
  it('finds the nearest within a radius', () => {
    const near = nearest(parseStationLayer(layer), [2666869, 1182310], 1, 40);
    expect(near).toHaveLength(1);
    expect(near[0].id).toBe('GAD');
    expect(nearest(parseStationLayer(layer), [2666869, 1182310], 5, 1)).toHaveLength(0);
  });
  it('reads the meta file of the stations', () => {
    const csv = 'station_abbr;station_name;station_height_masl;station_coordinates_lv95_east;station_coordinates_lv95_north\r\nPIL;Pilatus;2105.0;2661000.0;1203000.0\r\nENG;Engelberg;1036.0;2675000.0;1186000.0\r\n';
    const m = parseStationMeta(csv);
    expect(m).toEqual([{ abbr: 'PIL', name: 'Pilatus', e: 2661000, n: 1203000, m: 2105 }, { abbr: 'ENG', name: 'Engelberg', e: 2675000, n: 1186000, m: 1036 }]);
    expect(parseStationMeta('nonsense')).toEqual([]);
  });
  it('reads the last row of a 10-minute file, wind from m/s to km/h', () => {
    const csv = 'station_abbr;reference_timestamp;tre200s0;fkl010z1;fkl010z0;dkl010z0;htoauts0\nPIL;19.12.2026 13:30;-0.4;;;;\nPIL;19.12.2026 13:40;-0.6;13.7;11.9;275;\nPIL;19.12.2026 13:50;;;;;\n';
    const n = parseStationNow(csv);
    expect(n).toMatchObject({ at: '2026-12-19T13:40:00Z', tempC: -0.6, windKmh: 43, gustKmh: 49, dir: 275, snowCm: null });
    expect(parseStationNow('')).toBeNull();
    expect(isoOfOgd('19.12.2026 13:40')).toBe('2026-12-19T13:40:00Z');
  });
  it('reads the webcams of MeteoSwiss as links to the station page, never as pictures', () => {
    const w = parseWebcams({
      features: [{ type: 'Feature', id: 'KSL', geometry: { type: 'Point', coordinates: [2655000, 1190000] }, properties: { station_name: 'Kaiserstuhl', altitude: '732.00 m (Höhe ü. Boden: 4.00 m)', description: '<a target=\\"_blank\\" href=\\"https://www.meteoschweiz.admin.ch/x.html#param=messnetz-webcams&amp;station=KSL\\">Info</a><img src=\\"https://backend.roundshot.com/cams/x/thumbnail\\">' } }],
    });
    expect(w[0]).toMatchObject({ id: 'KSL', name: 'Kaiserstuhl', m: 732 });
    expect(w[0].url).toBe('https://www.meteoschweiz.admin.ch/x.html#param=messnetz-webcams&station=KSL');
    expect(JSON.stringify(w)).not.toMatch(/roundshot/);
  });
});

describe('the map: huts, food, lifts, parking, webcams and the view', () => {
  const START = [46.7755, 8.2691];
  const TOP = [46.7886, 8.3144, 2442];
  const els = [
    { type: 'node', id: 1, lat: 46.7761, lon: 8.2700, tags: { aerialway: 'station', name: 'Melchsee-Frutt Dorf', phone: '+41 41 669 70 60', website: 'melchsee-frutt.ch' } },
    { type: 'node', id: 2, lat: 46.7770, lon: 8.2710, tags: { amenity: 'restaurant', name: 'Berggasthaus Tannalp', phone: '+41 41 669 12 41', website: 'https://tannalp.ch' } },
    { type: 'node', id: 3, lat: 46.7740, lon: 8.2680, tags: { amenity: 'parking', fee: 'yes', capacity: '80' } },
    { type: 'way', id: 4, center: { lat: 46.7790, lon: 8.2720 }, tags: { tourism: 'alpine_hut', name: 'Hütte X', ele: '2100', beds: '40' } },
    { type: 'node', id: 5, lat: 46.7886, lon: 8.3144, tags: { natural: 'peak', name: 'Hohmad', ele: '2442' } },
    { type: 'node', id: 6, lat: 46.7840, lon: 8.3600, tags: { natural: 'peak', name: 'Gross Wendenstock', ele: '3042' } },
    { type: 'node', id: 7, lat: 46.8000, lon: 8.3000, tags: { natural: 'peak', name: 'Tiefer Hügel', ele: '1600' } },
    { type: 'node', id: 8, lat: 46.7309, lon: 8.4280, tags: { man_made: 'surveillance', surveillance: 'webcam', 'contact:webcam': 'https://livecam.sustenpass.ch/SteinPTZ000M.jpg' } },
    { type: 'node', id: 9, lat: 46.7, lon: 8.3, tags: { amenity: 'restaurant' } },
  ];
  const osm = parseOsm({ elements: els }, START, TOP);
  it('sorts the places and keeps phone and website where the map has them', () => {
    expect(osm.lifts[0]).toMatchObject({ name: 'Melchsee-Frutt Dorf', phone: '+41 41 669 70 60', url: 'https://melchsee-frutt.ch' });
    expect(osm.food[0].name).toBe('Berggasthaus Tannalp');
    expect(osm.food).toHaveLength(1); // the one without a name is dropped
    expect(osm.parking[0]).toMatchObject({ fee: true, capacity: 80 });
    expect(osm.huts[0]).toMatchObject({ name: 'Hütte X', ele: 2100, beds: 40 });
    expect(osm.cams[0].webcam).toMatch(/sustenpass/);
    expect(osm.peaks).toHaveLength(3);
  });
  it('lists the peaks that stand above the summit by their height in the sky, not the summit itself', () => {
    const v = aussicht(osm.peaks, TOP);
    expect(v.map((p) => p.name)).toEqual(['Gross Wendenstock']);
    expect(v[0]).toMatchObject({ ele: 3042, sector: 'E' });
    expect(v[0].km).toBeGreaterThan(3);
  });
  it('builds one Overpass question around the start and the peak', () => {
    const q = osmQuery(START, TOP);
    expect(q).toMatch(/aerialway/);
    expect(q).toMatch(/contact:webcam/);
    expect(q).toMatch(/around:22000,46\.78860,8\.31440/);
  });
});

describe('avalanche bulletin of the SLF (quoted)', () => {
  const caaml = {
    bulletins: [
      {
        publicationTime: '2026-12-18T16:00:00Z',
        validTime: { startTime: '2026-12-18T16:00:00Z', endTime: '2026-12-19T16:00:00Z' },
        regions: [{ regionID: 'CH-4115', name: 'Melchtal' }, { regionID: 'CH-4116', name: 'Titlis' }],
        dangerRatings: [{ mainValue: 'considerable', elevation: { lowerBound: '2200' }, validTimePeriod: 'all_day' }, { mainValue: 'moderate', elevation: { upperBound: '2200' }, validTimePeriod: 'all_day' }],
        avalancheProblems: [{ problemType: 'wind_slab', elevation: { lowerBound: '2200' }, aspects: ['N', 'NE', 'NW'], comment: 'Frischer <b>Triebschnee</b><br />auf harter Unterlage.', validTimePeriod: 'all_day' }],
        avalancheActivity: { highlights: 'Heikle Triebschneesituation', comment: 'Lawinen &amp; Gleitschnee' },
        snowpackStructure: { comment: 'Schwache Schicht in der Altschneedecke.' },
        weatherForecast: { comment: 'Sonnig.' },
        tendency: [{ comment: 'Gefahr bleibt.' }],
      },
    ],
  };
  const b = parseBulletin(caaml);
  it('lists the regions by name, no guessing of the region', () => {
    expect(b.regions.map((r) => r.name)).toEqual(['Melchtal', 'Titlis']);
    expect(b.pick('CH-9999')).toBeNull();
  });
  it('quotes the bulletin of the chosen region: levels per height, problems with aspects, texts without markup', () => {
    const p = b.pick('CH-4115');
    expect(p.ratings).toEqual([
      { level: 3, word: 'considerable', from: 2200, to: null, period: 'all_day' },
      { level: 2, word: 'moderate', from: null, to: 2200, period: 'all_day' },
    ]);
    expect(p.problems[0]).toMatchObject({ type: 'wind_slab', from: 2200, aspects: ['N', 'NE', 'NW'] });
    expect(p.problems[0].comment).toBe('Frischer Triebschnee\nauf harter Unterlage.');
    expect(p.activity).toBe('Lawinen & Gleitschnee');
    expect(p.highlights).toBe('Heikle Triebschneesituation');
    expect(p.until).toBe('2026-12-19T16:00:00Z');
  });
  it('gives no regions for a shape it does not know', () => {
    expect(parseBulletin({ foo: 1 }).regions).toEqual([]);
    expect(parseBulletin(null).regions).toEqual([]);
  });
});

describe('emergency coordinates and the map link', () => {
  it('gives degrees and LV95', () => {
    const c = coordsOf([46.7886, 8.3144]);
    expect(c).toMatchObject({ lat: '46.78860', lon: '8.31440' });
    expect(c.e).toBeGreaterThan(2660000);
    expect(c.n).toBeGreaterThan(1180000);
  });
  it('links the map with the ski routes, the steepness and the protection zones', () => {
    const u = mapUrl([46.7886, 8.3144]);
    expect(u).toMatch(/^https:\/\/map\.geo\.admin\.ch\//);
    expect(u).toMatch(/hangneigung/);
    expect(u).toMatch(/wildruhezonen/);
  });
});

// ---------- the loader
const memDb = () => {
  const rows = new Map();
  return { rows, meta: { get: async (k) => rows.get(k), put: async (r) => rows.set(r.key, r) } };
};
const res = (body, kind = 'json') => ({ ok: true, status: 200, json: async () => body, text: async () => body, arrayBuffer: async () => new TextEncoder().encode(body).buffer });
const SCHUTZ = { results: [{ layerBodId: LAYER.jagd, properties: { jb_name: 'Hutstock (Nr. 11.00)', best_de: 'x', schutzzeit: '01.01.-31.12.' } }] };
const fetchAll = (calls = [], down = []) => async (url) => {
  calls.push(url);
  if (down.some((d) => url.includes(d))) throw new Error('down');
  if (url.includes('api3.geo.admin.ch') && url.includes('wrz-')) return res(SCHUTZ);
  if (url.includes('api3.geo.admin.ch')) return res({ results: [] });
  if (url.includes('ogd-smn_meta_stations')) return res('station_abbr;station_name;station_height_masl;station_coordinates_lv95_east;station_coordinates_lv95_north\r\nPIL;Pilatus;2105.0;2661000.0;1203000.0\r\n');
  if (url.includes('_t_now.csv')) return res('station_abbr;reference_timestamp;tre200s0;fkl010z0\nPIL;19.12.2026 13:40;-0.6;11.9\n');
  if (url.includes('messnetz-webcams')) return res({ features: [] });
  if (url.includes('messwerte-')) return res({ features: [] });
  if (url.includes('overpass')) return res({ elements: [] });
  if (url.includes('aws.slf.ch') && url.includes('/sector/')) return res({ sector_id: '4115', sector_name: 'Melchtal' });
  if (url.includes('aws.slf.ch')) return res({ bulletins: [{ regions: [{ regionID: 'CH-4115', name: 'Melchtal' }], dangerRatings: [{ mainValue: 'moderate' }] }] });
  throw new Error(`unexpected ${url}`);
};
describe('loadBlatt', () => {
  it('has the pieces of a route and none for a point', () => {
    expect(geoOf(ROUTE).top[2]).toBe(2442);
    expect(geoOf({ id: 1, line: [[46, 8]] })).toBeNull();
  });
  it('loads every part, keeps the sheet and serves it from the keep within three hours', async () => {
    const db = memDb();
    const calls = [];
    const a = await loadBlatt(db, ROUTE, { fetcher: fetchAll(calls), now: 1_000_000, region: 'CH-4115' });
    expect(PARTS.every((p) => a.parts[p].ok)).toBe(true);
    expect(a.parts.schutz.data.zones[0].name).toBe('Hutstock');
    expect(a.parts.stationen.data[0]).toMatchObject({ name: 'Pilatus', tempC: -0.6, windKmh: 43 });
    expect(a.parts.bulletin.data.region.name).toBe('Melchtal');
    expect(db.rows.has(BLATT_KEY)).toBe(true);
    const n = calls.length;
    const b = await loadBlatt(db, ROUTE, { fetcher: fetchAll(calls), now: 1_000_000 + 3_600_000 });
    expect(calls.length).toBe(n);
    expect(b.at).toBe(a.at);
    const c = await loadBlatt(db, ROUTE, { fetcher: fetchAll(calls), now: 1_000_000 + 4 * 3_600_000 });
    expect(calls.length).toBeGreaterThan(n);
    expect(c.at).toBeGreaterThan(a.at);
  });
  it('one source that is down does not take the others with it', async () => {
    const db = memDb();
    const s = await loadBlatt(db, ROUTE, { fetcher: fetchAll([], ['overpass', 'aws.slf.ch']), now: 5, sleep: async () => {} });
    expect(s.parts.osm.ok).toBe(false);
    expect(s.parts.bulletin.ok).toBe(false);
    expect(s.parts.schutz.ok).toBe(true);
    expect(s.parts.winter.ok).toBe(true);
  });
  it('shows the kept answer of a part that fails later, and says it is old', async () => {
    const db = memDb();
    await loadBlatt(db, ROUTE, { fetcher: fetchAll(), now: 1 });
    const s = await loadBlatt(db, ROUTE, { fetcher: fetchAll([], ['aws.slf.ch', 'overpass']), now: 1 + 5 * 3_600_000, sleep: async () => {} });
    expect(s.parts.bulletin.ok).toBe(true);
    expect(s.stale).toBe(true);
    expect((await keptBlatt(db, ROUTE.id)).parts.schutz.ok).toBe(true);
  });
  it('asks a spare Overpass server when the first one is busy', async () => {
    const db = memDb();
    const calls = [];
    const f = fetchAll(calls);
    const s = await loadBlatt(db, ROUTE, { fetcher: async (u, o) => (u.startsWith('https://overpass.osm.ch') ? Promise.reject(new Error('busy')) : f(u, o)), now: 7 });
    expect(s.parts.osm.ok).toBe(true);
    expect(calls.some((u) => u.includes('overpass.kumi.systems'))).toBe(true);
  });
  it('tries a second round after a pause when every server answered with a busy page', async () => {
    const db = memDb();
    const f = fetchAll();
    let overpassCalls = 0;
    const busy = { ok: true, status: 200, json: async () => { throw new SyntaxError('html'); } };
    const fetcher = async (u, o) => (u.includes('overpass') && ++overpassCalls <= 3 ? busy : f(u, o));
    const s = await loadBlatt(db, ROUTE, { fetcher, now: 8, sleep: async () => {} });
    expect(s.parts.osm.ok).toBe(true);
    expect(overpassCalls).toBe(4);
  });
  it('keeps nothing when nothing could be loaded, and keeps at most twelve routes', async () => {
    const db = memDb();
    await loadBlatt(db, ROUTE, { fetcher: async () => { throw new Error('offline'); }, now: 1 });
    expect(db.rows.has(BLATT_KEY)).toBe(false);
    for (let i = 1; i <= 15; i++) await loadBlatt(db, { ...ROUTE, id: i }, { fetcher: fetchAll(), now: 10 + i });
    expect(Object.keys(db.rows.get(BLATT_KEY).value).length).toBeLessThanOrEqual(12);
  });
  it('preloads at most three stale routes in the background', async () => {
    const db = memDb();
    const calls = [];
    const n = await preload(db, [1, 2, 3, 4, 5].map((id) => ({ ...ROUTE, id })), { fetcher: fetchAll(calls), now: 1 });
    expect(n).toBe(3);
    expect(Object.keys(db.rows.get(BLATT_KEY).value)).toHaveLength(3);
  });
});

describe('the four small cards are rows of the sheet', () => {
  const page = readFileSync(new URL('../src/lib/skivorschlaege/SkiVorschlaege.svelte', import.meta.url), 'utf8');
  const sheet = readFileSync(new URL('../src/lib/skivorschlaege/blatt/Tourenblatt.svelte', import.meta.url), 'utf8');
  it('has no card of its own for them any more', () => {
    for (const id of ['sv-why', 'sv-time', 'sv-mtn', 'sv-wx']) expect(page).not.toContain(`aria-labelledby="${id}"`);
  });
  it('keeps the hooks inside the rows and passes the content as snippets', () => {
    for (const k of ['wetter', 'zeit', 'berg', 'warum', 'koerper']) {
      expect(sheet).toContain(`data-tb-row="${k}"`);
      expect(page).toContain(`{#snippet ${k}()}`);
    }
    for (const h of ['data-sv-time', 'data-sv-mtn', 'data-sv-body', 'data-sv-pace']) expect(page).toContain(h);
  });
});

describe('the warning region from the route (automatic)', () => {
  it('asks the SLF with a point rounded to about 100 m and the day', () => {
    expect(SLF_SECTOR(46.956412, 7.420768, '2026-12-22')).toBe('https://aws.slf.ch/api/warningregion/sector/findByLocWGS84?lat=46.956&lon=7.421&date=2026-12-22');
  });
  it('turns the answer into the region id of the bulletin and knows nothing else', () => {
    expect(parseSlfSector({ sector_id: '1243', sector_name: 'Schreckhorn' })).toBe('CH-1243');
    expect(parseSlfSector({ sector_id: 'x' })).toBeNull();
    expect(parseSlfSector(null)).toBeNull();
  });
  it('finds the region of the top, and an unknown place gives no region', async () => {
    expect(await findRegion([46.6, 8.0, 2400], '2026-12-22', fetchAll())).toBe('CH-4115');
    await expect(findRegion([46.6, 8.0, 2400], '2026-12-22', async () => ({ ok: false, status: 404 }))).rejects.toThrow();
  });
  it('uses your own region first, else the found one (auto), else none', async () => {
    const f = fetchAll();
    const mine = await loadBulletin('CH-4115', 'de', f, async () => 'CH-9999');
    expect(mine.region.name).toBe('Melchtal');
    expect(mine.auto).toBe(false);
    const auto = await loadBulletin(null, 'de', f, () => findRegion([46.6, 8, 0], '2026-12-22', f));
    expect(auto.region.name).toBe('Melchtal');
    expect(auto.auto).toBe(true);
    expect(auto.data.ratings[0].word).toBe('moderate');
    const unknown = await loadBulletin(null, 'de', f, async () => 'CH-0000');
    expect(unknown.region).toBeNull();
    expect(unknown.auto).toBe(false);
    const failing = await loadBulletin(null, 'de', f, async () => { throw new Error('down'); });
    expect(failing.region).toBeNull();
  });
  it('loadBlatt finds the region by itself when none is chosen, and keeps a chosen one', async () => {
    const calls = [];
    const a = await loadBlatt(memDb(), ROUTE, { fetcher: fetchAll(calls), now: 1_000_000 });
    expect(a.parts.bulletin.data.auto).toBe(true);
    expect(a.parts.bulletin.data.region.name).toBe('Melchtal');
    expect(calls.some((u) => u.includes('/sector/'))).toBe(true);
    const calls2 = [];
    const b = await loadBlatt(memDb(), ROUTE, { fetcher: fetchAll(calls2), now: 1_000_000, region: 'CH-4115' });
    expect(b.parts.bulletin.data.auto).toBe(false);
    expect(calls2.some((u) => u.includes('/sector/'))).toBe(false);
  });
});
