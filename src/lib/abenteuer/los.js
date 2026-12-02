/**
 * «Los»: one tap from a good day to a planned ride. The window lists what will be made, each part can be taken off, and
 * nothing is saved before «Anlegen». The parts:
 *   trip   a bike trip for the day with the packing list for the weather of the day (as «Ride today», dayride.js)
 *   remind a reminder the evening before (a to-do in «Merken», due on the ride day, shown the evening before at 18:00)
 *   dream  the dream it comes from is marked as planned (only when the ride comes from a dream)
 * Pure parts (vorschlag) and the writes (losAnlegen). Tested in tests/abenteuer-los.test.js.
 */
import { buildBikeTrip, freeTitle, lastBikeId, forecastPreset, homeOf, shortDate } from '../dayride.js';
import { ridesIntoDark } from '../blockplan.js';
import { rememberDomain, BIKEPACKING } from '../domains.js';
import { activeBikes } from '../bikeretire.js';
import { addTodo } from '../merkendb.js';
import { NO_WX } from '../quickstart.js';
import { DREAMS_KEY, storeOf as dreamStore } from '../dreams.js';
import { t } from '../i18n.svelte.js';

export const LOS_PARTS = ['trip', 'remind', 'dream'];

/** Riding hours of the window, in half hours, between 1.5 and 6. */
export const hoursOf = (minutes) => Math.min(6, Math.max(1.5, Math.floor((Number(minutes) || 0) / 30) / 2));

/** The name of the ride from what the day is good for. */
export const labelOf = (lage, traum = null) => traum?.title || (lage?.kind === 'nebel' ? t('Fog sea ride|abenteuer') : t('Adventure ride|abenteuer'));
export const nameOf = (lage, traum, trips = []) => freeTitle(`${labelOf(lage, traum)} ${shortDate(lage?.day)}`.trim(), trips);

/**
 * What «Los» would make → { day, title, hours, bike, wx, wxFrom, parts: [{ key, on }] } or null without a bike.
 * lage: one day of the strip (with kind); traum: the dream it comes from (or null).
 */
export function vorschlag({ lage, traum = null, trips = [], bikes = [], forecast = null }) {
  const list = activeBikes(bikes);
  const bike = list.find((b) => b.id === lastBikeId(trips, list, lage.day)) ?? null;
  if (!bike) return null;
  const fwx = forecast ? forecastPreset(forecast, lage.day) : null;
  return {
    day: lage.day,
    title: nameOf(lage, traum, trips),
    hours: hoursOf(lage.window?.minutes),
    bike,
    wx: fwx ?? { ...NO_WX },
    wxFrom: fwx ? 'forecast' : null,
    parts: [{ key: 'trip', on: true }, { key: 'remind', on: true }, ...(traum ? [{ key: 'dream', on: true }] : [])],
  };
}

/**
 * Makes the chosen parts only. sel: the keys that are on (['trip', 'remind', 'dream']); `plan` as vorschlag() gave it, with a name the user may have changed.
 * → { trip (or null), undo } ; undo takes everything back that was made. The dream is linked to the trip, so it needs the trip part.
 */
export async function losAnlegen(db, { plan, sel, traum = null, trips = [], items = [], now = new Date() }) {
  const on = new Set(sel);
  const undos = [];
  let trip = null;
  if (on.has('trip')) {
    const home = homeOf((await db.settings.get('homePlace'))?.value);
    const readyStandard = (await db.settings.get('readyStandard'))?.value ?? null;
    const dark = ridesIntoDark({ startDate: plan.day, days: 1, hours: plan.hours }, home);
    const fields = { hours: plan.hours, overnight: 'none', cook: false, wx: plan.wx, event: false, dark, ...(plan.wxFrom ? { wxFrom: plan.wxFrom } : {}) };
    trip = buildBikeTrip({ draft: { title: plan.title, startDate: plan.day, days: 1 }, bike: plan.bike, start: 'standard', trips, items, readyStandard, fields }, now.getTime());
    await db.trips.put(trip);
    rememberDomain(BIKEPACKING);
    undos.push(() => db.trips.delete(trip.id));
  }
  if (on.has('remind')) {
    const r = await addTodo(db, { text: t('Tomorrow: {name}', { name: plan.title }), due: plan.day, remind: { at: '18:00', before: 1 }, area: 'trips' }, { now: now.getTime() });
    if (r) undos.push(r.undo);
  }
  if (trip && on.has('dream') && traum?.id) {
    const before = (await db.settings.get(DREAMS_KEY))?.value;
    const st = dreamStore(before);
    await db.settings.put({ key: DREAMS_KEY, value: { ...st, dreams: st.dreams.map((d) => (d.id === traum.id ? { ...d, tripId: trip.id } : d)) } });
    undos.push(() => db.settings.put({ key: DREAMS_KEY, value: before }));
  }
  return { trip, undo: async () => { for (const u of [...undos].reverse()) await u(); } };
}
