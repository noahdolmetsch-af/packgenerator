/**
 * «Favoriten besser sichtbar» (Noah «4a» 13.12.2026): what the page «Favoriten» needs for the live line of a favourite tour, packing page or bike
 * («In 5 days · 12 of 20 packed», «Chain in 80 km»), the same context Heute hands to favlive.js. Read once per change inside a `liveQuery`.
 */
import { db } from '../db.js';
import { readAll } from '../sharedread.js';
import { sortBikes } from '../bikes.js';
import { activeBikes } from '../bikeretire.js';
import { withVisits } from '../workshop.js';
import { homeTrips, packedOf } from '../home/heute.js';
import { nextTrip } from '../debrief.js';
import { nameOf } from '../i18n.svelte.js';
import { localDay } from '../localday.js';

export async function readFavLive(today = localDay()) {
  const [allTrips, items, bikes, visits] = await Promise.all([readAll(db, 'trips'), db.items.toArray(), db.bikes.toArray(), readAll(db, 'visits')]);
  const next = nextTrip(homeTrips(allTrips), today);
  const itemsById = Object.fromEntries(items.map((i) => [i.id, i]));
  return {
    packed: packedOf(next, itemsById, nameOf),
    packedId: next?.id ?? null,
    trips: allTrips.map((x) => ({ id: x.id, startDate: x.startDate, days: x.days })),
    bikes: activeBikes(sortBikes(bikes).map((b) => withVisits(b, visits))),
    visits,
    today,
  };
}
