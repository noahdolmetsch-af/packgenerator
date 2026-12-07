/**
 * «Übernachten» of the tour suggestions (Noah 06.12.2026 «übernachtungsmöglichkeiten, start/ziel oder bei mehrtägigen touren»): where you can sleep
 * at the start, at the end and where the stages end on a tour of several days. Free and without a key: hotels, guest houses, hostels, holiday
 * flats, camp sites and mountain huts from OpenStreetMap (the free Overpass servers of pois.js) and the SAC huts of Neuland (in the app).
 * One question per tour, kept on this device for 30 days (db.meta `uebernachten.<tour id>`, not in backups, not synced). Names and phone numbers
 * come from the source and never go through t(). The app shows no prices and books nothing: only a link to the place that does.
 * Pure parts tested in tests/unterkunft.test.js.
 */
import { distKm } from '../route.js';
import { fetchOverpass, overpassUrls, projectKm } from '../route/pois.js';
import { zurichMs, localParts } from './oeffnung.js';
import { pointAtKm, lineKm } from '../spur/kmmarks.js';

export const CACHE_PREFIX = 'uebernachten.';
export const FRESH_DAYS = 30;
export const AROUND_M = 3000;
export const WIDE_M = 10000; // «Search up to 10 km» (Noah 06.12.2026 «mehr laden»)
export const STEP = 5; // «More» shows five further places
export const PER_PLACE = 5; // the nearest ones per place are shown first
export const MAX_ITEMS = 400;
export const SAME_PLACE_KM = 2; // two anchors closer than this are one place (a loop: start = end)

export const KINDS = ['hotel', 'guest_house', 'hostel', 'holiday', 'hut', 'camp', 'bivouac'];
const TOURISM_KIND = { hotel: 'hotel', motel: 'hotel', guest_house: 'guest_house', hostel: 'hostel', chalet: 'holiday', apartment: 'holiday', alpine_hut: 'hut', wilderness_hut: 'bivouac', camp_site: 'camp', caravan_site: 'camp' };
const TOURISM_RE = Object.keys(TOURISM_KIND).join('|');
const r5 = (v) => Math.round(v * 1e5) / 1e5;
const r1 = (v) => Math.round(v * 10) / 10;

/** The four groups of the chips (Noah 06.12.2026 «1, 2 und 5»): hotels and rooms, huts, camping, bivouacs. */
export const groupOf = (kind) => (kind === 'camp' ? 'camp' : kind === 'hut' ? 'hut' : kind === 'bivouac' ? 'bivouac' : 'room');
export const GROUPS = ['room', 'hut', 'camp', 'bivouac'];

/**
 * How far a place lies from the route itself (not from the anchor): { off: metres to the nearest point of the route, km: where on the route,
 * detour: null when it lies beside the route (up to 500 m), else { km: the way there and back, up: metres up to a place higher than the route (alt known) }.
 */
export function routeOf(tour, s) {
  const line = tour?.line ?? [];
  if (line.length < 2 || !Number.isFinite(s?.lat) || !Number.isFinite(s?.lon)) return { off: null, km: null, detour: null };
  const { km, off } = projectKm(line, s.lat, s.lon, tour.km);
  if (off <= 500) return { off, km, detour: null };
  const ele = Array.isArray(tour.ele) ? tour.ele : [];
  const here = ele.length > 1 && tour.km > 0 ? ele[Math.min(ele.length - 1, Math.max(0, Math.round((km / tour.km) * (ele.length - 1))))] : null;
  const up = Number.isFinite(s.alt) && Number.isFinite(here) && s.alt - here >= 20 ? Math.round((s.alt - here) / 10) * 10 : null;
  return { off, km, detour: { km: Math.round(((2 * off) / 1000) * 10) / 10, up } };
}

