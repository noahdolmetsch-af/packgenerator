// «Fürs nächste Mal» (Impeccable Notizen Idee A, Noah «alle drei» 01.01.2027): a note marked for next time comes back
// where it helps: when you pack a similar tour, and in the care of its bike. Pure; the window and the two places read it.
import { isKept } from '../notebook.js';
import { domainOf } from '../domains.js';

/** A note that waits for next time: kept, marked, and not yet ticked off. */
export const isNext = (n) => isKept(n) && n.next === true && !n.nextDone;

/** The trips a note belongs to: its own tripId, and the tours it is linked to. */
export const tripsOfNote = (n) => [...new Set([n.tripId, ...(n.links ?? []).filter((l) => l?.kind === 'trip').map((l) => l.ref)].filter(Boolean))];

/** What the note is marked «for»: 'bike', 'trip' or '' (no bond yet: it shows nowhere but in its own list). */
export const bondOf = (n) => (n.bikeId ? 'bike' : tripsOfNote(n).length ? 'trip' : '');

const newest = (a, b) => String(b.editedAt ?? b.at ?? '').localeCompare(String(a.editedAt ?? a.at ?? ''));

/**
 * The notes for the packing list of `trip`: marked for the bike of this trip, or belonging to another tour of the same
 * kind (the same rule as «Most forgotten»: domainOf). A note of this very trip does not come back for itself.
 */
export function nextForTrip(notes, trip, trips = [], max = 5) {
  if (!trip) return [];
  const byId = new Map(trips.map((x) => [x.id, x]));
  const kind = domainOf(trip);
  return (notes ?? [])
    .filter(isNext)
    .filter((n) => !tripsOfNote(n).includes(trip.id))
    .filter((n) => (n.bikeId && n.bikeId === trip.bikeId) || tripsOfNote(n).some((id) => byId.has(id) && domainOf(byId.get(id)) === kind))
    .sort(newest)
    .slice(0, max);
}

/** The notes for the care of `bike`: marked for it, or belonging to a tour that was ridden on it. */
export function nextForBike(notes, bike, trips = [], max = 5) {
  if (!bike) return [];
  const byId = new Map(trips.map((x) => [x.id, x]));
  return (notes ?? [])
    .filter(isNext)
    .filter((n) => n.bikeId === bike.id || (!n.bikeId && tripsOfNote(n).some((id) => byId.get(id)?.bikeId === bike.id)))
    .sort(newest)
    .slice(0, max);
}
