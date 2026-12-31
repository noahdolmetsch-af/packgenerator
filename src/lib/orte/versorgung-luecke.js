/**
 * «Strecke ohne Versorgung» (Noah «4d» 29.12.2026, `docs/decisions/versorgung-luecke.md`): the stretches of a tour where you pass no
 * water, no open shop and no petrol station, and whether your bottles last through the longest one. ONE place that calculates it: the
 * card «Supplies along the route» (route/RoutePois.svelte) says it in words, the profile (map/ProfileStrip.svelte) draws the same
 * stretches in colour, so both always say the same.
 *
 * - A place to fill up is a fountain (kind water, always counts), a food shop (store) or a petrol station (fuel). A shop that is
 *   closed when you get there (opening hours against the planned arrival, orte/versorgung-karte.js openOnArrival) does not count;
 *   unknown opening hours count (the card says «maybe» elsewhere, here it is the optimistic reading, like «Nächstes Wasser» of the live map).
 *   Places to sit down (restaurant, café) do not count: Noah's words were water, shop, petrol station.
 * - The water you need on a stretch is the riding time of the stretch times the litres per hour of the fuel plan (fuel.js waterLh: your
 *   «cool» and «hot» values, more on steep climbing), at the usual 20 °C when no forecast is known. What you carry is the bottles of the
 *   fuel plan (bottles × litres, changeable per tour).
 * - state: ok = the bottles hold a quarter more than needed, tight = they just hold it, short = they do not.
 *
 * Pure, tested in tests/versorgung-luecke.test.js.
 */
import { waterLh, climbAlong, hoursAlong, valuesOf, fuelForTrip } from '../fuel.js';
import { openOnArrival } from './versorgung-karte.js';
import { DRY_MIN_KM } from '../map/profilkarte.js';

/** The kinds of places of the card that give you water or something to drink. */
export const FILL_KINDS = ['water', 'store', 'fuel'];

const r1 = (v) => Math.round(v * 10) / 10;
const r2 = (v) => Math.round(v * 100) / 100;

/**
 * The riding hours up to a km of a tour: a function km → hours (the sum of the fuel plan and the arrival time), or null without a route.
 * pace: paceOf of the pace setting (pack/tourpace.js).
 */
export function hoursToOf(trip, pace = null) {
  const route = trip?.route;
  const totalKm = Number(route?.km) || 0;
  if (!(totalKm > 0)) return null;
  return hoursAlong(pace, climbAlong(route.profile, totalKm, route.gainM));
}

/** The parts of [a, b] that are not in a hole (km without an answer): [[from, to], …]. */
function known(a, b, holes = []) {
  let parts = [[a, b]];
  for (const [h0, h1] of holes ?? []) {
    parts = parts.flatMap(([f, t]) => (h1 <= f || h0 >= t ? [[f, t]] : [[f, Math.min(t, h0)], [Math.max(f, h1), t]].filter(([x, y]) => y > x)));
  }
  return parts;
}

/**
 * The stretches without a place to fill up, by km: [{ fromKm, toKm, km, hours, needL, haveL, state }] for every stretch of at least
 * minKm (the start and the end of the tour are the edges), longest first. [] without a route, or without any place found yet (then the
 * card says «nothing found» and there is no stretch to name).
 *
 * items: the places of the card [{ kind, km, open }]; arrive(km) → ms or null (orte/versorgung-karte.js arrivalOf);
 * setting: the fuel setting; trip: for its own fuel numbers and its route; pace: paceOf of the pace setting.
 * holes: [[fromKm, toKm], …] the km the map service did not answer for (Noah 31.12.2026): nothing is known there, so a stretch that
 * touches a hole is cut at it and only the part that was asked and found empty stays (at least minKm long).
 */
export function supplyGaps({ items = [], trip, setting = null, pace = null, arrive = null, minKm = DRY_MIN_KM, holes = [] } = {}) {
  const totalKm = Number(trip?.route?.km) || 0;
  const hoursTo = hoursToOf(trip, pace);
  if (!(totalKm > 0) || !hoursTo) return [];
  const fills = (items ?? []).filter((p) => FILL_KINDS.includes(p?.kind) && Number.isFinite(p.km));
  if (!fills.length) return [];
  const usable = fills.filter((p) => p.kind === 'water' || openOnArrival(p, arrive)?.state !== 'closed');
  const v = valuesOf(fuelForTrip(setting, trip));
  const capL = r2(v.bottles * v.bottleL);
  const climbTo = climbAlong(trip.route.profile, totalKm, trip.route.gainM);
  const marks = [0, ...usable.map((p) => Math.min(totalKm, Math.max(0, p.km))), totalKm].sort((a, b) => a - b);
  const out = [];
  for (let i = 1; i < marks.length; i++) {
    const a = marks[i - 1];
    const b = marks[i];
    for (const [from, to] of known(a, b, holes)) {
      if (to - from < minKm) continue;
      const hours = Math.max(0, hoursTo(to) - hoursTo(from));
      const climbMh = hours > 0 ? (climbTo(to) - climbTo(from)) / hours : 0;
      const need = waterLh(v, null, climbMh) * hours;
      const state = capL >= need * 1.25 ? 'ok' : capL >= need ? 'tight' : 'short';
      out.push({ fromKm: r1(from), toKm: r1(to), km: r1(to - from), hours: r1(hours), needL: r1(need), haveL: r2(capL), state });
    }
  }
  return out.sort((x, y) => y.km - x.km || x.fromKm - y.fromKm);
}
