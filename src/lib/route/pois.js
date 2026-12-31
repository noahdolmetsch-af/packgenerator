/**
 * «Brunnen und Velo-Werkstätten an der Strecke» (Noah 19.10.2026, built without mockups): along a
 * trip's route the drinking water fountains, bike shops and public pumps / repair stands from
 * OpenStreetMap, through the free Overpass API (no key, no cost).
 *
 * - Nothing loads by itself: the card asks only after a tap (RoutePois.svelte).
 * - The query asks for everything within AROUND_M of the route line (the line thinned to MAX_PTS).
 * - The answer stays on this device (db.meta `pois.<tripId>`: app memory, not in backups, not synced),
 *   with a hash of the line: it works offline afterwards and is asked again only on «Neu laden» or when
 *   the route changed.
 * - Names come from OpenStreetMap as they are; they never go through t().
 */
import { distKm } from '../route.js';

import { queued } from './oneatatime.js';
import { pauseOf, pauseServer, pausedUntil, SHORT_MS } from './serverpause.js';
import { waysOf, nearestWay, surfaceClass } from '../vorschlaege/osmtour.js';

// Live Navigation PR 2 (Noah 26.10.2026 «OSM ausgelastet, Backup-Server»): three free servers in turn, and the
// Swiss one first when the search lies in Switzerland (it only knows Swiss data, so only there)
export const OVERPASS_URLS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];
export const OVERPASS_CH = 'https://overpass.osm.ch/api/interpreter';
/** Switzerland as a box (lat, lon), a little generous at the borders it is not used for. */
export const CH_BOX = { s: 45.82, n: 47.81, w: 5.96, e: 10.49 };
const inCh = (p) => !!p && Number.isFinite(p.lat) && Number.isFinite(p.lon) && p.lat >= CH_BOX.s && p.lat <= CH_BOX.n && p.lon >= CH_BOX.w && p.lon <= CH_BOX.e;
/** The servers to ask for a search whose points are pts ([{ lat, lon }]): the Swiss one first when all lie in Switzerland. */
export const overpassUrls = (pts = []) => (pts.length && pts.every(inCh) ? [OVERPASS_CH, ...OVERPASS_URLS] : OVERPASS_URLS);

/**
 * Why the servers did not answer → 'busy' (a server said it is full or too slow: 429, 503, 504, a timeout),
 * 'net' (none could be reached: no internet, or blocked) or 'failed' (another error, e.g. a wrong answer).
 */
export function whyFailed(errors = []) {
  const msgs = errors.map((e) => `${e?.name ?? ''} ${e?.message ?? e ?? ''}`);
  if (msgs.some((m) => /\b(429|503|504)\b|abort|timeout/i.test(m))) return 'busy';
  if (msgs.length && msgs.every((m) => /TypeError|Failed to fetch|NetworkError|Load failed|ENOTFOUND|ECONN/i.test(m))) return 'net';
  return 'failed';
}
export const AROUND_M = 250;
export const MAX_PTS = 150;
export const MAX_POIS = 300;
export const TIMEOUT_MS = 25000;
export const KINDS = ['water', 'shop', 'repair'];
// «Versorgung an der Strecke» (Noah «1d 2d» 29.12.2026): the same search also finds shops to eat from (supermarket, bakery,
// kiosk, village shop), petrol stations and places to sit down (restaurant, café). kind: store | fuel | food; sub: the OSM value.
export const SUPPLY_KINDS = ['store', 'fuel', 'food'];
/** Version of a stored answer that has the supplies; an older one (the fountains only) is asked once more. */
export const SUPPLY_V = 1;
/** At most this many of a supply kind per SUPPLY_BUCKET_KM of the route (a town has dozens; the list stays readable). */
export const SUPPLY_BUCKET_KM = 5;
export const SUPPLY_CAP = { store: 3, fuel: 2, food: 3 };
/** The most places kept for a tour with supplies (the fountains alone keep MAX_POIS). */
export const MAX_ALL = 1200;
export const cacheKey = (tripId) => `pois.${tripId}`;

