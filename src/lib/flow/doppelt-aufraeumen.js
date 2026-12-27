/**
 * «Nichts doppelt» (Noah «1a 2a» 16.12.2026, Thread «Doppelte Einträge in Aktivitäten entfernen», `docs/decisions/aktivitaeten-nicht-doppelt.md`):
 * two kinds of double that already sit in the data are tidied up, quietly, after every Strava round (stravaticks.js applyTicks).
 *
 *   1. A tick the Fitbit watch made itself (`via: 'fitbit'`) whose session is a Strava activity too (the rule of dieselbe.js, the same one the list of
 *      Training › Aktivitäten uses, `watchTickCovered`) goes, when that Strava activity has its own tick. The feeling the person gave goes to the Strava tick.
 *   2. The same ride that Strava holds twice (a Zwift ride and the recording of the Garmin next to it, a run uploaded twice): the starts lie at most
 *      DOUBLE_START_MIN minutes apart, the sport family is the same and the moving time differs by at most DOUBLE_LEN. The Zwift ride stays (it has the name and
 *      the virtual route), else the one with more kilometres, then the one that has a tick, then the older one. The other goes like a deleted activity (touren/loeschen.js
 *      deleteActivity: gone from the app and not fetched again) with its tick. A ride that is in the ride ledger (kmBook) is never touched: the pair stays.
 *
 * Nothing goes for good: every step is kept in «Zuletzt gelöscht» (trash.js), and what the person takes back stays back (the ids are in `DONE_KEY`).
 * The decisions are pure (`stravaDoppel`, `uhrHakenNebenStrava`); `raeume` writes. tests/doppelt-aufraeumen.test.js.
 */
import { stravaFamily, stravaMin } from './dieselbe.js';
import { watchTickCovered, tickClock, tickKind } from './tick-gleich.js';

/** Setting: ids already tidied (ticks of the watch, Strava activities), so a «Zurück» in «Zuletzt gelöscht» is never undone again. */
export const DONE_KEY = 'flow.doppelt.done';
/** Starts of two Strava activities this close (minutes) can be the same session. */
export const DOUBLE_START_MIN = 10;
/** And their lengths differ by at most this share. */
export const DOUBLE_LEN = 0.2;

const ms = (a) => Date.parse(a?.start ?? '');
const dur = (a) => (Number(a?.movingS) || Number(a?.elapsedS) || 0) / 60 || stravaMin(a);
const virtual = (a) => /^Virtual/.test(String(a?.type ?? ''));
const close = (x, y) => Math.abs(x - y) / Math.max(x, y, 1) <= DOUBLE_LEN;

/**
 * activities: db.activities (slim rows are enough); log: flowLog; skip: ids to leave alone. → [{ keep, drop }] (Strava ids as strings).
 */
export function stravaDoppel({ activities = [], log = [], skip = new Set() } = {}) {
  const ticked = new Set(log.filter((e) => e?.stravaId).map((e) => String(e.stravaId)));
  const list = activities.filter((a) => a?.id != null && a.day && Number.isFinite(ms(a))).sort((a, b) => ms(a) - ms(b));
  const gone = new Set();
  const out = [];
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    if (gone.has(String(a.id)) || skip.has(String(a.id))) continue;
    for (let j = i + 1; j < list.length && ms(list[j]) - ms(a) <= DOUBLE_START_MIN * 60000; j++) {
      const b = list[j];
      if (gone.has(String(b.id)) || skip.has(String(b.id)) || b.day !== a.day) continue;
      const fa = stravaFamily(a);
      if (fa === 'other' || fa !== stravaFamily(b)) continue;
      if (!close(dur(a), dur(b))) continue;
      const kmA = Number(a.km) || 0;
      const kmB = Number(b.km) || 0;
      const tickA = ticked.has(String(a.id));
      const tickB = ticked.has(String(b.id));
      const keep = virtual(a) !== virtual(b) ? (virtual(a) ? a : b) : Math.abs(kmA - kmB) >= 0.5 ? (kmA > kmB ? a : b) : tickA !== tickB ? (tickA ? a : b) : a;
      const drop = keep === a ? b : a;
      gone.add(String(drop.id));
      out.push({ keep: String(keep.id), drop: String(drop.id) });
      if (drop === a) break;
    }
  }
  return out;
}

/**
 * log: flowLog; activities: db.activities (slim rows are enough); skip: tick ids to leave alone.
 * → [{ id (the tick), stravaId, feel? }]: ticks of the watch that a Strava activity with a tick of its own covers.
 */