/** The evening of the night at a place (20:00 Swiss time): the start place on the start day, the end of stage n on day n, the end of the tour on its last day. */
export function nightMs(startAt, key, tour) {
  const d0 = localParts(startAt).date;
  const day = (n) => new Date(Date.parse(`${d0}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
  const n = key === 'start' ? 0 : key === 'end' ? Math.max(0, (Number(tour?.days) || 1) - 1) : Number(key.split('-')[1]) - 1;
  return zurichMs(day(Math.max(0, n)), 20, 0);
}

export const kindOfTags = (tags = {}) => TOURISM_KIND[tags.tourism] ?? null;

/**
 * The places to sleep near: [{ key, km, lat, lon }]: 'start' (km 0), 'end' (when the tour does not come back), 'stage-<n>' (where stage n ends, tours of
 * several days). Anchors closer than SAME_PLACE_KM to an earlier one are left out (a round trip ends where it began).
 */
export function anchorsOf(tour) {
  const line = tour?.line ?? [];
  if (line.length < 2 || !(tour.km > 0)) return [];
  const scale = lineKm(line) / tour.km; // the km of the line and the km of the data differ a little
  const at = (km) => {
    const p = pointAtKm(line, km * scale);
    return p ? { lat: r5(p[0]), lon: r5(p[1]) } : null;
  };
  const wanted = [{ key: 'start', km: 0 }, ...(tour.cuts ?? []).map((km, i) => ({ key: `stage-${i + 1}`, km })), ...(tour.kind === 'loop' ? [] : [{ key: 'end', km: tour.km }])];
  const out = [];
  for (const w of wanted) {
    const p = at(w.km);
    if (!p) continue;
    if (out.some((o) => distKm(o, p) < SAME_PLACE_KM)) continue;
    out.push({ ...w, ...p });
  }
  return out;
}

/** The Overpass query for the anchors, or '' without any. */
export function buildStayQuery(anchors = [], { around = AROUND_M, timeout = 25 } = {}) {
  if (!anchors.length) return '';
  const parts = anchors.map((a) => `  nwr(around:${around},${r5(a.lat)},${r5(a.lon)})["tourism"~"^(${TOURISM_RE})$"]["name"];`);
  return `[out:json][timeout:${timeout}];\n(\n${parts.join('\n')}\n);\nout center tags ${MAX_ITEMS};`;
}

/**
 * The answer → [{ id, kind, name, lat, lon, phone, web, alt, stars }] of the places that carry a name, deduped by element and by name within 100 m.
 * The assignment to a place and the distance come later (stopsAt), so the kept answer stays valid when the anchors change.
 */
export function parseStays(json) {
  const out = [];
  const seen = new Set();
  for (const el of Array.isArray(json?.elements) ? json.elements : []) {
    const tags = el?.tags ?? {};
    const kind = kindOfTags(tags);
    const name = String(tags.name ?? '').trim();
    const lat = Number(el?.lat ?? el?.center?.lat);
    const lon = Number(el?.lon ?? el?.center?.lon);
    if (!kind || !name || !Number.isFinite(lat) || !Number.isFinite(lon) || !['node', 'way', 'relation'].includes(el?.type)) continue;
    const id = `${el.type}/${el.id}`;
    if (seen.has(id)) continue;
    seen.add(id);
    const alt = Number(tags.ele);
    const stars = Number(tags.stars);
    const p = { id, src: 'osm', kind, name, lat: r5(lat), lon: r5(lon), phone: String(tags.phone ?? tags['contact:phone'] ?? '').trim(), web: String(tags.website ?? tags['contact:website'] ?? '').trim(), alt: Number.isFinite(alt) ? Math.round(alt) : null, open: String(tags.opening_hours ?? '').trim(), stars: Number.isFinite(stars) && stars > 0 ? Math.round(stars) : null };
    if (!out.some((q) => q.kind === kind && q.name === name && distKm(q, p) < 0.1)) out.push(p);
  }
  return out;
}

const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9äöüéèà]+/g, '');

/** The SAC huts of the list ([[name, lat, lon, height, canton]]) as places to sleep: the same shape as parseStays, with sac: true. */
export const hutStays = (huts = []) => huts.filter((h) => Number.isFinite(h[1]) && Number.isFinite(h[2])).map(([name, lat, lon, alt, canton]) => ({ id: `h-${slug(name)}`, src: 'sac', kind: 'hut', sac: true, name, lat, lon, phone: '', web: '', alt: Number.isFinite(alt) ? alt : null, open: '', stars: null, canton: canton ?? '' }));

/** An OSM hut within 600 m of a SAC hut (or with its name) is that hut: one entry with the sign SAC. */
export function mergeStays(osm = [], huts = []) {
  const rest = [...osm];
  const out = [];
  for (const h of huts) {
    const at = rest.findIndex((o) => o.kind === 'hut' && (slug(o.name) === slug(h.name) || distKm(o, h) < 0.6));
    if (at >= 0) {
      const o = rest.splice(at, 1)[0];
      out.push({ ...o, sac: true, canton: h.canton, alt: o.alt ?? h.alt });
    } else out.push(h);
  }
  return [...out, ...rest];
}

/**
 * The places to sleep by place: [{ key, km, lat, lon, stays: [{ …, away }] }] with the nearest PER_PLACE first (`all` = every one within the radius), away = km
 * from the anchor. A place may stand under two anchors when they lie near each other.
 */
export function staysAt(anchors = [], stays = [], { all = false, around = AROUND_M, group = null } = {}) {
  return anchors.map((a) => {
    const near = stays.map((s) => ({ ...s, away: r1(distKm(a, s)) })).filter((s) => s.away * 1000 <= around && (!group || groupOf(s.kind) === group)).sort((x, y) => x.away - y.away || x.id.localeCompare(y.id));
    return { ...a, total: near.length, stays: all ? near : near.slice(0, PER_PLACE) };
  });
}

// ---- asking and keeping
export const cacheKey = (tourId, around = AROUND_M) => `${CACHE_PREFIX}${tourId}${around === AROUND_M ? '' : `.${around}`}`;
const isFresh = (rec, now) => !!rec?.fetchedAt && now - Date.parse(rec.fetchedAt) < FRESH_DAYS * 864e5;
const sig = (anchors, around = AROUND_M) => `${around}|${anchors.map((a) => `${a.key}:${a.lat},${a.lon}`).join('|')}`;

/** The places to sleep around the anchors: { items, fetchedAt, stale?, error? }, kept for 30 days (asked again when the anchors changed or on force). */
export async function loadStays(db, tour, { fetcher, force = false, now = Date.now(), urls, around = AROUND_M } = {}) {
  const anchors = anchorsOf(tour);
  const key = cacheKey(tour.id, around);
  const rec = (await db.meta.get(key))?.value;
  const kept = rec && Array.isArray(rec.items) && rec.sig === sig(anchors, around) ? rec : null;
  if (kept && !force && isFresh(kept, now)) return kept;
  const query = buildStayQuery(anchors, { around });
  if (!query) return { items: [], fetchedAt: null };
  try {
    const json = await fetchOverpass(query, { ...(fetcher ? { fetcher } : {}), urls: urls ?? overpassUrls(anchors) });
    const next = { items: parseStays(json), fetchedAt: new Date(now).toISOString(), sig: sig(anchors, around) };
    await db.meta.put({ key, value: next });
    return next;
  } catch (err) {
    return kept ? { ...kept, stale: true, error: err?.why ?? 'failed' } : { items: null, fetchedAt: null, error: err?.why ?? 'failed' };
  }
}

/** Links that book: huts of the SAC at the SAC; everything else a search of a booking site by name (only the name goes there, only on a tap). */
export const bookUrl = (s) => (s.kind === 'hut' ? 'https://www.hut-reservation.org/' : `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(s.name)}`);
