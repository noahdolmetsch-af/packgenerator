/**
 * «Tour planen mit GPX» (Noah 20.10.2026 «3a und b»): the climbs of a planned tour, from the GPX route of
 * the trip. The numbers come from the race code (race/climbs-lib.js, map/fineprofile.js); this file only
 * holds what the plan view adds: the view of the profile around a climb, the colour of a 100 m bar (the
 * komoot colours of the profile) and the short list on the phone.
 * Pure functions, tested in tests/routeclimbs.test.js.
 */
import { STEEPNESS, steepKey } from '../map/fineprofile.js';
import { distKm } from '../route.js';
import { climbsDetail, climbStretches, climbProfile } from '../race/climbs-lib.js';

/** The climbs shown before «Show all» (long lists fold on the phone, Noah 20.10.2026). */
export const SHORT_LIST = 5;

/** Minimum gain chips for a tour (smaller than a race: day tours have short climbs). */
export const PLAN_MIN_GAINS = [30, 50, 100, 200, 300];
export const PLAN_DEFAULT_MIN = 50;

/** The stored minimum of a trip, else the default (20…3000 m). */
export function minOf(trip) {
  const n = Math.round(Number(trip?.climbMin));
  return n >= 20 && n <= 3000 ? n : PLAN_DEFAULT_MIN;
}

/**
 * The view of the profile for a climb: the climb plus a quarter of its length on each side (at least
 * 300 m), kept inside the route. → { from, to }
 */
export function viewFor(climb, totalKm) {
  const len = Math.max(0, climb.toKm - climb.fromKm);
  const pad = Math.max(0.3, len / 4);
  const total = Math.max(0, Number(totalKm) || climb.toKm);
  const from = Math.max(0, climb.fromKm - pad);
  const to = Math.min(total || climb.toKm + pad, climb.toKm + pad);
  return { from: Math.round(from * 1000) / 1000, to: Math.round(Math.max(to, from + 0.3) * 1000) / 1000 };
}

const COLOUR = Object.fromEntries(STEEPNESS.map((s) => [s.key, s.colour]));
/** The colour of a gradient (the same as the profile above). */
export const colourOf = (pct) => COLOUR[steepKey(Number(pct) || 0)];

/** The note key of a climb (its foot in km, one decimal), the same as on the race page. */
export const noteKey = (climb) => String(climb.key);

/** The notes of a trip: { [key]: text } (nothing else). */
export function notesOf(trip) {
  const n = trip?.climbNotes;
  if (!n || typeof n !== 'object' || Array.isArray(n)) return {};
  return Object.fromEntries(Object.entries(n).filter(([, v]) => typeof v === 'string' && v.trim()));
}

/** The notes with one changed: text '' removes it. */
export function withNote(notes, key, text) {
  const all = { ...notesOf({ climbNotes: notes }) };
  const v = String(text ?? '').trim().slice(0, 1000);
  if (v) all[key] = v;
  else delete all[key];
  return all;
}

/* ---------- the numbered climbs on the map (Noah 29.11.2026: «Anstiege nummeriert auf der Karte») ---------- */

/**
 * The point at km along a line [[lat, lon], …]: the line's own length is scaled to totalKm (the GPX
 * distance), so a marker sits where the profile's km says. { lat, lon } or null for a line without points.
 */
export function pointAtKm(line, km, totalKm = null) {
  const pts = (line ?? []).filter((p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]));
  if (!pts.length) return null;
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + distKm({ lat: pts[i - 1][0], lon: pts[i - 1][1] }, { lat: pts[i][0], lon: pts[i][1] }));
  const sum = cum.at(-1);
  const want = sum > 0 && totalKm > 0 ? (Math.max(0, Number(km) || 0) * sum) / totalKm : 0;
  if (want <= 0) return { lat: pts[0][0], lon: pts[0][1] };
  for (let i = 1; i < pts.length; i++) {
    if (cum[i] >= want) {
      const f = cum[i] > cum[i - 1] ? (want - cum[i - 1]) / (cum[i] - cum[i - 1]) : 0;
      return { lat: pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, lon: pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f };
    }
  }
  return { lat: pts.at(-1)[0], lon: pts.at(-1)[1] };
}

/** One map mark per climb in the middle of it (a climb often begins at the start, where the start dot stands): [{ lat, lon, kind: 'climb', label: '1', key }] (climbs: [{ n, key, fromKm, toKm }]). */
export function climbMarks(line, climbs = [], totalKm = null) {
  const out = [];
  for (const c of climbs ?? []) {
    const mid = Number.isFinite(c.toKm) ? (c.fromKm + c.toKm) / 2 : c.fromKm;
    const p = pointAtKm(line, mid, totalKm);
    if (p) out.push({ ...p, kind: 'climb', label: String(c.n), key: String(c.key) });
  }
  return out;
}

/** Riding time of a climb in whole minutes, from its hours (the metres up per hour, climbs-lib.js climbRateOf). */
export const climbMinutes = (hours) => (Number.isFinite(hours) && hours > 0 ? Math.max(1, Math.round(hours * 60)) : null);

/** A climb of a planned tour counts from this average gradient (Noah 29.11.2026 «1a … ab 4 % Steigung»): a long drift of 0.4 % is no climb. */
export const MIN_AVG_PCT = 4;
/** The foot of a climb is where the first tenth of its gain is made: a flat run-in at the bottom does not water the gradient down. */
export const FOOT_SHARE = 0.1;

/** A raw stretch { fromKm, toKm, low, top } with the flat run-in cut off (needs the profile [[km, m], …]). */
export function trimFoot(stretch, profile) {
  const gain = stretch.top - stretch.low;
  const limit = stretch.low + gain * FOOT_SHARE;
  let foot = null;
  for (const [km, m] of profile ?? []) {
    if (km < stretch.fromKm) continue;
    if (km > stretch.toKm) break;
    if (m <= limit) foot = { km, m };
    else if (foot) break; // the first point above the limit after the run-in: the climb has begun
  }
  return foot && foot.km > stretch.fromKm && foot.km < stretch.toKm ? { ...stretch, fromKm: foot.km, low: foot.m } : stretch;
}

/**
 * The climbs of the plan view: the race code's list with the flat run-in cut off and without the gentle drifts, numbered 1, 2, 3 …
 * Klicktest Tour-Reise 2.7 (Noah 21.12.2026): a tour with a lot of climbing but no stretch of 4 % (a long, even rise of 3.5 %) said «0 climbs».
 * When nothing reaches 4 % and the route climbs at least GENTLE_UP m in all, the stretches from GENTLE_AVG_PCT count and carry `gentle: true`.
 */
export const GENTLE_AVG_PCT = 3;
export const GENTLE_UP = 300;
export function planClimbs(args) {
  const profile = climbProfile(args.route);
  const raw = climbStretches(profile, args.minGain ?? 50);
  const keyOf = (s) => String(Math.round(s.fromKm * 10) / 10); // the note key stays the foot of the whole stretch, as before (notes kept)
  const all = climbsDetail({ ...args, stretches: raw.map((s) => trimFoot(s, profile)) }).map((c, i) => ({ ...c, key: keyOf(raw[i]) }));
  const steep = all.filter((c) => c.avg >= MIN_AVG_PCT);
  if (steep.length || args.fallback === false) return steep.map((c, i) => ({ ...c, n: i + 1 }));
  const gentle = all.filter((c) => c.avg >= GENTLE_AVG_PCT);
  const up = gentle.reduce((a, c) => a + (c.gain ?? 0), 0);
  return up >= GENTLE_UP ? gentle.map((c, i) => ({ ...c, n: i + 1, gentle: true })) : [];
}
