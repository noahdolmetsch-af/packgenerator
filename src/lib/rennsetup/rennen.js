/**
 * «Setup für mein Rennen» (Noah «3a» 01.01.2027, Paket 2): a setup can be tied to one of your races (a trip that is a race). The race page then
 * shows one quiet line: «Setup von Mia: you miss 3 of 12 parts». The tie is the field `tripId` of the setup (a «Vorbild» in `rigLinks`).
 * Pure. Tested in tests/rennsetup-mehr.test.js.
 */
import { teileOf, matchGear } from './teile.js';

/** The setups with parts that are tied to this race. */
export const setupsOfRace = (links, tripId) => (links ?? []).filter((l) => l.kind !== 'race' && l.tripId && l.tripId === tripId && teileOf(l).length);

/** For the line on the race page: { link, n, have, wish, missing } (counts). */
export function setupStand(link, items) {
  const m = matchGear(teileOf(link), items);
  return { link, n: teileOf(link).length, have: m.have.length, wish: m.wish.length, missing: m.missing.length };
}

/** The same setup with another race (or none). */
export const withRace = (link, tripId) => ({ ...link, tripId: tripId || null });
