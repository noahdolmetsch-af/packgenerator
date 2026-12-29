/**
 * UI-Test 26.10.2026 T7 (G4-01): bags and bottle cages are counted apart, the same way in the bike's head,
 * on Setup and on «Mein Setup»: «1 bag, 2 bottle cages». Bottle cages are weighed with the bike
 * (bikes.js ON_BIKE_SLOTS), so the weight beside the words is the bags' weight only.
 * Noah 29.12.2026: a cage is no bag in any count of the app («keyWords»); Packen counts only the contents.
 */
import { t, tn } from '../i18n.svelte.js';
import { onBikeSlot } from '../bikes.js';

/** «1 bag, 2 bottle cages» / «3 bags» / «2 bottle cages»; bagCount counts the cages too (bikes.js bikeSetup). */
export function bagWords(bagCount, cageCount = 0) {
  const bags = bagCount - cageCount;
  if (!cageCount) return tn(bags, '{n} bag', '{n} bags');
  const cages = tn(cageCount, '{n} bottle cage', '{n} bottle cages');
  return bags ? `${tn(bags, '{n} bag', '{n} bags')}, ${cages}` : cages;
}

/**
 * Noah 29.12.2026: a bottle cage is never counted as a bag. Counts the bags and the cages of a list of places
 * (their keys) and says them apart: «1 bag, 2 bottle cages». The places of a trip that are no bags at all
 * (on you, mounted on the bike) are left out by the caller, see `bagKeys`.
 */
export const keyWords = (keys = []) => bagWords(keys.length, keys.filter(onBikeSlot).length);

/** The keys of the places that are bags or cages: not «on you» («body»), not «mounted on the bike». */
export const bagKeys = (keys = []) => keys.filter((k) => k !== 'body' && k !== 'mounted');