/** The tags asked for: [key, value, kind]. The first matching one gives the kind. */
export const TAGS = [
  ['amenity', 'drinking_water', 'water'],
  ['shop', 'bicycle', 'shop'],
  ['amenity', 'bicycle_repair_station', 'repair'],
  ['service:bicycle:pump', 'yes', 'repair'],
  ['amenity', 'compressed_air', 'repair'],
];

/** The supply tags asked for: [key, regular expression, kind]. A petrol station that also sells things stays a petrol station. */
export const SUPPLY_TAGS = [
  ['amenity', '^fuel$', 'fuel'],
  ['shop', '^(supermarket|convenience|bakery|kiosk|general|deli|farm)$', 'store'],
  ['amenity', '^(restaurant|cafe|fast_food)$', 'food'],
];

/** Every n-th point, the first and the last kept: at most `max` points. */
export function thinLine(line, max = MAX_PTS) {
  const pts = (line ?? []).filter((p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]));
  if (pts.length <= max) return pts;
  const step = (pts.length - 1) / (max - 1);
  return Array.from({ length: max }, (_, i) => pts[Math.round(i * step)]);
}

const r5 = (v) => Math.round(v * 1e5) / 1e5;

/** The Overpass QL query for the line, or '' without a usable line. */
export function buildQuery(line, { around = AROUND_M, max = MAX_PTS, timeout = Math.round(TIMEOUT_MS / 1000), ways = false, supply = false } = {}) {
  const pts = thinLine(line, max);
  if (pts.length < 2) return '';
  const coords = pts.map(([lat, lon]) => `${r5(lat)},${r5(lon)}`).join(',');
  const parts = TAGS.map(([k, v]) => `  nwr(around:${around},${coords})["${k}"="${v}"];`);
  if (supply) for (const [k, re] of SUPPLY_TAGS) parts.push(`  nwr(around:${around},${coords})["${k}"~"${re}"];`);
  // Noah 29.12.2026 «3a»: the ways of the route in the same question (one question per piece, no second round to the servers)
  const road = ways ? `\nway(around:${WAYS_AROUND_M},${coords})["highway"];\nout tags geom;` : '';
  return `[out:json][timeout:${timeout}];\n(\n${parts.join('\n')}\n);\nout center tags ${(supply ? MAX_ALL : MAX_POIS) + 100};${road}`;
}

/*
 * «Untergrund» for your own GPX tours (Noah 29.12.2026 «3a», like komoot since January 2026): the fountain search asks the ways
 * along the route in the same pieces; one letter per GROUND_STEP_KM of the line (the nearest way within WAYS_AROUND_M):
 * s single trail, u gravel or path, p asphalt (vorschlaege/osmtour.js surfaceClass, as the tour suggestions), - no answer or no way.
 */
export const WAYS_AROUND_M = 30;
export const GROUND_STEP_KM = 0.1;
/** The version of a stored answer that has the ground; an older one is asked once more. */
export const GROUND_V = 1;

/** The km (along the line itself) each piece of piecesOf answers for, without the overlap: [{ fromKm, toKm }]. */
export function pieceRanges(line = [], len = SECTION_KM) {
  const pts = (line ?? []).filter((p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]));
  if (pts.length < 2) return [];
  const total = cumKm(pts).at(-1);
  if (total <= len * 1.5) return [{ fromKm: 0, toKm: total }];
  const n = Math.ceil(total / len);
  const step = total / n;
  return Array.from({ length: n }, (_, i) => ({ fromKm: i * step, toKm: i === n - 1 ? total : (i + 1) * step }));
}

