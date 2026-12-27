/**
 * «Tourenvorschläge»: the technical level along a tour, from OpenStreetMap (Noah 23.11.2026 «4a»: S0 to S3 and the places where you have
 * to carry come from OpenStreetMap when a tour is opened, only where someone entered them; Noah 29.11.2026 «3a»: a strip of its own under
 * the profile). One Overpass question per tour, kept on the device for a month (table `meta`, key `vs.technik.<tour id>`, never exported).
 *
 * The line is cut every 100 m; each cut takes the nearest way within 30 m. A letter per cut (`str`):
 *   0 = entered as S0 or S1 (easy), 2 = S2, 3 = S3 or harder, c = a place to carry (steps, «bicycle=dismount»), - = nothing entered.
 * «Verkehr und Radweg» (Noah 27.12.2026 «A und c»): the same answer also gives a second strip by the kind of way (see `trafficLetter`).
 * Pure parts tested in tests/vorschlaege.test.js and tests/vorschlaege-verkehr.test.js.
 */
import { thinLine, fetchOverpass, overpassUrls, lineHash } from '../route/pois.js';
import { pointAtKm, lineKm } from '../spur/kmmarks.js';
import { waysOf, nearestWay, surfaceClass, surfaceLetter } from './osmtour.js';

export const TECHNIK_AROUND_M = 30;
export const TECHNIK_STEP_KM = 0.1;
export const TECHNIK_MAX_PTS = 90;
export const TECHNIK_FRESH_MS = 30 * 24 * 3600 * 1000;
export const technikKey = (id) => `vs.technik.${id}`;

const r5 = (v) => Math.round(v * 1e5) / 1e5;
export { waysOf, nearestWay };

/** The Overpass QL question for a line [[lat, lon], …] (all ways with their tags and their bends), or '' without a usable line. */
export function technikQuery(line) {
  const pts = thinLine(line, TECHNIK_MAX_PTS);
  if (pts.length < 2) return '';
  const coords = pts.map(([lat, lon]) => `${r5(lat)},${r5(lon)}`).join(',');
  return `[out:json][timeout:40];\nway(around:${TECHNIK_AROUND_M},${coords})["highway"];\nout tags geom;`;
}

/** «mtb:scale» as a number 0 to 6 («1+», «2-» count as 1 and 2), or null. */
export function scaleOf(tags = {}) {
  const m = /^\s*([0-6])/.exec(String(tags['mtb:scale'] ?? ''));
  return m ? Number(m[1]) : null;
}

/** «mtb:scale:uphill» (the level of the climb) as a number 0 to 5, or null. */
export function uphillOf(tags = {}) {
  const m = /^\s*([0-5])/.exec(String(tags['mtb:scale:uphill'] ?? ''));
  return m ? Number(m[1]) : null;
}

/** Steps, or a way where the bicycle has to be pushed or carried. */
export const carryOf = (tags = {}) => tags.highway === 'steps' || tags.bicycle === 'dismount';

/** The letter of one way: 0, 2, 3, c or - (see above). Carrying wins over the level. */
export function letterOf(tags = {}) {
  if (carryOf(tags)) return 'c';
  const s = scaleOf(tags);
  if (s == null) return '-';
  return s <= 1 ? '0' : s === 2 ? '2' : '3';
}

const OWN_WAY = /^(path|track|footway|pedestrian|bridleway|steps)$/;
const QUIET_ROAD = /^(residential|living_street|service|unclassified|road)$/;
const BUSY_ROAD = /^(tertiary|secondary|primary|trunk)(_link)?$/;
const BIKE_LANE = /^(lane|track|opposite_lane|opposite_track|share_busway)$/;
const LANE_KEYS = ['cycleway', 'cycleway:left', 'cycleway:right', 'cycleway:both'];

/**
 * «Verkehr und Radweg» (Noah 27.12.2026 «A und c»): one letter per way, by the kind of way and what is entered for bikes, never by a guess about traffic:
 * r = a cycle way (highway=cycleway, or a path or track marked for bikes), w = a path or track without cars, l = a road with a bike lane or track,
 * q = a quiet road (residential, service, unclassified, or a minor road entered as 30 km/h or less), v = a road for cars (tertiary and above) without a lane,
 * - = nothing usable (a motorway, a way under construction).
 */
export function trafficLetter(tags = {}) {
  const hw = String(tags.highway ?? '');
  if (hw === 'cycleway') return 'r';
  if (OWN_WAY.test(hw)) return tags.bicycle === 'designated' ? 'r' : 'w';
  if (QUIET_ROAD.test(hw)) return 'q';
  if (BUSY_ROAD.test(hw)) {
    if (LANE_KEYS.some((k) => BIKE_LANE.test(String(tags[k] ?? '')))) return 'l';
    return Number.parseInt(String(tags.maxspeed ?? ''), 10) <= 30 ? 'q' : 'v';
  }
  return '-';
}

/** The stretches in km [{ fromKm, toKm }] where `letter` runs in a string of cuts (100 m per letter). */
export function runsKm(str = '', letter = 'v') {
  const out = [];
  for (const m of String(str).matchAll(new RegExp(`${letter}+`, 'g'))) {
    out.push({ fromKm: Math.round(m.index * TECHNIK_STEP_KM * 10) / 10, toKm: Math.round((m.index + m[0].length) * TECHNIK_STEP_KM * 10) / 10 });
  }
  return out;
}