export function uhrHakenNebenStrava({ log = [], activities = [], skip = new Set() } = {}) {
  const byStrava = new Set(log.filter((e) => e?.stravaId && e.via === 'strava').map((e) => String(e.stravaId)));
  const byDay = new Map();
  for (const a of activities) {
    if (!a?.day || !byStrava.has(String(a.id))) continue;
    if (!byDay.has(a.day)) byDay.set(a.day, []);
    byDay.get(a.day).push(a);
  }
  const out = [];
  for (const e of log) {
    if (!e || e.via !== 'fitbit' || e.stravaId || e.apart || !e.day || skip.has(e.id)) continue;
    const list = byDay.get(e.day);
    if (!list) continue;
    const tick = { day: e.day, time: tickClock(e.at), min: e.min, kind: tickKind(e.actId) };
    const hit = list.find((a) => watchTickCovered(tick, [a], []));
    if (hit) out.push({ id: e.id, stravaId: String(hit.id), ...(e.feel ? { feel: e.feel } : {}), ...(e.note ? { note: e.note } : {}) });
  }
  return out;
}

/**
 * Tidy up in the database. db: the app database (the caller passes it, so this file imports none). now: for the marker only.
 * → { doubles: n Strava activities merged, ticks: n ticks of the watch taken away }. Never throws.
 */
export async function raeume(db, { now = new Date() } = {}) {
  const res = { doubles: 0, ticks: 0 };
  try {
    const { trashed } = await import('../trash/trash.js');
    const { deleteActivity } = await import('../touren/loeschen.js');
    const done = new Set(((await db.settings.get(DONE_KEY))?.value?.ids ?? []).map(String));
    const remember = async (ids) => {
      for (const i of ids) done.add(String(i));
      await db.settings.put({ key: DONE_KEY, value: { ids: [...done].slice(-2000), at: now.toISOString() } });
    };

    // 1. the same ride twice in Strava
    const plan = stravaDoppel({ activities: await db.activities.toArray(), log: await db.flowLog.toArray(), skip: done });
    for (const { keep, drop } of plan) {
      const rec = await db.activities.get(drop);
      const kept = await db.activities.get(keep);
      if (!rec || !kept) continue;
      const ticks = (await db.flowLog.toArray()).filter((e) => String(e.stravaId ?? '') === drop);
      const kmRows = (await db.kmBook.toArray()).filter((r) => r.source === 'strava' && String(r.stravaId ?? '') === drop);
      const keepHasTick = (await db.flowLog.toArray()).some((e) => String(e.stravaId ?? '') === keep);
      // the kilometres of a bike are never touched: a ride that sits in the ride ledger stays (the next fetch would write its row again), the pair is left for the person
      if (kmRows.length) continue;
      await trashed(rec.name || 'Strava', async () => {
        if (rec.note && !kept.note) await db.activities.update(keep, { note: rec.note }); // «Notiz zu jedem Haken» (Noah 23.12.2026): a note is never lost in the tidy-up
        await deleteActivity(db, drop);
        if (ticks.length) await db.flowLog.bulkDelete(ticks.map((e) => e.id));
        // the sport counted once: the tick of the dropped activity moves to the one that stays
        if (ticks.length && !keepHasTick) {
          const t = ticks[0];
          const at = kept.start || `${kept.day}T12:00:00.000Z`;
          const min = Number(kept.movingS) > 0 ? Math.max(1, Math.round(kept.movingS / 60)) : t.min;
          await db.flowLog.put({ ...t, id: `fl-strava-${keep}`, stravaId: String(keep), day: kept.day, at, min });
        }
      }, { db });
      await remember([drop]);
      res.doubles++;
    }

    // 2. a tick of the watch next to the Strava activity of the same session
    const drops = uhrHakenNebenStrava({ activities: await db.activities.toArray(), log: await db.flowLog.toArray(), skip: done });
    for (const d of drops) {
      const e = await db.flowLog.get(d.id);
      if (!e) continue;
      const act = await db.flowActs.get(e.actId);
      await trashed(act?.nameDe || act?.name || 'Fitbit', async () => {
        if (d.feel || d.note) {
          const s = await db.flowLog.get(`fl-strava-${d.stravaId}`);
          if (s && ((d.feel && !s.feel) || (d.note && !s.note))) await db.flowLog.put({ ...s, ...(d.feel && !s.feel ? { feel: d.feel } : {}), ...(d.note && !s.note ? { note: d.note } : {}) });
        }
        await db.flowLog.delete(d.id);
      }, { db });
      await remember([d.id]);
      res.ticks++;
    }
  } catch (err) {
    console.error(err);
  }
  return res;
}
