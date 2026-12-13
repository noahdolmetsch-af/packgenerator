/**
 * «Favoriten besser sichtbar» (Noah «1-5a» 13.12.2026): open a favourite from anywhere (the page «Favoriten», the sidebar, the sheet of the phone).
 * The same steps as the tap on the page always had: count the use on this device (usage.js, it ranks «Often used»), then go to the page, the window or
 * the spot of the function (goFeature) or to the address of a view.
 */
import { db } from '../db.js';
import { FEATURE } from '../features.js';
import { goFeature, runOf } from '../know/featureRun.js';
import { glowFeature } from './findcard.js';
import { USAGE_KEYS, cleanUsage, usePin } from './usage.js';
import { deviceKind } from './quicklinks.js';
import { localDay } from '../localday.js';

export async function openPin(p) {
  try {
    const key = USAGE_KEYS[deviceKind()];
    const u = cleanUsage((await db.settings.get(key))?.value);
    await db.settings.put({ key, value: JSON.parse(JSON.stringify(usePin(u, p.id, localDay()))) });
  } catch {
    /* counting is a nicety: opening never waits for it */
  }
  if (!p.feature) {
    location.hash = p.href;
    return;
  }
  const f = FEATURE[p.feature];
  if (!f) return;
  let bikeId = null;
  try {
    bikeId = (await db.bikes.toCollection().first())?.id ?? null;
  } catch {
    /* no bike yet */
  }
  goFeature(f, { bikeId });
  if (!runOf(f)) glowFeature(f.id); // an action (a window, a trip) has no card to light up
}