/** The ground letters from fromKm (inclusive) to toKm (exclusive; inclusive for the last piece) of a line, from the ways of an answer. */
export function groundOf(json, line, fromKm, toKm, last = false) {
  const pts = (line ?? []).filter((p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]));
  const cum = cumKm(pts);
  const ways = json ? waysOf(json) : [];
  let out = '';
  let j = 1;
  for (let c = Math.ceil(fromKm / GROUND_STEP_KM - 1e-9); ; c++) {
    const km = c * GROUND_STEP_KM;
    if (last ? km > toKm + 1e-9 : km >= toKm - 1e-9) break;
    if (!ways.length || pts.length < 2) {
      out += '-';
      continue;
    }
    while (j < pts.length - 1 && cum[j] < km) j++;
    const leg = cum[j] - cum[j - 1];
    const f = leg > 0 ? Math.max(0, Math.min(1, (km - cum[j - 1]) / leg)) : 0;
    const p = [pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * f, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * f];
    const best = nearestWay(ways, p, WAYS_AROUND_M);
    out += best ? surfaceClass(best.tags) : '-';
  }
  return out;
}

/** The kind of an OSM element by its tags, or null. A shop stays a shop even when it has a pump. */
export function kindOf(tags = {}) {
  for (const [k, v, kind] of TAGS) if (tags[k] === v) return kind;
  for (const [k, re, kind] of SUPPLY_TAGS) if (new RegExp(re).test(String(tags[k] ?? ''))) return kind;
  return null;
}

/** Does a petrol station also sell things (a shop on the site)? Only what OpenStreetMap says. */
export const fuelShop = (tags = {}) => (!!tags.shop && tags.shop !== 'no') || tags.convenience === 'yes' || tags['shop:convenience'] === 'yes';

/**
 * Per kind and SUPPLY_BUCKET_KM of the route only the SUPPLY_CAP best of a supply kind stay: those with opening hours first (a petrol
 * station with a shop first), then the nearest to the route. The fountains, bike shops and pumps are never cut here.
 */
export function capSupply(list = []) {
  const rank = (p) => (p.open ? 0 : 1) * 1000 + (p.kind === 'fuel' && !p.shop ? 500 : 0) + (p.off ?? 0) / 10;
  const groups = new Map();
  for (const p of list) {
    if (!SUPPLY_KINDS.includes(p.kind)) continue;
    const key = `${p.kind}|${Math.floor((p.km ?? 0) / SUPPLY_BUCKET_KM)}`;
    (groups.get(key) ?? groups.set(key, []).get(key)).push(p);
  }
  const keep = new Set();
  for (const [key, g] of groups) for (const p of g.sort((a, b) => rank(a) - rank(b)).slice(0, SUPPLY_CAP[key.split('|')[0]])) keep.add(p);
  return list.filter((p) => !SUPPLY_KINDS.includes(p.kind) || keep.has(p));
}

/** Cumulative km of the line's points: [0, …, sum]. */
export function cumKm(pts) {
  const out = [0];
  for (let i = 1; i < pts.length; i++) out.push(out[i - 1] + distKm({ lat: pts[i - 1][0], lon: pts[i - 1][1] }, { lat: pts[i][0], lon: pts[i][1] }));
  return out;
}

export const SECTION_KM = 15; // a longer line is asked in pieces of this length: one question for a whole tour ran out of time in a town (Bern, 20.12.2026)
/**
 * The pieces a tour is asked in: [[lat, lon], …] lines of about SECTION_KM each, a little over each other (300 m) so nothing at a seam is lost.
 * A tour up to 1.5 × SECTION_KM is one piece. Every piece is thinned on its own, so a long tour keeps its detail.
 */
export function piecesOf(line = [], len = SECTION_KM) {
  const pts = (line ?? []).filter((p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]));
  if (pts.length < 2) return [];
  const cum = cumKm(pts);
  const total = cum.at(-1);
  if (total <= len * 1.5) return [pts];
  const n = Math.ceil(total / len);
  const step = total / n;
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = i * step - 0.3;
    const b = (i + 1) * step + 0.3;
    const first = Math.max(0, cum.findIndex((c) => c >= a) - 1);
    let last = cum.findIndex((c) => c >= b);
    if (last < 0) last = pts.length - 1;
    const piece = pts.slice(first, last + 1);
    if (piece.length >= 2) out.push(piece);
  }
  return out;
}

