/**
 * «Strom-Bilanz» (Noah «1-5a» 01.01.2027): the two taps of the orange line in Packen, each with Undo (`offerDone`).
 * They change the trip only on a tap, never by themselves: a night with a socket, or an own power bank on the packing list.
 */
import { db } from '../db.js';
import { t, tn } from '../i18n.svelte.js';
import { touched, slotFor, addEntries } from '../trips.js';
import { offerDone } from '../ui/rename.svelte.js';

/** Plan one more night with a socket (trip.power.socketNights = n); Undo puts the values back. */
export async function planSocket(trip, n) {
  const before = trip.power ?? null;
  await db.trips.update(trip.id, touched({ power: { ...(before ?? {}), socketNights: n } }));
  offerDone(t('A socket is planned for one night.'), async () => {
    await db.trips.update(trip.id, touched({ power: before }));
    offerDone(t('Changed back.'));
  });
}

/** Put own items (power banks) on the packing list, not packed yet; Undo takes them off again. */
export async function addOwn(trip, list) {
  const before = trip.entries ?? [];
  let entries = before;
  for (const it of list) entries = addEntries(entries, [it.id], slotFor(it.defaultBag, trip.setup), { packed: false });
  await db.trips.update(trip.id, touched({ entries }));
  offerDone(tn(list.length, '{n} item is on the packing list.', '{n} items are on the packing list.'), async () => {
    await db.trips.update(trip.id, touched({ entries: before }));
    offerDone(t('Changed back.'));
  });
}
