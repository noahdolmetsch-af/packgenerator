/**
 * «Routenbuch bauen» (Noah 14.12.2026 «ich möchte das gleiche Feature auch für andere Rennen»): the route book of a race made by the
 * app itself, without a file. Stage 1 needs only the route of the race (height line, climbs, the line for the light of the time plan);
 * stage 2 adds the places that the free map data (OpenStreetMap) knows along the route, a section at a time (`autofetch.js`).
 * The result has the same shape as a finished book file (`book.js` bookOf), so every page of the book works on it. Pure part, tested in
 * tests/routenbuch-auto.test.js. Texts of the places are German like the data of a loaded file.
 */
import { climbProfile, climbStretches, gradients, heightAt, DEFAULT_MIN } from '../race/climbs-lib.js';
import { parseHours, openAt } from '../race/outside.js';
import { pointAt } from '../race/race.js';
import { bookOf } from './book.js';

/** Height points every 0.1 km, the metres climbed so far (a rise counts once it is more than 4 m, so noise does not add up). */
export const STEP = 0.1;
export const RT_STEP = 0.5;
const HYST = 4;

export function heightLine(route) {
  const profile = climbProfile(route);
  const km = Number(route?.km) || (profile.at(-1)?.[0] ?? 0);
  if (profile.length < 2 || !(km > 0)) return null;
  const n = Math.round(km / STEP) + 1;
  const ele = [];
  const cum = [];
  let up = 0;
  let base = null;
  for (let i = 0; i < n; i++) {
    const e = Math.round(heightAt(profile, Math.min(km, i * STEP)));
    ele.push(e);
    if (base === null) base = e;
    // hysteresis: a valley floor and a peak are kept; only a real rise adds
    if (e < base) base = e;
    else if (e - base > HYST) {
      up += e - base;
      base = e;
    }
    cum.push(Math.round(up));
  }
  return { km, ele, cum, profile };
}

/** The climbs as the book keeps them: { k0, k1, gain, e0, e1, avg, max, name }. */
export function climbsOfRoute(profile, minGain = DEFAULT_MIN) {
  return climbStretches(profile, minGain).map((s) => {
    const len = s.toKm - s.fromKm;
    const g = gradients(profile, s.fromKm, s.toKm, 0.5);
    return {
      k0: round1(s.fromKm),
      k1: round1(s.toKm),
      gain: Math.round(s.top - s.low),
      e0: Math.round(s.low),
      e1: Math.round(s.top),
      avg: round1(((s.top - s.low) / (len * 1000)) * 100),
      max: round1(Math.max(0, ...g.map((x) => x.pct))),
      name: '',
    };
  });
}
const round1 = (x) => Math.round(x * 10) / 10;

/** The line of the route, a point every `RT_STEP` km, for the light of the time plan. */
export function routeLine(pts, km) {
  if (!pts?.length) return [];
  const out = [];
  for (let k = 0; k <= km + 1e-9; k += RT_STEP) {
    const p = pointAt(pts, Math.min(k, km));
    out.push([Math.round(p.lat * 1e5) / 1e5, Math.round(p.lon * 1e5) / 1e5]);
  }
  return out;
}

/* ---------- the places ---------- */

/** What opens when: the slots of the book (Mon–Fri early/noon/evening as the number of open days, then single moments) from OSM opening hours. */
const WEEK = [7, 8, 9, 10, 11, 12, 13]; // Mon 7 June 2027 to Sun 13 June 2027 (the day does not matter, the weekday does)
const at = (d, h, m = 0) => new Date(2027, 5, WEEK[d], h, m);
export function slotsOf(hours) {
  const p = typeof hours === 'string' && hours.trim() ? parseHours(hours) : null;
  if (!p) return null;
  if (p.always) return { wf: 5, wm: 5, wa: 5, sa: 1, so: 1, sf: 1, nt: 1, sp: 1, h24: 1 };
  const open = (d, h, m) => openAt(p, at(d, h, m)).open === true;
  const days = (h, m) => [0, 1, 2, 3, 4].filter((d) => open(d, h, m)).length;
  return {
    wf: days(6, 30),
    wm: days(12, 30),
    wa: days(19, 30),
    sa: open(5, 12, 30) ? 1 : 0,
    so: open(6, 12, 30) ? 1 : 0,
    sf: open(6, 7, 30) ? 1 : 0,
    nt: [0, 1, 2, 3, 4, 5, 6].every((d) => open(d, 2, 30)) ? 1 : 0,
    sp: [0, 1, 2, 3, 4, 5, 6].filter((d) => open(d, 22, 0)).length >= 4 ? 1 : 0,
    h24: 0,
  };
}