/**
 * Where a point lies along the line: { km (along the line, scaled to totalKm), off (metres beside it) }.
 * Projection onto the nearest segment in a local flat plane (good enough for metres beside a route).
 */
export function projectKm(line, lat, lon, totalKm = null, cum = null) {
  const pts = line ?? [];
  if (!pts.length) return { km: 0, off: 0 };
  const c = cum ?? cumKm(pts);
  const sum = c.at(-1) || 0;
  const kx = 111.32 * Math.cos((lat * Math.PI) / 180);
  const ky = 110.57;
  let best = { d2: Infinity, km: 0 };
  if (pts.length === 1) best = { d2: ((pts[0][1] - lon) * kx) ** 2 + ((pts[0][0] - lat) * ky) ** 2, km: 0 };
  for (let i = 1; i < pts.length; i++) {
    const ax = (pts[i - 1][1] - lon) * kx;
    const ay = (pts[i - 1][0] - lat) * ky;
    const bx = (pts[i][1] - lon) * kx;
    const by = (pts[i][0] - lat) * ky;
    const dx = bx - ax;
    const dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const f = len2 ? Math.min(1, Math.max(0, -(ax * dx + ay * dy) / len2)) : 0;
    const px = ax + dx * f;
    const py = ay + dy * f;
    const d2 = px * px + py * py;
    if (d2 < best.d2) best = { d2, km: c[i - 1] + (c[i] - c[i - 1]) * f };
  }
  const scale = totalKm > 0 && sum > 0 ? totalKm / sum : 1;
  return { km: Math.round(best.km * scale * 10) / 10, off: Math.round(Math.sqrt(best.d2) * 1000) };
}

/**
 * The Overpass JSON answer → [{ id, kind, name, lat, lon, km, off, open }], sorted by km, deduped (the
 * same element, or the same kind and name within 30 m, e.g. a shop drawn as a point and as a building),
 * at most `max`. id: 'node/123' (also the path on openstreetmap.org).
 */
export function parsePois(json, line, totalKm = null, { max = MAX_POIS } = {}) {
  const els = Array.isArray(json?.elements) ? json.elements : [];
  const pts = line ?? [];
  const cum = cumKm(pts);
  const seen = new Set();
  const out = [];
  for (const el of els) {
    const lat = Number(el?.lat ?? el?.center?.lat);
    const lon = Number(el?.lon ?? el?.center?.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || !['node', 'way', 'relation'].includes(el?.type)) continue;
    const kind = kindOf(el.tags);
    if (!kind) continue;
    const id = `${el.type}/${el.id}`;
    if (seen.has(id)) continue;
    seen.add(id);
    const tags = el.tags ?? {};
    const name = String(tags.name ?? tags.operator ?? tags.brand ?? '').trim();
    const { km, off } = projectKm(pts, lat, lon, totalKm, cum);
    const supply = SUPPLY_KINDS.includes(kind);
    out.push({
      id, kind, name, lat: r5(lat), lon: r5(lon), km, off, open: String(tags.opening_hours ?? '').trim(),
      ...(supply ? { sub: String(kind === 'store' ? tags.shop : kind === 'food' ? tags.amenity : 'fuel') } : {}),
      ...(kind === 'fuel' && fuelShop(tags) ? { shop: true } : {}),
      n: Object.keys(tags).length,
    });
  }
  const order = (a, b) => a.km - b.km || a.kind.localeCompare(b.kind) || a.id.localeCompare(b.id);
  out.sort(order);
  // twins: keep the one that tells more (more tags), at its own km
  const kept = [];
  for (const p of out) {
    const at = kept.findIndex((q) => q.kind === p.kind && q.name === p.name && distKm(q, p) < 0.03);
    if (at < 0) kept.push(p);
    else if (p.n > kept[at].n) kept[at] = p;
  }
  return capSupply(kept.sort(order)).slice(0, max).map(({ n, ...p }) => p);
}

