/**
 * «Routenbuch» (Noah 12.12.2026, Hope1000-Routenbuch in die App, `docs/decisions/routenbuch.md`): the places of ONE
 * race (the shared list `race-poi:<id>`, `orte/strecke.js`) seen by kilometre: the next food, water and beds from a
 * kilometre, the next comfort hotels for the moment you are too tired, and how dense the supply is.
 *
 * Pure functions (tests/routenbuch.test.js). A place is { id, kind, sub, name, km, offKm, hours, phone, web, stars, spa }.
 * The list is already along the route; nothing here asks the network.
 */

/** A stop is one place even when several businesses stand there (km along the route). */
export const GAP_KM = { food: 1.5, sleep: 2, water: 0.3 };

/** The group a place belongs to in the book, or null. Roofs («shelter») are no beds here. */
export function groupOf(p) {
  if (p.kind === 'shop' || p.kind === 'food' || p.kind === 'fuel') return 'food';
  if (p.kind === 'water') return 'water';
  if (p.kind === 'sleep') return 'sleep';
  return null;
}

const WEIGHT = { supermarket: 3, convenience: 3, bakery: 3, general: 2.5, deli: 2, restaurant: 2, cafe: 2, fast_food: 1.8, fuel: 2, kiosk: 1.8 };
/** How good a place is as the lead of its stop: type, a little for known hours, minus the detour. */
export function leadScore(p) {
  const w = WEIGHT[p.sub] ?? (p.kind === 'fuel' ? 2 : 1);
  return w + (p.hours ? 0.3 : 0) - (Number(p.offKm) || 0);
}

/** The stops of a group by km: neighbours within GAP_KM[group] are one stop; `lead` is the best place, `m` all of them. */
export function stopsOf(pois = [], group) {
  const list = pois.filter((p) => groupOf(p) === group && Number.isFinite(p.km)).sort((a, b) => a.km - b.km);
  const out = [];
  let cur = null;
  for (const p of list) {
    if (cur && p.km - cur.last <= GAP_KM[group]) {
      cur.m.push(p);
      cur.last = p.km;
    } else {
      cur = { m: [p], last: p.km };
      out.push(cur);
    }
  }
  for (const s of out) {
    s.m.sort((a, b) => leadScore(b) - leadScore(a));
    s.lead = s.m[0];
    s.km = Math.min(...s.m.map((x) => x.km));
  }
  return out;
}

/** The next `n` stops at or after `km`. */
export const stopsAhead = (stops, km, n) => stops.filter((s) => s.km >= km - 0.05).slice(0, n);

/** The detour to a place and back, in km (the way is there and back again). */
export const detourKm = (p) => Math.round(2 * (Number(p.offKm) || 0) * 10) / 10;

/** A hint from the name: spa, wellness, resort, castle … Only a hint, never a fact. */
const SPA_WORDS = /\bspa\b|wellness|therme|resort|kurhaus|\bgrand\b|palace|schloss|castle|relais|boutique|\broyal\b|majestic|park[ -]?hotel/i;
export const spaHint = (p) => Boolean(p.spa) || SPA_WORDS.test(String(p.name ?? ''));

/**
 * The comfort of a place to sleep: 3 = luxury suspected (4 or 5 stars, or a spa hint without a low star count),
 * 2 = comfort (3 stars, or a hotel with its own website), 1 = simpler (guest house or motel, a bed and nothing more),
 * 0 = not a hotel (hut, camp site, hostel). OSM knows the stars of only about one hotel in five: a hint, not a verdict.
 */
export function comfortTier(p) {
  if (p.kind !== 'sleep') return 0;
  const stars = Number(p.stars) || 0;
  if (p.sub === 'hotel') {
    if (stars >= 4 || (spaHint(p) && (stars === 0 || stars >= 3))) return 3;
    if (stars === 3 || p.web) return 2;
    return 1;
  }
  if (p.sub === 'guest_house' || p.sub === 'motel') return 1;
  return 0;
}

/** Hotels of comfort 2 and 3 by km, with a detour of at most `maxOffKm`. */
export const comfortList = (pois = [], maxOffKm = 3) =>
  pois.filter((p) => comfortTier(p) >= 2 && (Number(p.offKm) || 0) <= maxOffKm).sort((a, b) => a.km - b.km);

/**
 * The comfort hotels to show at `km`: the next `n` of comfort 2 and 3; when fewer than 3 lie in the next 40 km,
 * simpler places (comfort 1) fill up to 3 so that a tired person always sees a bed. Each result carries `tier`.
 */
export function comfortAhead(pois = [], km, n = 4, maxOffKm = 3) {
  const best = comfortList(pois, maxOffKm).filter((p) => p.km >= km - 0.05).slice(0, n);
  const near = best.filter((p) => p.km <= km + 40).length;
  let all = best;
  if (near < 3) {
    const simple = pois
      .filter((p) => comfortTier(p) === 1 && (Number(p.offKm) || 0) <= maxOffKm && p.km >= km - 0.05 && p.km <= km + 40)
      .sort((a, b) => a.km - b.km)
      .slice(0, 3 - near);
    all = [...best, ...simple].sort((a, b) => a.km - b.km);
  }
  return all.map((p) => ({ ...p, tier: comfortTier(p) }));
}

/** Share of the kilometres (0 to 100) from which at least `n` of `items` (with a km) lie within the next `within` km. */
export function coverage(items = [], n, within, totalKm, step = 1) {
  if (!(totalKm > 0)) return 0;
  const kms = items.map((x) => x.km).sort((a, b) => a - b);
  let ok = 0;
  let all = 0;
  let from = 0;
  for (let km = 0; km <= totalKm; km += step) {
    all++;
    while (from < kms.length && kms[from] < km) from++;
    let to = from;
    while (to < kms.length && kms[to] <= km + within) to++;
    if (to - from >= n) ok++;
  }
  return Math.round((100 * ok) / all);
}

/** The longest stretches without a stop (at least `minKm` long), longest first: [{ from, to, len }]. */
export function longestGaps(items = [], totalKm, minKm = 10, max = 5) {
  const kms = [...items.map((x) => x.km), totalKm].sort((a, b) => a - b);
  const out = [];
  let prev = 0;
  for (const k of kms) {
    if (k - prev >= minKm) out.push({ from: prev, to: k, len: k - prev });
    prev = k;
  }
  return out.sort((a, b) => b.len - a.len).slice(0, max);
}

/** The numbers of «Supply at a glance» for one race. */
export function supplyOf(pois = [], totalKm) {
  const food = stopsOf(pois, 'food');
  const water = stopsOf(pois, 'water');
  const sleep = stopsOf(pois, 'sleep');
  const comfort = comfortList(pois);
  return {
    food: coverage(food, 1, 10, totalKm),
    water: coverage(water, 1, 10, totalKm),
    sleep: coverage(sleep, 1, 10, totalKm),
    comfort: coverage(comfort, 3, 50, totalKm),
    foodGaps: longestGaps(food, totalKm, 10, 3),
    waterGaps: longestGaps(water, totalKm, 10, 3),
    comfortGaps: longestGaps(comfort, totalKm, 30, 3),
  };
}