const SHOP = { supermarket: 'Supermarkt', convenience: 'Laden', general: 'Laden', bakery: 'Bäckerei', kiosk: 'Kiosk', deli: 'Feinkost' };
const FOOD = { restaurant: 'Restaurant', cafe: 'Café', fast_food: 'Imbiss' };
const SLEEP = { hotel: 'Hotel', guest_house: 'Pension', hostel: 'Hostel', motel: 'Motel', camp_site: 'Camping', alpine_hut: 'Berghütte' };

/** How far beside the route (m) a place still counts as «near» (the first book's rule); further out it is marked «wide». */
const NEAR_M = { food: 1000, water: 500, sleep: 1600, bike: 1600 };

/** A place of the shared list (outside.js poisFrom) → a place of the book, or null for kinds the book does not keep. */
export function poiOfPlace(p, n) {
  let kind;
  let sub;
  let conf = 'ok';
  if (p.kind === 'shop') [kind, sub] = ['food', SHOP[p.sub] ?? 'Laden'];
  else if (p.kind === 'fuel') [kind, sub] = ['food', 'Tankstelle'];
  else if (p.kind === 'food') [kind, sub] = ['food', FOOD[p.sub] ?? 'Restaurant'];
  else if (p.kind === 'water') {
    [kind, sub] = ['water', p.sub === 'fountain' ? 'Brunnen' : p.sub === 'water_tap' ? 'Wasserstelle' : 'Brunnen'];
    conf = p.sub === 'drinking_water' ? 'ok' : 'mid';
  } else if (p.kind === 'sleep') [kind, sub] = ['sleep', SLEEP[p.sub] ?? 'Unterkunft'];
  else if (p.kind === 'shelter') [kind, sub] = ['sleep', 'Unterstand'];
  else if (p.kind === 'bike') [kind, sub] = ['bike', 'Velowerkstatt'];
  else if (p.kind === 'repair') [kind, sub] = ['bike', 'Pumpe'];
  else if (p.kind === 'station') [kind, sub] = ['other', 'Bahnhof (Ausstieg)'];
  else return null;
  if (![p.lat, p.lon, p.km].every(Number.isFinite)) return null;
  const off = Math.round(Math.max(0, Number(p.offKm) || 0) * 1000);
  const out = { n, kind, sub, name: p.name || '', lat: p.lat, lon: p.lon, km: round1(p.km), off, phone: p.phone || '', conf, src: p.src || 'osm' };
  if (p.hours) {
    out.hours = String(p.hours).slice(0, 120);
    const oh = slotsOf(p.hours);
    if (oh) out.oh = oh;
  } else if (kind !== 'water' && kind !== 'other') out.conf = 'mid';
  if (p.web) out.webs = String(p.web).replace(/^https?:\/\//, '').slice(0, 80);
  if (off > (NEAR_M[kind] ?? 1000)) out.w = 1;
  if (kind === 'sleep' && p.sub === 'hotel') {
    const stars = Number(p.stars) || 0;
    if (stars) out.st = stars;
    if (p.spa) out.spa = 1;
    out.lx = stars >= 4 || (p.spa && stars >= 3) ? 3 : stars === 3 || p.spa ? 2 : 1;
  }
  return out;
}

/* ---------- the book ---------- */

/**
 * The book from the route and the places found so far: `raw` (the shape of a book file) or null when the route has no length.
 * `auto` = { len, total, done: [section numbers], at } says how far the places are loaded (the pages show «n of m sections»).
 */
export function autoRaw({ route, pts = [], places = [], title = '', auto = null } = {}) {
  const h = heightLine(route);
  if (!h) return null;
  const pois = places.map((p, i) => poiOfPlace(p, i)).filter(Boolean).sort((a, b) => a.km - b.km);
  return {
    k0: 0,
    k1: round1(h.km),
    g0: 0,
    step: STEP,
    ele: h.ele,
    cum: h.cum,
    climbs: climbsOfRoute(h.profile),
    pois,
    rt: routeLine(pts, h.km),
    rtStep: RT_STEP,
    meta: { title, sectors: [], ...(auto ? { auto } : {}) },
  };
}

/** The checked book (the same check as for a file; a book without places is allowed here, the places follow). */
export const autoBook = (input) => {
  const raw = autoRaw(input);
  return raw ? bookOf(raw, { empty: true }) : null;
};

/** The sections of a route of `km` km: [{ n, a, b }] of about `len` km. */
export function sectionsOf(km, len = 40) {
  const total = Math.max(1, Math.ceil((Number(km) || 0) / len - 1e-9));
  const each = (Number(km) || 0) / total;
  return Array.from({ length: total }, (_, n) => ({ n, a: round1(n * each), b: round1((n + 1) * each) }));
}