/** A short hash of the line and its km: tells when the route changed. */
export function lineHash(line, km = 0) {
  const s = `${Math.round((km || 0) * 10)}|${(line ?? []).map(([a, b]) => `${r5(a)},${r5(b)}`).join(';')}`;
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

/** Did the server give up (ran out of time or memory)? Its answer is then empty or cut, never the whole truth. */
export const gaveUp = (json) => /runtime error|timed out|out of memory/i.test(String(json?.remark ?? ''));

/** Asks Overpass (each server in turn). → the JSON answer; throws when all fail (err.why: whyFailed). */
export function fetchOverpass(query, opts = {}) {
  return queued(() => askOverpass(query, opts));
}
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
/** A tour of more than this many pieces waits PIECE_PAUSE_MS between two pieces. */
export const LONG_TOUR_PIECES = 6;
export const PIECE_PAUSE_MS = 700;
async function askOverpass(query, { fetcher = (...a) => fetch(...a), urls = OVERPASS_URLS, timeout = TIMEOUT_MS, wait = sleep, rounds = 3 } = {}) {
  const errors = [];
  const firstPause = () => Math.min(...urls.map((url) => pausedUntil(url)).filter(Boolean));
  for (let round = 1; ; round++) {
    // Noah 28.12.2026: a server that asked to be left alone («blocked for 17 hours», «wait 10 seconds») is not asked before
    // its time; asking anyway makes the block longer
    let open = urls.filter((url) => !pausedUntil(url));
    // Noah 29.12.2026: when every server only asked for a short wait («wait 10 seconds»), the app waits that long and then asks
    // the server that is free first, instead of giving the piece up
    const first = open.length ? 0 : firstPause();
    if (first && first - Date.now() <= SHORT_MS) {
      await wait(Math.max(0, first - Date.now()));
      open = urls.filter((url) => pausedUntil(url) <= first);
    }
    if (!open.length) {
      if (errors.length) break;
      const err = new Error('overpass 429: every server asked to wait');
      err.why = 'busy';
      err.tried = 0;
      err.paused = true;
      err.until = firstPause();
      throw err;
    }
    for (const url of open) {
      const ctl = typeof AbortController === 'undefined' ? null : new AbortController();
      const timer = ctl ? setTimeout(() => ctl.abort(), timeout) : null;
      try {
        const res = await fetcher(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', Accept: 'application/json' },
          body: `data=${encodeURIComponent(query)}`,
          ...(ctl ? { signal: ctl.signal } : {}),
        });
        if (!res?.ok) {
          const text = typeof res?.text === 'function' ? await res.text().catch(() => '') : '';
          pauseServer(url, pauseOf(text, res?.headers?.get?.('retry-after')));
          throw new Error(`overpass ${res?.status}`);
        }
        const json = await res.json();
        if (!Array.isArray(json?.elements)) throw new Error('overpass: no elements');
        // a server that ran out of time answers 200 with no places and a «runtime error» remark: that is no answer (else «no place known» is kept for 30 days)
        if (gaveUp(json)) {
          pauseServer(url, pauseOf(json.remark));
          throw new Error('overpass timeout: gave up');
        }
        return json;
      } catch (err) {
        errors.push(err);
      } finally {
        if (timer) clearTimeout(timer);
      }
    }
    // Noah 29.12.2026 (live test, La Gloria): the servers that were still open said «wait 10 seconds» too, and the piece was given
    // up although a server would be free again in a few seconds. Another round only when a server named a short wait.
    const next = firstPause();
    if (round >= rounds || !Number.isFinite(next) || next - Date.now() > SHORT_MS) break;
  }
  // every server failed: the error says why (whyFailed) and how many were asked
  const err = new Error(`overpass: ${errors.map((e) => e?.message ?? e).join(' | ') || 'no server'}`);
  err.why = whyFailed(errors);
  err.tried = urls.length;
  throw err;
}

