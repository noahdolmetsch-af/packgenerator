/**
 * «Nacht auf der Tour» (Noah «5d» 29.12.2026, `docs/decisions/versorgung-nacht.md`): the card «Supplies along the route» shows a chip
 * «24 h offen» when your plan puts you on the road at night, and the map and the profile mark the places that are closed when you get
 * there. Pure parts, tested in tests/versorgung-nacht.test.js; the arrival is the one of orte/versorgung-karte.js (arrivalOf).
 *
 * - 24 h: the opening hours say «24/7» (or every day 00:00-24:00); that is how petrol stations and some kiosks are found.
 * - Night: from 22:00 to 06:00 of the local clock at the place (the same hours as «Open at night» of the live map's search).
 * - Closed when you get there: the same answer as the row of the card (openOnArrival state 'closed').
 */
import { openOnArrival } from './versorgung-karte.js';

/** First and last hour of the night: from NIGHT_FROM o'clock to NIGHT_TO o'clock the next morning. */
export const NIGHT_FROM = 22;
export const NIGHT_TO = 6;

/** Are the opening hours «open day and night»? Only the plain forms count; anything with a day list or months is not 24 h. */
export function is24h(hours) {
  const s = String(hours ?? '').trim().replace(/\s+/g, ' ');
  return /^24\/7$/i.test(s) || /^(?:Mo-Su )?00:00-24:00$/i.test(s);
}

/** Is a moment (ms) in the night of the local clock? */
export function isNightMs(ms) {
  if (!Number.isFinite(ms)) return false;
  const h = new Date(ms).getHours();
  return h >= NIGHT_FROM || h < NIGHT_TO;
}

/** Does the plan put you on the road at night? arrive(km) → ms or null (versorgung-karte.js arrivalOf); samples every 5 km and the end. */
export function ridesAtNight(arrive, totalKm) {
  if (typeof arrive !== 'function' || !(totalKm > 0)) return false;
  for (let km = 0; km < totalKm; km += 5) if (isNightMs(arrive(km))) return true;
  return isNightMs(arrive(totalKm));
}

/** The ids of the places that are closed when you get there (a Set of the card's place ids). */
export function shutIds(items = [], arrive = null) {
  const out = new Set();
  if (typeof arrive !== 'function') return out;
  for (const p of items ?? []) if (openOnArrival(p, arrive)?.state === 'closed') out.add(String(p.id));
  return out;
}
