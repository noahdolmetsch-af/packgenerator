/**
 * Loads the parts of «Das Tourenblatt» of a ski route (Noah 19.12.2026 «1-4a 5b»): every part on its own, so one source that is down never
 * takes the others with it. Asked when the route is opened; kept for three hours in the table `meta` (key `vs.blatt`, never exported), so the
 * page is there without internet after the first look. Nothing of your own is sent: only the route (a mountain line) goes to public map services,
 * the start of the route to the map of OpenStreetMap. Pure readers: quellen.js.
 */
import {
  LAYER, SNOW_NEW, SNOW_DEPTH, WEBCAMS, STATIONS_META, OVERPASS, OVERPASS_SPARE, SLF_BULLETIN, SLF_SECTOR,
  geojsonUrl, identifyUrl, xyOf, parseSchutz, parseWinter, parseStationLayer, parseStationMeta, parseStationNow, stationNowUrl, parseWebcams,
  nearest, osmQuery, parseOsm, aussicht, parseBulletin, parseSlfSector,
} from './quellen.js';

export const BLATT_KEY = 'vs.blatt';
export const BULLETIN_REGION_KEY = 'ski.slfRegion';
export const BLATT_FRESH_MS = 3 * 3600 * 1000;
export const BLATT_KEEP = 12;
export const PARTS = ['schutz', 'winter', 'stationen', 'osm', 'cams', 'bulletin'];

async function ask(url, fetcher, { kind = 'json', timeout = 20000, charset = 'utf-8' } = {}) {
  const ctl = typeof AbortController === 'undefined' ? null : new AbortController();
  const timer = ctl ? setTimeout(() => ctl.abort(), timeout) : null;
  try {
    const res = await fetcher(url, ctl ? { signal: ctl.signal } : undefined);
    if (!res?.ok) throw new Error(`source ${res?.status}`);
    if (kind === 'json') return await res.json();
    if (charset === 'utf-8') return await res.text();
    return new TextDecoder(charset).decode(await res.arrayBuffer());
  } finally {
    if (timer) clearTimeout(timer);
  }
}
const ok = (data) => ({ ok: true, data });
const fail = () => ({ ok: false });

/** The pieces of a route the sources need: { xy, start: [lat, lon], top: [lat, lon, m], topEN } or null. */
/** The day in Zurich (yyyy-mm-dd) of a time. */
const dayOf = (ms) => new Date(ms).toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });

export function geoOf(route) {
  const line = route?.line ?? [];
  if (line.length < 2) return null;
  const xy = xyOf(line);
  const last = line.at(-1);
  return { xy, start: line[0], top: [last[0], last[1], Number(route.alt) || 0], topEN: xy.at(-1) };
}

export async function loadSchutz(g, fetcher) {
  return parseSchutz(await ask(identifyUrl(g.xy, [LAYER.jagd, LAYER.ruhe], 0), fetcher));
}
export async function loadWinter(g, fetcher) {
  return parseWinter(await ask(identifyUrl(g.xy, [LAYER.winter, LAYER.schuhe, LAYER.schuhrouten], 60), fetcher));
}

/** The nearest snow and weather stations: [{ name, m, km, tempC, windKmh, gustKmh, snowCm, newCm, depthCm, at, source }], at most `k`. */
export async function loadStationen(g, fetcher, k = 4) {
  const [metaT, depthJ, newJ] = await Promise.allSettled([
    ask(STATIONS_META, fetcher, { kind: 'text', charset: 'latin1' }),
    ask(geojsonUrl(SNOW_DEPTH), fetcher),
    ask(geojsonUrl(SNOW_NEW), fetcher),
  ]);
  if (metaT.status !== 'fulfilled' && depthJ.status !== 'fulfilled' && newJ.status !== 'fulfilled') throw new Error('stations');
  const rows = new Map();
  const put = (id, name, e, n, m, patch) => rows.set(id, { ...(rows.get(id) ?? { id, name, e, n, m }), ...patch });
  if (metaT.status === 'fulfilled') {
    const near = nearest(parseStationMeta(metaT.value), g.topEN, k, 45);
    const nows = await Promise.allSettled(near.map((s) => ask(stationNowUrl(s.abbr), fetcher, { kind: 'text' })));
    near.forEach((s, i) => {
      const now = nows[i].status === 'fulfilled' ? parseStationNow(nows[i].value) : null;
      put(s.abbr, s.name, s.e, s.n, s.m, { km: s.km, ...(now ? { tempC: now.tempC, windKmh: now.windKmh, gustKmh: now.gustKmh, snowCm: now.snowCm, at: now.at } : {}) });
    });
  }
  const depth = depthJ.status === 'fulfilled' ? parseStationLayer(depthJ.value) : [];
  const fresh = newJ.status === 'fulfilled' ? parseStationLayer(newJ.value) : [];
  for (const s of nearest(depth, g.topEN, k, 45)) put(s.id, s.name, s.e, s.n, s.m, { km: s.km, depthCm: s.value, depthAt: s.at });
  for (const s of nearest(fresh, g.topEN, k, 45)) put(s.id, s.name, s.e, s.n, s.m, { km: s.km, newCm: s.value, newAt: s.at });
  // new snow and depth for the stations that came from the other lists too
  for (const [id, r] of rows) {
    const d = depth.find((x) => x.id === id);
    const f = fresh.find((x) => x.id === id);
    if (d && r.depthCm == null) r.depthCm = d.value;
    if (f && r.newCm == null) r.newCm = f.value;
  }
  return [...rows.values()]
    .map(({ e, n, ...r }) => r)
    .sort((a, b) => a.km - b.km)
    .slice(0, k);
}