/** The stored answer of a trip: { hash, fetchedAt, items, cut } or null. */
export async function readPois(db, tripId) {
  const v = (await db.meta.get(cacheKey(tripId)))?.value;
  return v && Array.isArray(v.items) ? v : null;
}

/** Does the stored answer still fit the trip's route? */
export const fitsRoute = (cache, trip) => !!cache && cache.hash === lineHash(trip?.route?.line, trip?.route?.km);

/**
 * The card's one call. The stored answer when it fits the route (unless force), else a new one (stored).
 * On an error: the stored one that fits, with error set, or { error: true, items: null }.
 */
export async function loadPois(db, trip, { fetcher, force = false, now = new Date(), urls, onprogress = null, wait, supply = true, onlyHoles = false, pauseMs = wait ? 0 : PIECE_PAUSE_MS } = {}) {
  const line = trip?.route?.line;
  const km = trip?.route?.km;
  const hash = lineHash(line, km);
  const cache = await readPois(db, trip.id);
  const fits = cache?.hash === hash;
  // an answer with pieces that got no answer (partial) is never fresh: the next opening asks again
  // an answer of an older version without the ground (Noah 29.12.2026 «3a») is asked once more, then it has the ground too
  // an answer from before the supplies (Noah «1d» 29.12.2026) is asked once more too (not for the search that only wants the workshops)
  if (fits && !force && !cache.partial && cache.gv >= GROUND_V && (!supply || cache.sv >= SUPPLY_V)) return cache;
  // Noah 21.12.2026 (live test with his data): La Gloria, 291 km, always «Der Kartendienst hat gerade nicht geantwortet»;
  // one question for the whole tour ran out of time. A long tour is asked in pieces of SECTION_KM, like the stops to eat.
  const pieces = piecesOf(line).filter((piece) => buildQuery(piece));
  if (!pieces.length) return { error: true, items: null };
  try {
    const seen = new Set();
    const elements = [];
    let failed = 0;
    let last = null;
    let busyRow = 0;
    // the ground letters of every piece (Noah 29.12.2026 «3a»); a piece without an answer stays «-»
    const ranges = pieceRanges(line);
    const sameCut = ranges.length === pieces.length;
    let ground = '';
    const lastPiece = (i) => i === ranges.length - 1;
    const groundPiece = (i, json) => {
      if (sameCut) ground += groundOf(json, line, ranges[i].fromKm, ranges[i].toKm, lastPiece(i));
    };
    // Noah 31.12.2026 (La Gloria on his phone: «184 von 291 km ohne Antwort»): «Nochmals suchen» asks only the pieces that had no answer
    // (the holes of the last search), keeps the places and the ground of the others, and adds what the new answers bring
    const old = onlyHoles && fits && sameCut && Array.isArray(cache.holes) && cache.holes.length ? cache : null;
    // (the holes are stored rounded to 0.1 km, so a piece next to a hole must overlap it by more than that)
    // the places stand at km of the tour (parsePois scales the km of the line to the km of the tour), so the holes do too
    const lineKm = ranges.at(-1)?.toKm || 0;
    const scale = lineKm > 0 && Number(km) > 0 ? Number(km) / lineKm : 1;
    const askIt = (i) => !old || old.holes.some(([a, b]) => ranges[i].fromKm * scale < b - 0.06 && ranges[i].toKm * scale > a + 0.06);
    const toAsk = pieces.filter((_, i) => askIt(i)).length;
    const holes = [];
    const holeOf = (i) => holes.push(sameCut ? [Math.round(ranges[i].fromKm * scale * 10) / 10, Math.round(ranges[i].toKm * scale * 10) / 10] : [0, Math.round((Number(km) || 0) * 10) / 10]);
    let asked = 0;
    for (const [i, piece] of pieces.entries()) {
      if (!askIt(i)) {
        // a piece that had an answer: its ground stays
        const n = groundOf(null, line, ranges[i].fromKm, ranges[i].toKm, lastPiece(i)).length;
        ground += typeof old.ground === 'string' && old.ground.length >= ground.length + n ? old.ground.slice(ground.length, ground.length + n) : '-'.repeat(n);
        continue;
      }
      asked++;
      // Noah 31.12.2026 (La Gloria, 19 pieces, the servers got busy after a third): a long tour waits a moment between pieces, so the
      // servers are not asked in one burst
      if (asked > 1 && toAsk > LONG_TOUR_PIECES && busyRow < 2 && pauseMs > 0) await sleep(pauseMs);
      // Noah 28.12.2026 (picture: «Suche entlang der Strecke …» for minutes): the card shows which piece is asked
      if (pieces.length > 1 && busyRow < 2) onprogress?.(i + 1, pieces.length);
      // Noah 28.12.2026: two pieces in a row where every server was busy: the rest is not asked now (asking again right after
      // «busy» gets the address blocked for hours); those km count as without an answer and are asked when the tour is opened again
      if (busyRow >= 2) {
        failed++;
        holeOf(i);
        groundPiece(i, null);
        continue;
      }
      try {
        // Noah 13.12.2026 (picture): the Swiss server first where the piece lies in Switzerland, then the three world servers
        const where = thinLine(piece).map(([lat, lon]) => ({ lat, lon }));
        const json = await fetchOverpass(buildQuery(piece, { ways: true, supply }), { ...(fetcher ? { fetcher } : {}), ...(wait ? { wait } : {}), urls: urls ?? overpassUrls(where) });
        for (const el of json.elements ?? []) {
          // the ways of the route (with their bends) are only for the ground, not places
          if (el?.type === 'way' && Array.isArray(el.geometry)) continue;
          const id = `${el?.type}/${el?.id}`;
          if (!seen.has(id)) (seen.add(id), elements.push(el));
        }
        groundPiece(i, json);
        busyRow = 0;
      } catch (err) {
        groundPiece(i, null);
        failed++;
        holeOf(i);
        last = err;
        busyRow = err?.why === 'busy' ? busyRow + 1 : 0;
      }
    }
    if (failed === toAsk) throw last;
    let all = parsePois({ elements }, line, km, { max: Infinity });
    if (old) {
      const have = new Set(old.items.map((p) => p.id));
      all = [...old.items, ...all.filter((p) => !have.has(p.id))].sort((a, b) => a.km - b.km);
    }
    const limit = supply ? MAX_ALL : MAX_POIS;
    const rec = { hash, fetchedAt: now.toISOString(), gv: GROUND_V, ...(supply ? { sv: SUPPLY_V } : {}), items: all.slice(0, limit), cut: all.length > limit, ...(ground.replace(/-/g, '') ? { ground } : {}), ...(failed ? { partial: failed, pieces: pieces.length, holes } : {}) };
    await db.meta.put({ key: cacheKey(trip.id), value: rec });
    return rec;
  } catch (err) {
    // every server asked to wait: the card says until when, instead of «try again in a minute»
    const wait = err?.paused && err.until ? { waitUntil: new Date(err.until).toISOString() } : {};
    return fits ? { ...cache, error: true, ...wait } : { error: true, items: null, ...wait };
  }
}

/** Counts per kind: { water, shop, repair, store, fuel, food }. */
export function countKinds(items) {
  const c = { water: 0, shop: 0, repair: 0, store: 0, fuel: 0, food: 0 };
  for (const p of items ?? []) if (p.kind in c) c[p.kind]++;
  return c;
}

export const osmUrl = (id) => `https://www.openstreetmap.org/${id}`;
