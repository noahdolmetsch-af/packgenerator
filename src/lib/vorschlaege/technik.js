/**
 * «Tourenvorschläge»: the technical level along a tour, from OpenStreetMap (Noah 23.11.2026 «4a»: S0 to S3 and the places where you have
 * to carry come from OpenStreetMap when a tour is opened, only where someone entered them; Noah 29.11.2026 «3a»: a strip of its own under
 * the profile). One Overpass question per tour, kept on the device for a month (table `meta`, key `vs.technik.<tour id>`, never exported).
 *
 * The line is cut every 100 m; each cut takes the nearest way within 30 m. A letter per cut (`str`):
 *   0 = entered as S0 or S1 (easy), 2 = S2, 3 = S3 or harder, c = a place to carry (steps, «bicycle=dismount»), - = nothing entered.
 * Pure parts tested in tests/vorschlaege.test.js.
 */
import { thinLine, fetchOverpass, overpassUrls, lineHash } from '../route/pois.js';
import { pointAtKm, lineKm } from '../spur/kmmarks.js';

export const TECHNIK_AROUND_M = 30;
export const TECHNIK_STEP_KM = 0.1;
export const TECHNIK_MAX_PTS = 90;
export const TECHNIK_FRESH_MS = 30 * 24 * 3600 * 1000;
export const technikKey = (id) => `vs.technik.${id}`;

const r5 = (v) => Math.round(v * 1e5) / 1e5;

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

/** Steps, or a way where the bicycle has to be pushed or carried. */
export const carryOf = (tags = {}) => tags.highway === 'steps' || tags.bicycle === 'dismount';

/** The letter of one way: 0, 2, 3, c or - (see above). Carrying wins over the level. */
export function letterOf(tags = {}) {
  if (carryOf(tags)) return 'c';
  const s = scaleOf(tags);
  if (s == null) return '-';
  return s <= 1 ? '0' : s === 2 ? '2' : '3';
}

/** Metres between a point and a stretch (flat plane around the point, good for 30 m). */
function awayM(p, a, b) {
  const k = Math.cos((p[0] * Math.PI) / 180);
  const px = 0;
  const py = 0;
  const ax = (a.lon - p[1]) * k * 111320 - px;
  const ay = (a.lat - p[0]) * 110570 - py;
  const bx = (b.lon - p[1]) * k * 111320 - px;
  const by = (b.lat - p[0]) * 110570 - py;
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  const f = len2 > 0 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2)) : 0;
  return Math.hypot(ax + dx * f, ay + dy * f);
}

/**
 * The Overpass answer and the line → { str, n, shares: { '0', '2', '3', c, '-' } in %, entered (% with S0 to S3+ entered), carry (places to carry),
 * carryM (about metres), scaleMax (hardest S entered or null) }. null when the line is too short.
 */
export function technikOf(json, line) {
  const km = lineKm(line ?? []);
  if (!Array.isArray(line) || line.length < 2 || !(km > 0)) return null;
  const ways = (json?.elements ?? [])
    .filter((e) => e?.type === 'way' && Array.isArray(e.geometry) && e.geometry.length > 1)
    .map((e) => ({ tags: e.tags ?? {}, geom: e.geometry }));
  const n = Math.max(1, Math.floor(km / TECHNIK_STEP_KM) + 1);
  let str = '';
  let scaleMax = null;
  for (let i = 0; i < n; i++) {
    const p = pointAtKm(line, i * TECHNIK_STEP_KM);
    let best = null;
    for (const w of ways) {
      for (let j = 1; j < w.geom.length; j++) {
        const d = awayM(p, w.geom[j - 1], w.geom[j]);
        if (d <= TECHNIK_AROUND_M && (!best || d < best.d)) best = { d, tags: w.tags };
      }
    }
    const l = best ? letterOf(best.tags) : '-';
    str += l;
    const s = best ? scaleOf(best.tags) : null;
    if (s != null && !carryOf(best.tags) && (scaleMax == null || s > scaleMax)) scaleMax = s;
  }
  const shares = {};
  for (const c of ['0', '2', '3', 'c', '-']) shares[c] = Math.round((100 * str.split(c).length - 100) / str.length);
  const carry = (str.match(/c+/g) ?? []).length;
  const carryM = Math.round((str.match(/c/g) ?? []).length * TECHNIK_STEP_KM * 1000);
  return { str, n: str.length, shares, entered: 100 - shares['-'], carry, carryM, scaleMax };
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
  if (cache && cache.hash === hash && now - cache.at < TECHNIK_FRESH_MS && !opts.force) return { rec: cache.rec, error: false };
  const query = technikQuery(line);
  if (!query) return { rec: null, error: false };
  try {
    const pts = thinLine(line, 2);
    const json = await fetchOverpass(query, { ...(opts.fetcher ? { fetcher: opts.fetcher } : {}), urls: overpassUrls(pts), timeout: 45000 });
    const rec = technikOf(json, line);
    if (!rec) return { rec: null, error: false };
    await db.meta.put({ key: technikKey(tour.id), value: { hash, at: now, rec } });
    return { rec, error: false };
  } catch {
    return { rec: cache && cache.hash === hash ? cache.rec : null, error: true };
  }
}
