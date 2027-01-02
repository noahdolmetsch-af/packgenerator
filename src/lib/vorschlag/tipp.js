/**
 * «Vorschlag des Tages»: the trip tip of the day (Noah «beides ja jetzt» 02.01.2027). The tips of Touren › Träume (`neuland/tipps.js`) need the whole Neuland
 * calculation (your rides against passes, lakes and municipalities). It is made here ONCE A DAY at rest (after the first paint, never at the start of Heute)
 * and only the one place that fits is kept in db.meta (`TIPP_KEY`, read by `rechnen.js tippOf`). Needs the database and the app's own data, so it is
 * not tested in tests/vorschlag-tag.test.js; the walk is tests/e2e/vorschlag-des-tages.spec.js.
 */
import { tripTips, freeTime, startHours, TIP_KINDS } from '../neuland/tipps.js';
import { TIPP_KEY } from './rechnen.js';

/**
 * Makes and keeps the tip for `today` from `home` ({ lat, lon }). events: the calendar copy (or null); nowIso: the time now (the free time starts then).
 * → the kept value { day, home, hours, tip }.
 */
export async function buildTipp(db, { today, home, events = null, nowIso = new Date().toISOString() }) {
  const { readRaw, computeFrom } = await import('../neuland/store.js'); // the big part loads only now
  const raw = await readRaw(db);
  const { collections } = await computeFrom(raw, { today, only: TIP_KINDS });
  const free = events?.length ? freeTime(events, today, nowIso) : null;
  const hours = startHours(free);
  const tip = tripTips(collections, home, { hours, n: 1 })[0] ?? null;
  const value = { day: today, home: [Number(home.lat), Number(home.lon)], hours, tip: tip ? { id: tip.id, cid: tip.cid, name: tip.name, roundKm: tip.roundKm, level: tip.level } : null };
  await db.meta.put({ key: TIPP_KEY, value });
  return value;
}