/** The webcams of MeteoSwiss within 60 km of the peak: [{ name, m, km, url }], the three nearest. */
export async function loadCams(g, fetcher) {
  const cams = nearest(parseWebcams(await ask(geojsonUrl(WEBCAMS), fetcher)), g.topEN, 3, 60);
  return cams.map(({ e, n, ...c }) => c);
}

/** huts, food, lifts, parking, cams of the map and the view from the summit. */
export async function loadOsm(g, fetcher, sleep = (ms) => new Promise((r) => setTimeout(r, ms))) {
  const data = encodeURIComponent(osmQuery(g.start, g.top));
  let json = null;
  let last = null;
  // a busy server answers 200 with a web page or with a «runtime error» remark: the next server of the same service, and a second round after a short pause
  for (let round = 0; round < 2 && !json; round++) {
    if (round) await sleep(2500);
    for (const host of [OVERPASS, ...OVERPASS_SPARE]) {
      try {
        const j = await ask(`${host}?data=${data}`, fetcher, { timeout: 25000 });
        if (!Array.isArray(j?.elements) || (!j.elements.length && /error|timeout|rate/i.test(String(j?.remark ?? '')))) throw new Error('overpass busy');
        json = j;
        break;
      } catch (e) {
        last = e;
      }
    }
  }
  if (!json) throw last ?? new Error('overpass');
  const osm = parseOsm(json, g.start, g.top);
  const view = aussicht(osm.peaks, g.top);
  const { peaks, ...rest } = osm;
  return { ...rest, view, peakCount: peaks.length };
}

/** The warning region of the top of the route (the SLF knows the map of its regions): the region id of the bulletin or null. */
export async function findRegion(top, day, fetcher) {
  return parseSlfSector(await ask(SLF_SECTOR(top[0], top[1], day), fetcher, { timeout: 15000 }));
}

/**
 * The bulletin: { regions, region: { id, name } | null, auto, data: the bulletin of that region | null }. With no region of yours (regionId null) the
 * region of the top of the route is asked from the SLF (find: () => region id); auto says the region was found that way.
 */
export async function loadBulletin(regionId, lang, fetcher, find = null) {
  const b = parseBulletin(await ask(SLF_BULLETIN(lang), fetcher, { timeout: 25000 }));
  if (!b.regions.length) throw new Error('bulletin shape');
  let id = regionId;
  let auto = false;
  if (!id && find) {
    id = await find().catch(() => null);
    auto = !!id;
  }
  const region = b.regions.find((r) => r.id === id) ?? null;
  return { regions: b.regions, region, auto: auto && !!region, data: region ? b.pick(region.id) : null };
}

/**
 * The whole sheet: { at, parts: { schutz, winter, stationen, osm, cams, bulletin }, stale }. Each part { ok, data } or { ok: false }.
 * route: the route (id, line, alt). opts: fetcher, now, force, region (id of the bulletin region you chose), lang. A part that fails keeps the older answer
 * from the kept sheet when there is one (stale: true then says so).
 */
export async function loadBlatt(db, route, opts = {}) {
  const g = geoOf(route);
  if (!g) return { at: 0, parts: Object.fromEntries(PARTS.map((p) => [p, fail()])), stale: false, none: true };
  const fetcher = opts.fetcher ?? ((...a) => fetch(...a));
  const now = opts.now ?? Date.now();
  const kept = (await db.meta.get(BLATT_KEY))?.value ?? {};
  const old = kept?.[route.id] ?? null;
  const regionKey = opts.region ?? null;
  if (old && now - old.at < BLATT_FRESH_MS && !opts.force) return { ...old.rec, stale: false };
  const jobs = {
    schutz: () => loadSchutz(g, fetcher),
    winter: () => loadWinter(g, fetcher),
    stationen: () => loadStationen(g, fetcher),
    osm: () => loadOsm(g, fetcher, opts.sleep),
    cams: () => loadCams(g, fetcher),
    bulletin: () => loadBulletin(regionKey, opts.lang ?? 'de', fetcher, () => findRegion(g.top, dayOf(now), fetcher)),
  };
  const done = await Promise.allSettled(PARTS.map((p) => jobs[p]()));
  let stale = false;
  const parts = {};
  PARTS.forEach((p, i) => {
    if (done[i].status === 'fulfilled') parts[p] = ok(done[i].value);
    else if (old?.rec?.parts?.[p]?.ok) {
      parts[p] = old.rec.parts[p];
      stale = true;
    } else parts[p] = fail();
  });
  const rec = { at: now, parts };
  if (PARTS.some((p) => parts[p].ok)) {
    const keep = Object.fromEntries(Object.entries(kept).filter(([k, v]) => k !== String(route.id) && now - v.at < 7 * 24 * 3600 * 1000).slice(-(BLATT_KEEP - 1)));
    try {
      await db.meta.put({ key: BLATT_KEY, value: { ...keep, [route.id]: { at: now, rec } } });
    } catch {
      /* a full disk: the sheet is shown, just not kept */
    }
  }
  return { ...rec, stale };
}

/** The sheet kept for a route without asking the network: { at, parts } or null. */
export async function keptBlatt(db, id) {
  const hit = ((await db.meta.get(BLATT_KEY))?.value ?? {})[id];
  return hit ? { ...hit.rec, stale: true } : null;
}

/** The ski wish tours and planned tours get their sheet in the background, so it is there without a net (at most three, only stale ones). */
export async function preload(db, routes, opts = {}) {
  const kept = (await db.meta.get(BLATT_KEY))?.value ?? {};
  const now = opts.now ?? Date.now();
  const todo = routes.filter((r) => r && !(kept[r.id] && now - kept[r.id].at < BLATT_FRESH_MS)).slice(0, 3);
  for (const r of todo) await loadBlatt(db, r, opts).catch(() => {});
  return todo.length;
}
