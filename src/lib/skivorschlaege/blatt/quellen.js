/**
 * «Das Tourenblatt» of a ski route (Noah 19.12.2026 «1-4a 5b, zudem Webcams»): every free source for one route, read as facts and shown with its
 * source and age. The pure parts live here (addresses and readers of the answers, tested in tests/ski-tourenblatt.test.js); the loading is in lade.js.
 * Sources (all free, no key): swisstopo/BAFU/ASTRA via api3.geo.admin.ch, MeteoSwiss and SLF stations via data.geo.admin.ch, the avalanche bulletin of
 * the SLF, OpenStreetMap via overpass.osm.ch. The app rates nothing: no traffic light, no «safe». The bulletin is quoted, never summarised into a verdict.
 */
import { lv95 } from '../../vorschlaege/karte.js';

export const API3 = 'https://api3.geo.admin.ch/rest/services/all/MapServer/identify';
export const DATA = 'https://data.geo.admin.ch';
export const OVERPASS = 'https://overpass.osm.ch/api/interpreter';
/** Spare servers of the same free service, tried in this order when the first one is busy. */
export const OVERPASS_SPARE = ['https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];
export const SLF_BULLETIN = (lang = 'de') => `https://aws.slf.ch/api/bulletin/caaml/${['de', 'fr', 'it', 'en'].includes(lang) ? lang : 'de'}/json`;
/** The warning region of a point (SLF): about 100 m rounded, so only a mountain is asked, never a home. */
export const SLF_SECTOR = (lat, lon, day) => `https://aws.slf.ch/api/warningregion/sector/findByLocWGS84?lat=${Math.round(lat * 1000) / 1000}&lon=${Math.round(lon * 1000) / 1000}&date=${day}`;
/** The answer of the SLF for a point → the region id of the bulletin («CH-1243») or null. */
export function parseSlfSector(json) {
  const id = String(json?.sector_id ?? '');
  return /^\d{3,5}$/.test(id) ? `CH-${id}` : null;
}
export const LAYER = {
  jagd: 'ch.bafu.wrz-jagdbanngebiete_select',
  ruhe: 'ch.bafu.wrz-wildruhezonen_portal',
  winter: 'ch.astra.winterwanderwege',
  schuhe: 'ch.astra.schneeschuhwanderwege',
  schuhrouten: 'ch.swisstopo-karto.schneeschuhrouten',
};
export const SNOW_NEW = 'ch.meteoschweiz.messwerte-neuschnee-3d';
export const SNOW_DEPTH = 'ch.meteoschweiz.messwerte-gesamtschnee-1d';
export const WEBCAMS = 'ch.meteoschweiz.messnetz-webcams';
export const geojsonUrl = (layer, lang = 'de') => `${DATA}/${layer}/${layer}_${lang === 'fr' ? 'fr' : lang === 'it' ? 'it' : lang === 'en' ? 'en' : 'de'}.json`;
export const STATIONS_META = `${DATA}/ch.meteoschweiz.ogd-smn/ogd-smn_meta_stations.csv`;
export const stationNowUrl = (abbr) => `${DATA}/ch.meteoschweiz.ogd-smn/${String(abbr).toLowerCase()}/ogd-smn_${String(abbr).toLowerCase()}_t_now.csv`;

// ---------- geometry
const R_EARTH = 6371;
const rad = (d) => (d * Math.PI) / 180;
/** [lat, lon] line → [[e, n]] in LV95, rounded to metres, at most `max` points spread evenly. */
export function xyOf(line = [], max = 40) {
  const pts = line.filter((p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]));
  const pick = pts.length > max ? Array.from({ length: max }, (_, i) => pts[Math.round((i * (pts.length - 1)) / (max - 1))]) : pts;
  return pick.map((p) => lv95(p[0], p[1]).map(Math.round));
}
/** Distance in km between two [lat, lon]. */
export function distKm(a, b) {
  const dLat = rad(b[0] - a[0]);
  const dLon = rad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLon / 2) ** 2;
  return 2 * R_EARTH * Math.asin(Math.sqrt(h));
}
/** Bearing in degrees from north, clockwise, from a to b. */
export function bearing(a, b) {
  const y = Math.sin(rad(b[1] - a[1])) * Math.cos(rad(b[0]));
  const x = Math.cos(rad(a[0])) * Math.sin(rad(b[0])) - Math.sin(rad(a[0])) * Math.cos(rad(b[0])) * Math.cos(rad(b[1] - a[1]));
  return (((Math.atan2(y, x) * 180) / Math.PI) + 360) % 360;
}
export const SECTORS8 = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
export const sectorOf = (deg) => SECTORS8[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
/** Distance in m between two LV95 points. */
export const distM = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// ---------- wildlife protection, winter trails (swisstopo / BAFU / ASTRA)
/** The one question for a line: «which of these layers does the line touch (within tol metres)?» */
export function identifyUrl(xy, layers, tol = 0, lang = 'de') {
  const xs = xy.map((p) => p[0]);
  const ys = xy.map((p) => p[1]);
  const box = [Math.min(...xs) - 3000, Math.min(...ys) - 3000, Math.max(...xs) + 3000, Math.max(...ys) + 3000].join(',');
  const q = new URLSearchParams({
    geometryType: 'esriGeometryPolyline',
    geometry: JSON.stringify({ paths: [xy], spatialReference: { wkid: 2056 } }),
    geometryFormat: 'geojson',
    layers: `all:${layers.join(',')}`,
    tolerance: String(tol),
    mapExtent: box,
    imageDisplay: '600,400,96',
    sr: '2056',
    returnGeometry: 'false',
    lang,
  });
  return `${API3}?${q}`;
}
const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const nr = (s) => clean(s).replace(/\s*\(Nr\.?\s*[\d.A-Za-z]+\)\s*$/, '');

/**
 * Wildlife protection areas from an «identify» answer: [{ kind: 'jagd' | 'ruhe', name, rule, period, extra, status, url }] and
 * `ways`: how many marked permitted ways the line meets inside a protected game reserve (only counted, the ways themselves are on the map).
 */
export function parseSchutz(json) {
  const zones = [];
  let ways = 0;
  const seen = new Set();
  for (const r of json?.results ?? []) {
    const p = r?.properties ?? {};
    if (r.layerBodId === LAYER.jagd && p.weg_id != null) {
      ways += 1;
      continue;
    }
    const kind = r.layerBodId === LAYER.jagd ? 'jagd' : r.layerBodId === LAYER.ruhe ? 'ruhe' : null;
    const name = p.jb_name ?? p.wrz_name ?? p.label;
    if (!kind || !name) continue;
    const key = `${kind}|${name}|${p.bestimmung ?? ''}`;
    if (seen.has(key)) continue;
    seen.add(key);
    zones.push({
      kind,
      name: nr(name),
      rule: clean(p.best_de),
      period: clean(p.schutzzeit),
      extra: clean(p.zusatzinformation),
      status: clean(p.schutzs_de),
      url: /^https?:\/\//.test(p.url_kanton ?? '') ? p.url_kanton : null,
    });
  }
  return { zones, ways };
}

/** Winter trails, snowshoe trails and snowshoe routes near the line: [{ kind: 'winter' | 'schuhe' | 'schuhroute', name, nr, km, hm, min, url, grade }]. */
export function parseWinter(json) {
  const out = [];
  const seen = new Set();
  for (const r of json?.results ?? []) {
    const p = r?.properties ?? {};
    const kind = r.layerBodId === LAYER.winter ? 'winter' : r.layerBodId === LAYER.schuhe ? 'schuhe' : r.layerBodId === LAYER.schuhrouten ? 'schuhroute' : null;
    if (!kind) continue;
    const own = clean(p.namer ?? p.name_de ?? p.name ?? p.label);
    // a snowshoe route of the SAC is named by its peak; some carry the text «no route info» as the name
    const name = kind === 'schuhroute' ? [clean(p.target_name), /keine routeninfo|no route info/i.test(own) ? '' : own].filter(Boolean).join(' · ') : own;
    if (!name) continue;
    const key = `${kind}|${name}|${p.nrr ?? ''}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const url = [p.chmurl_de, p.url_sac_de].find((u) => /^https?:\/\//.test(u ?? '')) ?? null;
    out.push({
      kind,
      name,
      nr: p.nrr ? clean(p.nrr) : null,
      km: Number.isFinite(Number(p.laenger)) ? Number(p.laenger) : null,
      hm: Number.isFinite(Number(p.hoeheaufr)) ? Number(p.hoeheaufr) : Number.isFinite(Number(p.ascent_altitude)) ? Number(p.ascent_altitude) : null,
      min: Number.isFinite(Number(p.zeitstzir)) ? Number(p.zeitstzir) : null,
      grade: clean(p.technikr_de ?? p.difficulty_de) || null,
      target: clean(p.target_name) || null,
      url,
    });
  }
  return out;
}

// ---------- stations (MeteoSwiss, SLF manual stations)
const NO_VALUE = 99999;
/** A geojson layer of stations → [{ id, name, e, n, m, value, unit, at }] (LV95), «no value» (99999) becomes null. */
export function parseStationLayer(json) {
  return (json?.features ?? [])
    .filter((f) => f?.geometry?.type === 'Point' && Array.isArray(f.geometry.coordinates))
    .map((f) => {
      const p = f.properties ?? {};
      const raw = Number(p.value);
      const m = Number.parseFloat(String(p.altitude ?? '').replace(',', '.'));
      return {
        id: String(f.id ?? ''),
        name: clean(p.station_name),
        e: f.geometry.coordinates[0],
        n: f.geometry.coordinates[1],
        m: Number.isFinite(m) ? Math.round(m) : null,
        value: p.value == null || !Number.isFinite(raw) || raw >= NO_VALUE ? null : raw,
        unit: clean(p.unit) || null,
        at: /^\d{4}-\d\d-\d\d/.test(p.reference_ts ?? '') ? p.reference_ts : null,
      };
    });
}
/** The k nearest of a list that has e and n, with distance in km: [{ ...item, km }]. */
export function nearest(list = [], at, k = 3, maxKm = 40) {
  return list
    .filter((x) => Number.isFinite(x.e) && Number.isFinite(x.n))
    .map((x) => ({ ...x, km: Math.round((distM([x.e, x.n], at) / 1000) * 10) / 10 }))
    .filter((x) => x.km <= maxKm)
    .sort((a, b) => a.km - b.km)
    .slice(0, k);
}
/** The meta file of the MeteoSwiss stations (semicolons, one line per station) → [{ abbr, name, e, n, m }]. */
export function parseStationMeta(text) {
  const rows = String(text ?? '').split(/\r?\n/).filter(Boolean);
  if (rows.length < 2) return [];
  const head = rows[0].split(';');
  const col = (n) => head.indexOf(n);
  const ia = col('station_abbr');
  const iname = col('station_name');
  const ie = col('station_coordinates_lv95_east');
  const inn = col('station_coordinates_lv95_north');
  const im = col('station_height_masl');
  if ([ia, iname, ie, inn].some((i) => i < 0)) return [];
  return rows
    .slice(1)
    .map((r) => r.split(';'))
    .map((c) => ({ abbr: clean(c[ia]), name: clean(c[iname]), e: Number(c[ie]), n: Number(c[inn]), m: Number.isFinite(Number(c[im])) ? Math.round(Number(c[im])) : null }))
    .filter((s) => s.abbr && Number.isFinite(s.e) && Number.isFinite(s.n));
}
/** «19.12.2026 13:40» (UTC) → ISO string. */
export function isoOfOgd(s) {
  const m = /^(\d\d)\.(\d\d)\.(\d{4}) (\d\d):(\d\d)$/.exec(String(s ?? '').trim());
  return m ? `${m[3]}-${m[2]}-${m[1]}T${m[4]}:${m[5]}:00Z` : null;
}
/** The last row of a 10-minute file: { at, tempC, windKmh, gustKmh, dir, snowCm } (null where a value is missing). */
export function parseStationNow(text) {
  const rows = String(text ?? '').split(/\r?\n/).filter(Boolean);
  if (rows.length < 2) return null;
  const head = rows[0].split(';');
  const num = (name, c) => {
    const i = head.indexOf(name);
    const v = i < 0 ? NaN : Number(String(c[i] ?? '').replace(',', '.'));
    return c[i] === '' || !Number.isFinite(v) ? null : v;
  };
  for (let i = rows.length - 1; i >= 1; i--) {
    const c = rows[i].split(';');
    const temp = num('tre200s0', c);
    const wind = num('fkl010z0', c);
    if (temp == null && wind == null) continue;
    const gust = num('fkl010z1', c);
    return {
      at: isoOfOgd(c[head.indexOf('reference_timestamp')]),
      tempC: temp,
      windKmh: wind == null ? null : Math.round(wind * 3.6),
      gustKmh: gust == null ? null : Math.round(gust * 3.6),
      dir: num('dkl010z0', c),
      snowCm: num('htoauts0', c),
    };
  }
  return null;
}
/** Webcams of MeteoSwiss: [{ id, name, e, n, m, url }] (the page of the station; no picture is loaded from another server). */
export function parseWebcams(json) {
  return (json?.features ?? [])
    .filter((f) => f?.geometry?.type === 'Point')
    .map((f) => {
      const p = f.properties ?? {};
      const m = Number.parseFloat(String(p.altitude ?? '').replace(',', '.'));
      const href = /href=\\?"(https:\/\/www\.meteoschweiz\.admin\.ch[^"\\]+)/.exec(String(p.description ?? ''));
      return { id: String(f.id ?? ''), name: clean(p.station_name), e: f.geometry.coordinates[0], n: f.geometry.coordinates[1], m: Number.isFinite(m) ? Math.round(m) : null, url: href ? href[1].replace(/&amp;/g, '&') : null };
    })
    .filter((w) => w.name);
}

// ---------- OpenStreetMap: huts, food, lifts, parking, peaks, webcams
/** One question for everything around the start and the peak. start and top: [lat, lon]. */
export function osmQuery(start, top) {
  const a = `${start[0].toFixed(5)},${start[1].toFixed(5)}`;
  const b = `${top[0].toFixed(5)},${top[1].toFixed(5)}`;
  return `[out:json][timeout:30];(
node["aerialway"="station"](around:3500,${a});
nwr["tourism"~"^(alpine_hut|wilderness_hut|hotel|guest_house|hostel)$"](around:3500,${a});
nwr["tourism"~"^(alpine_hut|wilderness_hut)$"](around:3000,${b});
nwr["amenity"~"^(restaurant|cafe|bar|pub)$"]["name"](around:3500,${a});
nwr["amenity"="parking"](around:2500,${a});
node["natural"="peak"]["name"]["ele"](around:22000,${b});
nwr["contact:webcam"](around:16000,${b});
);out center tags 700;`;
}
const urlOf = (t) => {
  const u = clean(t.website ?? t['contact:website'] ?? t.url ?? '');
  return /^https?:\/\//.test(u) ? u : u && /^[\w.-]+\.[a-z]{2,}/i.test(u) ? `https://${u}` : null;
};
const phoneOf = (t) => clean(t.phone ?? t['contact:phone'] ?? '') || null;
const centerOf = (el) => (Number.isFinite(el.lat) ? [el.lat, el.lon] : el.center ? [el.center.lat, el.center.lon] : null);
/**
 * The answer → { lifts, huts, food, parking, peaks, cams }, each sorted by distance from `start` ([lat, lon]) in km (peaks from `top`).
 * A thing with no name is dropped except parking. Phone and website only where the map has them.
 */
export function parseOsm(json, start, top) {
  const out = { lifts: [], huts: [], food: [], parking: [], peaks: [], cams: [] };
  const seen = new Set();
  for (const el of json?.elements ?? []) {
    const t = el.tags ?? {};
    const c = centerOf(el);
    if (!c) continue;
    const name = clean(t.name);
    const base = { name, km: Math.round(distKm(start, c) * 10) / 10, phone: phoneOf(t), url: urlOf(t), lat: c[0], lon: c[1] };
    if (t['contact:webcam']) {
      const w = clean(t['contact:webcam']);
      if (/^https?:\/\//.test(w)) out.cams.push({ ...base, name: name || clean(t.operator) || null, webcam: w, km: Math.round(distKm(top, c) * 10) / 10 });
    }
    if (t.natural === 'peak') {
      const ele = Number.parseInt(t.ele, 10);
      if (name && Number.isFinite(ele)) out.peaks.push({ name, ele, lat: c[0], lon: c[1], km: Math.round(distKm(top, c) * 10) / 10 });
      continue;
    }
    const key = `${el.type}${el.id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    if (t.aerialway === 'station' && name) out.lifts.push({ ...base, kind: clean(t.aerialway) });
    else if (t.tourism === 'alpine_hut' || t.tourism === 'wilderness_hut') out.huts.push({ ...base, name: name || null, wild: t.tourism === 'wilderness_hut', ele: Number.parseInt(t.ele, 10) || null, beds: Number.parseInt(t.beds, 10) || null });
    else if (['hotel', 'guest_house', 'hostel'].includes(t.tourism) && name) out.huts.push({ ...base, stay: true });
    else if (['restaurant', 'cafe', 'bar', 'pub'].includes(t.amenity) && name) out.food.push({ ...base, what: t.amenity });
    else if (t.amenity === 'parking') out.parking.push({ ...base, fee: t.fee === 'yes' ? true : t.fee === 'no' ? false : null, capacity: Number.parseInt(t.capacity, 10) || null });
  }
  const byKm = (a, b) => a.km - b.km;
  for (const k of ['lifts', 'huts', 'food', 'parking', 'cams']) out[k].sort(byKm);
  out.food = out.food.slice(0, 8);
  out.parking = out.parking.slice(0, 5);
  out.lifts = out.lifts.filter((x, i, a) => a.findIndex((y) => y.name === x.name) === i).slice(0, 8); // one stop with several platforms is one line
  out.huts = out.huts.slice(0, 8);
  return out;
}

/**
 * The view from the summit: the peaks that rise above it, ranked by how high they stand in the sky (angle above the horizon, with the curve of the
 * earth taken off). The list says «in the sky», it does not check whether a ridge hides the peak: that is said in the text. top: [lat, lon, altitude].
 */
export function aussicht(peaks = [], top, max = 8) {
  const [lat, lon, alt] = top;
  return peaks
    .map((p) => {
      const d = distKm([lat, lon], [p.lat, p.lon]);
      if (d < 0.4) return null;
      const drop = (d * d) / (2 * R_EARTH) * 1000 * 0.87; // m, with refraction
      const up = p.ele - alt - drop;
      return { name: p.name, ele: p.ele, km: Math.round(d * 10) / 10, dir: Math.round(bearing([lat, lon], [p.lat, p.lon])), angle: (Math.atan2(up, d * 1000) * 180) / Math.PI };
    })
    .filter((p) => p && p.angle > 0.3)
    .sort((a, b) => b.angle - a.angle)
    .slice(0, max)
    .map(({ angle, ...p }) => ({ ...p, sector: sectorOf(p.dir) }));
}

// ---------- avalanche bulletin of the SLF (CAAML, quoted)
const LEVELS = { low: 1, moderate: 2, considerable: 3, high: 4, very_high: 5 };
export const PROBLEMS = {
  new_snow: 'New snow',
  wind_slab: 'Wind slab',
  persistent_weak_layers: 'Persistent weak layers',
  wet_snow: 'Wet snow',
  gliding_snow: 'Gliding snow',
  cornices: 'Cornices',
  no_distinct_avalanche_problem: 'No distinct avalanche problem',
  favourable_situation: 'Favourable situation',
};
const plain = (s) =>
  String(s ?? '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim();
const bound = (e) => {
  const lo = Number.parseInt(e?.lowerBound, 10);
  const hi = Number.parseInt(e?.upperBound, 10);
  return { from: Number.isFinite(lo) ? lo : null, to: Number.isFinite(hi) ? hi : null };
};
/**
 * The bulletin answer (CAAML 6 as JSON) → { regions: [{ id, name }], pick(id) → { time, until, ratings, problems, highlights, activity, snowpack, weather, tendency } | null }.
 * The warning regions have no map shape in the answer: the person chooses the region once (settings), the choice is not guessed.
 * Everything is the text of the SLF as it stands; a shape that is not understood gives `regions: []`.
 */
export function parseBulletin(json) {
  const list = Array.isArray(json?.bulletins) ? json.bulletins : Array.isArray(json) ? json : [];
  const regions = new Map();
  for (const b of list) for (const r of b?.regions ?? []) if (r?.regionID && r?.name) regions.set(String(r.regionID), clean(r.name));
  const mapB = (b) => ({
    time: b.publicationTime ?? null,
    until: b.validTime?.endTime ?? null,
    ratings: (b.dangerRatings ?? [])
      .map((d) => ({ level: LEVELS[d.mainValue] ?? null, word: String(d.mainValue ?? '').replace(/_/g, ' '), ...bound(d.elevation), period: d.validTimePeriod ?? null }))
      .filter((d) => d.level),
    problems: (b.avalancheProblems ?? []).map((p) => ({ type: p.problemType ?? null, ...bound(p.elevation), aspects: Array.isArray(p.aspects) ? p.aspects : [], comment: plain(p.comment), period: p.validTimePeriod ?? null })),
    highlights: plain(b.avalancheActivity?.highlights ?? b.highlights),
    activity: plain(b.avalancheActivity?.comment),
    snowpack: plain(b.snowpackStructure?.comment),
    weather: plain(b.weatherForecast?.comment),
    tendency: plain((b.tendency ?? []).map((x) => x?.comment).filter(Boolean).join('\n')),
  });
  return {
    regions: [...regions].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name, 'de')),
    pick: (id) => {
      const hit = list.filter((b) => (b?.regions ?? []).some((r) => String(r?.regionID) === String(id)));
      return hit.length ? mapB(hit[0]) : null;
    },
  };
}

// ---------- emergency
/** Coordinates the rescue asks for: WGS84 in degrees (5 decimals) and LV95 in metres, for a [lat, lon]. */
export function coordsOf(p) {
  if (!Array.isArray(p)) return null;
  const [e, n] = lv95(p[0], p[1]).map(Math.round);
  return { lat: p[0].toFixed(5), lon: p[1].toFixed(5), e, n };
}

/** The swisstopo map with the layers that matter for this route (a link, opened by the person). */
export function mapUrl(top) {
  const [e, n] = lv95(top[0], top[1]).map(Math.round);
  const layers = ['ch.swisstopo-karto.skitouren', 'ch.swisstopo-karto.hangneigung', LAYER.ruhe, LAYER.jagd].join(';');
  return `https://map.geo.admin.ch/#/map?lang=de&center=${e},${n}&z=9&bgLayer=ch.swisstopo.pixelkarte-farbe&layers=${layers}`;
}
