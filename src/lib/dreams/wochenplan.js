/**
 * «Vorschläge in den Wochenplan übernehmen» (Noah 06.12.2026 «1a 2b 3b»): the dream that fits this week is planned from the page Woche (WeekDreams.svelte).
 * The window «Plan the tour» (dreams/PlanSheet.svelte) gives name, start, days and bike; this makes the trip as Touren › Träume does (newTrip, fromDream),
 * the dream remembers its trip, and one Undo (8 seconds) takes both back. Nothing is made before the window is confirmed.
 */
import { db } from '../db.js';
import { DREAMS_KEY, storeOf } from '../dreams.js';
import { newTrip } from '../trips.js';
import { offerDone } from '../ui/rename.svelte.js';
import { t } from '../i18n.svelte.js';

const putStore = (value) => db.settings.put({ key: DREAMS_KEY, value: JSON.parse(JSON.stringify(value)) });

/** store: the stored dreams (raw); day: (iso) => the day as the page writes it. Returns the new trip or null (the dream is gone). */
export async function planDreamTrip({ store: raw, dreamId, name, start, days, bike, day = (d) => d }) {
  const store = storeOf(raw);
  const dream = store.dreams.find((d) => d.id === dreamId);
  if (!dream) return null;
  const [all, items] = await Promise.all([db.trips.toArray(), db.items.toArray()]);
  const trip = { ...newTrip({ title: name, startDate: start, days, bike }, all, items), idea: !start, fromDream: dream.id, ...(dream.url ? { note: `${dream.title} ${dream.url}` } : {}) };
  await db.trips.put(trip);
  await putStore({ dreams: store.dreams.map((d) => (d.id === dream.id ? { ...d, tripId: trip.id } : d)), kinds: store.kinds });
  offerDone(start ? t('«{name}» planned for {day}.', { name: trip.title, day: day(start) }) : t('Planned as a trip'), async () => {
    await db.trips.delete(trip.id);
    await putStore({ dreams: store.dreams, kinds: store.kinds });
  });
  return trip;
}
