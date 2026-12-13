/**
 * «Der Rückblick lehrt die Vorschläge» (Noah 12.12.2026 «1-5a», idea 1): what you rated high in the debrief of a tour becomes
 * a taste of the suggestions. Only what the app already keeps is read (the four joy scales of the debrief, `freude.js`, the trip
 * and its tour); nothing new is stored and nothing leaves the device. Every trait says how many tours stand behind it.
 *
 * A tour «pleased» when the mean of its answered joy scales is 4 or more. From at least MIN_LIKED such tours two traits are read:
 *   km     the middle half of their lengths, rounded to 5 km («40 to 60 km»), and
 *   trail  single trail (the median share of their ground is 40 % or more, the app's own bar for «trail»).
 * A tour that matches a trait gets the line «Because single trail and 40 to 60 km pleased you». Pure, tested in tests/geschmack.test.js.
 */
import { joyOf, JOY_KEYS } from '../freude.js';

export const LIKED_MEAN = 4; // a tour pleased from this mean of its joy scales
export const MIN_LIKED = 3; // fewer pleasing tours say too little
export const TRAIL_PCT = 40; // the app's bar for «single trail» (regeln.js artsOf)

const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const median = (a) => {
  const s = [...a].sort((x, y) => x - y);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};
/** The value at the share q (0…1) of a list, between neighbours. */
const quantile = (a, q) => {
  const s = [...a].sort((x, y) => x - y);
  const p = (s.length - 1) * q;
  const lo = Math.floor(p);
  return s[lo] + (s[Math.min(lo + 1, s.length - 1)] - s[lo]) * (p - lo);
};
const to5 = (x) => Math.round(x / 5) * 5;

/** How much a debrief pleased: the mean of its answered joy scales, or null without an answer. */
export function pleasure(debrief) {
  const j = joyOf(debrief);
  const v = JOY_KEYS.map((k) => j[k]).filter((x) => x != null);
  return v.length ? mean(v) : null;
}

/**
 * The taste: { n (tours that pleased), km: { from, to, n } | null, trail: { pct, n } | null } or null while fewer than MIN_LIKED tours pleased.
 * `debriefs` are the debriefs, `trips` the trips (the tour of a trip is `fromTour`, its length the route or the debrief km), `tours` the suggestions.
 */
export function tasteOf({ debriefs = [], trips = [], tours = [] } = {}) {
  const tripOf = new Map(trips.map((x) => [x.id, x]));
  const tourOf = new Map(tours.map((x) => [x.id, x]));
  const liked = [];
  for (const d of debriefs) {
    const p = pleasure(d);
    if (p == null || p < LIKED_MEAN) continue;
    const trip = tripOf.get(d.tripId);
    const tour = trip?.fromTour ? tourOf.get(trip.fromTour) : null;
    const km = Number(trip?.route?.km ?? d.km ?? tour?.km) || null;
    liked.push({ km, single: tour && Number.isFinite(tour.single) ? tour.single : null });
  }
  if (liked.length < MIN_LIKED) return null;
  const kms = liked.map((x) => x.km).filter((x) => x != null && x >= 5);
  let km = null;
  if (kms.length >= MIN_LIKED) {
    let from = to5(quantile(kms, 0.25));
    let to = to5(quantile(kms, 0.75));
    if (to - from < 10) {
      const mid = to5(median(kms));
      from = Math.max(5, mid - 5);
      to = mid + 5;
    }
    km = { from, to, n: kms.length };
  }
  const singles = liked.map((x) => x.single).filter((x) => x != null);
  const pct = singles.length >= MIN_LIKED ? median(singles) : null;
  const trail = pct != null && pct >= TRAIL_PCT ? { pct: Math.round(pct), n: singles.length } : null;
  if (!km && !trail) return null;
  return { n: liked.length, km, trail };
}

/** Which traits of the taste a tour has: { km, trail, score } (score = how many). */
export function tasteMatch(tour, taste) {
  if (!taste || !tour) return { km: false, trail: false, score: 0 };
  const km = !!taste.km && tour.km >= taste.km.from && tour.km <= taste.km.to;
  const trail = !!taste.trail && (tour.single ?? 0) >= TRAIL_PCT;
  return { km, trail, score: (km ? 1 : 0) + (trail ? 1 : 0) };
}

/** The tours with the most traits first; tours with the same score keep their order. Never changes the list it gets. */
export function tasteSort(tours = [], taste) {
  return tours.map((x, i) => [x, tasteMatch(x, taste).score, i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map((e) => e[0]);
}
