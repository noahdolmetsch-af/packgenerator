/**
 * «Nicht gemacht» (Noah 23.12.2026 «1d 2a 3a 4a», Thread «Erledigtes als «nicht gemacht» markieren»): one way to say «this did not happen»
 * for everything that counts as done, from the one verb of the ⋯ menu (ui/itemverbs.js `notdone`).
 *
 *   a tick (by hand, from the plan, Strava, the watch)  → the tick goes (flowLog), its km and its tick in the weekly plan with it;
 *                                                         the unit stays in the plan and counts as open («6 von 12», not «6 von 11»);
 *   a tour or trip (ridden, rated)                      → «Nicht gefahren» (trip.skipped): it counts nowhere (trips/nichtgefahren.js).
 *
 * Both come back with «Rückgängig». A Strava tick or a tick of the watch that goes this way never comes back by itself (strava.ticked and
 * fitbit.ticked keep its id, see stravaticks.js and flow/uhrquelle.js `declinedIds`); the recording itself stays in the data.
 * Nothing new is stored: it is the delete of a tick and the field `skipped` of a trip, both known before.
 */
import { db } from '../db.js';
import { normAct } from '../flow.js';
import { localDay } from '../localday.js';
import { removeTickKm, restoreTickKm } from './velokmdb.js';
import { isUnitEntry, weekOfEntry, setUnitTick } from './unitdone.js';
import { putEntry, dayEntries } from '../flowdb.js';
import { undoTick, toast, actName } from './ui.svelte.js';
import { HANDLED_KEY as WATCH_HANDLED, withHandled, idOf } from './fitbittraining.js';
import { t } from '../i18n.svelte.js';

/** The name for the message: the activity's name, or a calm word when the activity is gone. */
async function nameOf(actId, act) {
  try {
    const a = act ?? (await db.flowActs.get(actId));
    return a ? actName(normAct(a)) : t('Activity that no longer exists');
  } catch {
    return t('Activity that no longer exists');
  }
}

/**
 * Take the given ticks (flowLog entries) back as «not done». One message with one Undo for all of them.
 * entries: the entries; act: the activity when the place has it (else it is read);
 * also: { name, run, revert } a second change that goes with it (a Strava activity or a workout of the watch that stays in the data but counts nowhere).
 * → true when something was taken back.
 */
export async function notDone(entries, { act = null, today = localDay(), also = null } = {}) {
  const gone = [];
  for (const e of (entries ?? []).filter((x) => x?.id)) {
    const kmGone = e.kmId ? await removeTickKm(db, e.id) : []; // the km typed for this tick go with it
    if (!(await undoTick(e.id))) {
      if (kmGone.length) await restoreTickKm(db, e.id, kmGone);
      continue;
    }
    // «Plan zuerst» (T4): a tick that came from a unit of the weekly plan also takes the tick in the plan back
    const unit = isUnitEntry(e) ? { monday: weekOfEntry(e), id: e.unit } : null;
    if (unit) await setUnitTick(db, { ...unit, on: false, today });
    gone.push({ e, kmGone, unit });
  }
  const changed = also ? await also.run() : false;
  if (!gone.length && !changed) return false;
  const name = also?.name || (await nameOf(gone[0]?.e.actId, act));
  const text = gone.length > 1 ? t('{name} · {n} marked «not done»', { name, n: gone.length }) : t('{name} · marked «not done»', { name });
  toast(text, async () => {
    for (const g of gone) {
      await putEntry(db, g.e);
      if (g.kmGone.length) await restoreTickKm(db, g.e.id, g.kmGone);
      if (g.unit) await setUnitTick(db, { ...g.unit, on: true, today: g.e.day });
    }
    if (changed) await also.revert();
  });
  return true;
}

/** All ticks of one activity on one day as «not done» (the chip of a day in the week). → true when a tick went. */
export async function notDoneDay(actId, day, opts = {}) {
  const list = await dayEntries(db, actId, day);
  if (!list.length) {
    // the day counts because of a tour (flow.js `trip:<day>`, never saved as a tick): say where it is taken back
    toast(t('This one comes from a tour. Mark the tour as «not ridden» (Tours › Rides, ⋯).'));
    return false;
  }
  return notDone(list, opts);
}

/**
 * A Strava activity as «not done»: its tick goes and the activity gets `notDone` (it counts nowhere, the recording stays in the data).
 * The tick never comes back by itself (strava.ticked keeps the id).
 */
export async function notDoneStrava(id, { name = '' } = {}) {
  const sid = String(id);
  const ticks = (await db.flowLog.toArray()).filter((e) => e.stravaId != null && String(e.stravaId) === sid);
  const row = await db.activities.get(sid);
  return notDone(ticks, {
    also: {
      name: name || row?.name || '',
      run: async () => {
        if (!row || row.notDone) return false;
        await db.activities.update(sid, { notDone: true });
        return true;
      },
      revert: () => db.activities.update(sid, { notDone: false }),
    },
  });
}

/** A workout of the watch as «not done»: its tick goes (if it has one) and its id is «handled» without a tick, so it counts nowhere (flow/uhrquelle.js declinedIds). */
export async function notDoneWatch(id, { name = '' } = {}) {
  const wid = String(id);
  const before = (await db.settings.get(WATCH_HANDLED))?.value ?? [];
  const ticks = await db.flowLog.where('id').equals(wid).toArray();
  return notDone(ticks, {
    also: {
      name,
      run: async () => {
        if (before.map(String).includes(wid)) return false;
        await db.settings.put({ key: WATCH_HANDLED, value: withHandled(before, [wid]) });
        return true;
      },
      revert: () => db.settings.put({ key: WATCH_HANDLED, value: before }),
    },
  });
}

/** One row of the list of finished activities (flow/abgeschlossen.js: a tick, a workout of the watch or a Strava activity) as «not done». */
export function notDoneRow(row, opts = {}) {
  if (!row) return Promise.resolve(false);
  if (row.fromTick) return db.flowLog.get(row.id).then((e) => notDone(e ? [e] : [], opts));
  if (row.fromWatch) {
    const [day, start] = String(row.id).slice(6).split('|'); // «watch|date|start|type» (uhreinheiten.js): the id of its tick and of «Zählen?» is made from day and start
    return notDoneWatch(idOf(day, { start }), { name: row.name });
  }
  return notDoneStrava(row.id, { name: row.name });
}