/**
 * The Overpass answer and the line → { str, n, shares: { '0', '2', '3', c, '-' } in %, entered (% with S0 to S3+ entered), carry (places to carry),
 * carryM (about metres), scaleMax (hardest S entered or null) }. null when the line is too short.
 */
export function technikOf(json, line) {
  const km = lineKm(line ?? []);
  if (!Array.isArray(line) || line.length < 2 || !(km > 0)) return null;
  const ways = waysOf(json);
  const n = Math.max(1, Math.floor(km / TECHNIK_STEP_KM) + 1);
  let str = '';
  let ground = '';
  let scaleMax = null;
  let surf = '';
  let upMax = null;
  let traffic = '';
  for (let i = 0; i < n; i++) {
    const p = pointAtKm(line, i * TECHNIK_STEP_KM);
    const best = nearestWay(ways, p);
    const l = best ? letterOf(best.tags) : '-';
    str += l;
    ground += best ? surfaceClass(best.tags) : '-';
    surf += best ? surfaceLetter(best.tags) : '-';
    traffic += best ? trafficLetter(best.tags) : '-';
    const up = best ? uphillOf(best.tags) : null;
    if (up != null && (upMax == null || up > upMax)) upMax = up;
    const s = best ? scaleOf(best.tags) : null;
    if (s != null && !carryOf(best.tags) && (scaleMax == null || s > scaleMax)) scaleMax = s;
  }
  const shares = {};
  for (const c of ['0', '2', '3', 'c', '-']) shares[c] = Math.round((100 * str.split(c).length - 100) / str.length);
  const carry = (str.match(/c+/g) ?? []).length;
  const carryM = Math.round((str.match(/c/g) ?? []).length * TECHNIK_STEP_KM * 1000);
  // the ground of the same cuts (s single trail, u gravel or path, p asphalt, - no way found): the shares count the cuts with a way (for a route that is not in the data set)
  const known = ground.replace(/-/g, '').length;
  const part = (c) => (known ? Math.round((100 * ground.split(c).length - 100) / known) : 0);
  // the surface as the ways name it (v 2): the shares of the cuts where it is entered, and how much of the route that is
  const surfKnown = surf.replace(/-/g, '').length;
  const surfShares = {};
  for (const c of ['a', 'g', 'e', 'r', 'c']) surfShares[c] = surfKnown ? Math.round((100 * (surf.split(c).length - 1)) / surfKnown) : 0;
  const surfEntered = surf.length ? Math.round((100 * surfKnown) / surf.length) : 0;
  // the kind of way (v 3): the shares of the cuts with a usable way, and the longest stretch of a road for cars
  const trafficKnown = traffic.replace(/-/g, '').length;
  const trafficShares = {};
  for (const c of ['r', 'w', 'l', 'q', 'v']) trafficShares[c] = trafficKnown ? Math.round((100 * (traffic.split(c).length - 1)) / trafficKnown) : 0;
  const trafficEntered = traffic.length ? Math.round((100 * trafficKnown) / traffic.length) : 0;
  const busyMax = runsKm(traffic, 'v').reduce((m, r) => (!m || r.toKm - r.fromKm > m.toKm - m.fromKm ? r : m), null);
  return { v: 3, traffic, trafficShares, trafficEntered, busyMax, str, n: str.length, shares, entered: 100 - shares['-'], carry, carryM, scaleMax, upMax, surfShares, surfEntered, ground, single: part('s'), unpaved: part('u'), paved: part('p') };
}

/** The places to carry as stretches in km: [{ fromKm, toKm }] (one per run of «c» in the letters, 100 m per letter). */
export function carryStretches(str = '') {
  const out = [];
  for (const m of String(str).matchAll(/c+/g)) {
    out.push({ fromKm: Math.round(m.index * TECHNIK_STEP_KM * 10) / 10, toKm: Math.round((m.index + m[0].length) * TECHNIK_STEP_KM * 10) / 10 });
  }
  return out;
}

/** The stored answer of a tour: { hash, at, rec } or null. */
export async function readTechnik(db, id) {
  const v = (await db.meta.get(technikKey(id)))?.value;
  return v && typeof v.hash === 'string' && v.rec && typeof v.rec.str === 'string' ? v : null;
}

/**
 * The one call of the strip: the stored answer when it fits the line and is younger than a month (unless force), else a new question to
 * Overpass (stored). → { rec, error }: rec null with error true when OpenStreetMap did not answer (a stored older answer is still given).
 * opts: fetcher (tests), now (ms), force.
 */
export async function loadTechnik(db, tour, opts = {}) {
  const line = tour?.line;
  const hash = lineHash(line, tour?.km);
  const now = opts.now ?? Date.now();
  const cache = await readTechnik(db, tour.id);
  if (cache && cache.hash === hash && cache.rec.v >= 3 && now - cache.at < TECHNIK_FRESH_MS && !opts.force) return { rec: cache.rec, error: false };
  const query = technikQuery(line);
  if (!query) return { rec: null, error: false };
  try {
    const pts = thinLine(line, 2).map(([lat, lon]) => ({ lat, lon })); // the Swiss server first for a tour in Switzerland
    const json = await fetchOverpass(query, { ...(opts.fetcher ? { fetcher: opts.fetcher } : {}), urls: overpassUrls(pts), timeout: 45000 });
    const rec = technikOf(json, line);
    if (!rec) return { rec: null, error: false };
    await db.meta.put({ key: technikKey(tour.id), value: { hash, at: now, rec } });
    return { rec, error: false };
  } catch {
    return { rec: cache && cache.hash === hash ? cache.rec : null, error: true };
  }
}
