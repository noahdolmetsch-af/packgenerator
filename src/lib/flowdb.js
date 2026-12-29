/**
 * v0.51.0 «Im Flow»: reading and writing the flow tables (flowActs, flowLog, flowChecks) and the two
 * settings records (the question pool, the bowl default). The rules are in flow.js / flowcheck.js.
 */
import { seedActs, normAct, newEntry, SEED_KEY } from './flow.js';
import { QUESTIONS_KEY, SEED_QUESTIONS } from './flowcheck.js';
import { SEED2_KEY, seed2Plan } from './flowtiles.js';
import { MED_SEED_KEY, MED_SEED2_KEY, MED_SEED3_KEY, seedTemplates, seedTemplates2, seedTemplates3 } from './flowmed.js';
import { OUTDOOR_KEY, outdoorOf, addMin, runningToday } from './outdoor.js';
import { deviceKind } from './quick/quicklinks.js';
import { alignActsToWeekGoals, alignWeekGoalsToAct, weeklyGoalOf } from './flow/wochenziel-eins.js'; // a sport and its goal of the week keep one number (Noah «2a» 28.12.2026)
import { WEEK_GOALS_KEY } from './flow/weekgoals.js';
import { tickMedUnit } from './training/medtick.js'; // a meditation ticks the unit «Meditation» of its day in the weekly plan

/**
 * The small start: the twelve activities and the question pool, once. A restored backup without
 * flow data (an older file) gets them again; a user who deleted every activity keeps an empty page
 * (the seed mark is a setting and goes into the backup).
 */
export async function ensureSeed(db) {
  await db.transaction('rw', db.flowActs, db.settings, async () => {
    const [mark, n, pool] = await Promise.all([db.settings.get(SEED_KEY), db.flowActs.count(), db.settings.get(QUESTIONS_KEY)]);
    if (!pool) await db.settings.put({ key: QUESTIONS_KEY, value: SEED_QUESTIONS });
    if (mark || n) {
      if (!mark) await db.settings.put({ key: SEED_KEY, value: true });
      return;
    }
    await db.flowActs.bulkPut(seedActs());
    await db.settings.put({ key: SEED_KEY, value: true });
  });
}

/**
 * Which device a tick was made on (Noah 29.11.2026, «Haken-Verlauf›Liste»: Datum, Uhrzeit, Gerät): 'phone' or 'computer', written into
 * the tick when it is made by hand or by the timer. Ticks of Strava and the watch name their source in `via` instead and get no device;
 * old ticks have none («Gerät unbekannt»). An optional field: no schema change, it goes through backup and sync like the rest of the entry.
 */
export const withDevice = (e) => (e && !e.dev && !['strava', 'fitbit'].includes(e.via) ? { ...e, dev: deviceKind() } : e);

/** Tick an activity: the new log entry (kept for «Rückgängig»). */
export async function tick(db, act, opts) {
  const e = withDevice(newEntry(act, opts));
  await db.flowLog.put(e);
  await tickMedUnit(db, e);
  return e;
}
export const removeEntry = (db, id) => db.flowLog.delete(id);
export const putEntry = (db, e) => db.flowLog.put(e);
/**
 * Change one tick on what the database holds now, not on the copy a page drew a moment ago (Fix 29.11.2026): two quick chips on «Geschafft»
 * (take the feeling back, then pick a new duration) each wrote the whole row from the page's copy, so the second write could bring
 * the first change back. Reading and writing in one transaction makes both changes stay. → the saved entry, or null if it is gone.
 */
export const changeEntry = (db, id, change) =>
  db.transaction('rw', db.flowLog, async () => {
    const now = await db.flowLog.get(id);
    if (!now) return null;
    const next = change(now);
    await db.flowLog.put(next);
    return next;
  });
/**
 * Fix 14.10.: today's own ticks of an activity, read from the saved log (the page shows them a moment
 * later). keep(e) narrows them, for example to the commutes.
 */
export const dayEntries = async (db, actId, day, keep = () => true) => (await db.flowLog.where('actId').equals(actId).toArray()).filter((e) => e.day === day && keep(e));
/** Fix 14.10.: take ticks back all at once (a quick double tap could save two); «Rückgängig» puts them back. */
export const removeEntries = (db, list) => db.flowLog.bulkDelete(list.map((e) => e.id));
export const putEntries = (db, list) => db.flowLog.bulkPut(list);

export async function saveAct(db, act) {
  const saved = JSON.parse(JSON.stringify(normAct(act)));
  const before = await db.flowActs.get(saved.id).catch(() => null);
  await db.flowActs.put(saved);
  // only a changed number of its goal of 7 days moves the goal of the week (pausing or a picture must not)
  if (weeklyGoalOf(before)?.count !== weeklyGoalOf(saved)?.count) await alignWeekGoalsToAct(db, saved).catch(() => false);
}
/** Delete an activity with its history and its session details (pausing keeps them). Stars reached stay. */
export async function deleteAct(db, id) {
  await db.transaction('rw', db.flowActs, db.flowLog, db.flowSessions, async () => {
    await db.flowActs.delete(id);
    await db.flowLog.where('actId').equals(id).delete();
    await db.flowSessions.where('actId').equals(id).delete();
  });
}
/**
 * Noah 20.10.2026 «3a»: deleting asks about the history. keep: the activity leaves every list, its ticks
 * and sessions stay, and the activity waits in the setting flow.goneActs (Aktiv › Aktivitäten, «Gelöscht,
 * Verlauf behalten») to come back with restoreAct. Without keep it goes with its history (deleteAct).
 * → what undoAct needs to put everything back.
 */
export const GONE_KEY = 'flow.goneActs';
export async function removeAct(db, id, { keep = false } = {}) {
  return db.transaction('rw', db.flowActs, db.flowLog, db.flowSessions, db.settings, async () => {
    const act = await db.flowActs.get(id);
    if (!act) return null;
    const gone = (await db.settings.get(GONE_KEY))?.value ?? [];
    if (keep) {
      await db.flowActs.delete(id);
      await db.settings.put({ key: GONE_KEY, value: JSON.parse(JSON.stringify([...gone.filter((x) => x.id !== id), { ...act, goneAt: new Date().toISOString() }])) });
      return { act, keep: true };
    }
    const log = await db.flowLog.where('actId').equals(id).toArray();
    const sessions = await db.flowSessions.where('actId').equals(id).toArray();
    await deleteAct(db, id);
    return { act, log, sessions, keep: false };
  });
}
/** «Rückgängig» after removeAct: everything back as it was. */
export async function undoAct(db, saved) {
  if (!saved?.act) return;
  await db.transaction('rw', db.flowActs, db.flowLog, db.flowSessions, db.settings, async () => {
    await db.flowActs.put(saved.act);
    if (saved.keep) {
      const gone = (await db.settings.get(GONE_KEY))?.value ?? [];
      await db.settings.put({ key: GONE_KEY, value: gone.filter((x) => x.id !== saved.act.id) });
    } else {
      if (saved.log?.length) await db.flowLog.bulkPut(saved.log);
      if (saved.sessions?.length) await db.flowSessions.bulkPut(saved.sessions);
    }
  });
}
/** Back from «Gelöscht, Verlauf behalten»: the activity with all its ticks, at the end of the order. */
export async function restoreAct(db, id) {
  await db.transaction('rw', db.flowActs, db.settings, async () => {
    const gone = (await db.settings.get(GONE_KEY))?.value ?? [];
    const act = gone.find((x) => x.id === id);
    const acts = await db.flowActs.toArray();
    if (!act || acts.some((x) => x.id === id)) return;
    const { goneAt: _, ...rest } = act;
    await db.flowActs.put(JSON.parse(JSON.stringify({ ...rest, order: acts.reduce((m, x) => Math.max(m, x.order ?? 0), -1) + 1 })));
    await db.settings.put({ key: GONE_KEY, value: gone.filter((x) => x.id !== id) });
  });
}
/** For good: an activity of «Gelöscht, Verlauf behalten» goes with its history too. → what undoDrop needs. */
export async function dropGone(db, id) {
  return db.transaction('rw', db.flowLog, db.flowSessions, db.settings, async () => {
    const gone = (await db.settings.get(GONE_KEY))?.value ?? [];
    const act = gone.find((x) => x.id === id) ?? null;
    const log = await db.flowLog.where('actId').equals(id).toArray();
    const sessions = await db.flowSessions.where('actId').equals(id).toArray();
    await db.flowLog.where('actId').equals(id).delete();
    await db.flowSessions.where('actId').equals(id).delete();
    await db.settings.put({ key: GONE_KEY, value: gone.filter((x) => x.id !== id) });
    return { act, log, sessions };
  });
}
/** «Rückgängig» after dropGone. */
export async function undoDrop(db, saved) {
  if (!saved?.act) return;
  await db.transaction('rw', db.flowLog, db.flowSessions, db.settings, async () => {
    const gone = (await db.settings.get(GONE_KEY))?.value ?? [];
    await db.settings.put({ key: GONE_KEY, value: JSON.parse(JSON.stringify([...gone.filter((x) => x.id !== saved.act.id), saved.act])) });
    if (saved.log.length) await db.flowLog.bulkPut(saved.log);
    if (saved.sessions.length) await db.flowSessions.bulkPut(saved.sessions);
  });
}
/** Save a new order (moveAct in flow.js gives the list). */
export const saveOrder = (db, list) => db.flowActs.bulkPut(list.map((a) => JSON.parse(JSON.stringify(a))));

export const saveCheck = (db, check) => db.flowChecks.put(JSON.parse(JSON.stringify(check)));
export const saveQuestions = (db, list) => db.settings.put({ key: QUESTIONS_KEY, value: JSON.parse(JSON.stringify(list)) });

/* ---------- hobby pages, package 1 (Aktiv › Aktivität, Meilensteine) ---------- */
/**
 * Seed 2, once (setting flow.seed2): the playful names, the six favourite tiles and the walk, for new
 * and existing users, without overwriting their own (flowtiles.js seed2Plan). Runs after the first seed.
 */
export async function ensureSeed2(db) {
  await db.transaction('rw', db.flowActs, db.settings, async () => {
    const [mark, acts] = await Promise.all([db.settings.get(SEED2_KEY), db.flowActs.toArray()]);
    if (mark || !acts.length) return;
    const plan = seed2Plan(acts);
    if (plan.length) await db.flowActs.bulkPut(JSON.parse(JSON.stringify(plan)));
    await db.settings.put({ key: SEED2_KEY, value: true });
  });
}
/** Keep the stars reached (flowms.js newStars): they never get lost. */
export const saveStars = (db, rows) => (rows.length ? db.flowStars.bulkPut(rows) : Promise.resolve());
/** A setting of the hobby pages (flow.msTune, flow.reward, flow.hiddenSugg); null removes it. */
export async function putSetting(db, key, value) {
  if (value == null) return db.settings.delete(key);
  await db.settings.put({ key, value: JSON.parse(JSON.stringify(value)) });
  if (key === WEEK_GOALS_KEY) await alignActsToWeekGoals(db, value).catch(() => 0);
}
/** Several activities at once (favourites, their order, a new one from a suggestion). */
export const putActs = (db, list) => db.flowActs.bulkPut(list.map((a) => JSON.parse(JSON.stringify(normAct(a)))));

/* ---------- hobby pages 2 «Kissenzeit» (B1, B2, B7) ---------- */
/** The three suggested templates, once (setting flow.medSeed); deleted ones do not come back. */
export async function ensureMedSeed(db, actId = 'meditation') {
  await db.transaction('rw', db.flowTemplates, db.settings, async () => {
    const mark = await db.settings.get(MED_SEED_KEY);
    if (mark) return;
    const n = await db.flowTemplates.where('actId').equals(actId).count();
    if (!n) {
      await db.flowTemplates.bulkPut(JSON.parse(JSON.stringify(seedTemplates(actId))));
      // a fresh database starts with the three first suggestions (the page stays short); «Ohne Ende» is a chip on «Neue Sitzung» anyway
      await db.settings.put({ key: MED_SEED2_KEY, value: true });
    } else if (!(await db.settings.get(MED_SEED2_KEY))) {
      // templates exist already: the two newer suggestions come in the same step, so both markers appear together (no half-seeded state in between)
      for (const tpl of seedTemplates2(actId)) if (!(await db.flowTemplates.get(tpl.id))) await db.flowTemplates.put(JSON.parse(JSON.stringify(tpl)));
      await db.settings.put({ key: MED_SEED2_KEY, value: true });
    }
    await db.settings.put({ key: MED_SEED_KEY, value: true });
  });
}
/**
 * The two newer suggestions «Sanduhr 20» and «Ohne Ende · alle 10», once, for someone who already had templates (a fresh database gets only the first three) (setting flow.medSeed2; Noah 01.12.2026). Existing
 * templates stay as they are; a deleted suggestion does not come back.
 */
export async function ensureMedSeed2(db, actId = 'meditation') {
  await db.transaction('rw', db.flowTemplates, db.settings, async () => {
    if (await db.settings.get(MED_SEED2_KEY)) return;
    for (const tpl of seedTemplates2(actId)) if (!(await db.flowTemplates.get(tpl.id))) await db.flowTemplates.put(JSON.parse(JSON.stringify(tpl)));
    await db.settings.put({ key: MED_SEED2_KEY, value: true });
  });
}
/** The three short templates for the calm suggestion (Noah «3a» 19.12.2026), once. */
export async function ensureMedSeed3(db, actId = 'meditation') {
  await db.transaction('rw', db.flowTemplates, db.settings, async () => {
    if (await db.settings.get(MED_SEED3_KEY)) return;
    for (const tpl of seedTemplates3(actId)) if (!(await db.flowTemplates.get(tpl.id))) await db.flowTemplates.put(JSON.parse(JSON.stringify(tpl)));
    await db.settings.put({ key: MED_SEED3_KEY, value: true });
  });
}
export const saveTemplate = (db, tpl) => db.flowTemplates.put(JSON.parse(JSON.stringify(tpl)));
export const deleteTemplate = (db, id) => db.flowTemplates.delete(id);
/**
 * A session ended (B7): the log entry and its details in one go, and the template gets «last used».
 * The same session saved twice writes the same rows (the id comes from its start).
 */
export async function saveSession(db, { entry, session }) {
  let fresh = false;
  await db.transaction('rw', db.flowLog, db.flowSessions, db.flowTemplates, async () => {
    const was = await db.flowSessions.get(session.id);
    fresh = !was;
    await db.flowLog.put(withDevice(entry));
    await db.flowSessions.put(JSON.parse(JSON.stringify(session)));
    if (session.tplId && !was) {
      const tpl = await db.flowTemplates.get(session.tplId);
      if (tpl) await db.flowTemplates.put({ ...tpl, usedAt: session.at, uses: (Number(tpl.uses) || 0) + 1 });
    }
  });
  if (fresh) await tickMedUnit(db, entry); // only the first save: a tick taken away stays away
  if (fresh) await walkOutdoors(db, session);
}
/**
 * A walking meditation counts for the challenge «Outdoors» (Noah «3a» 19.12.2026, the template «Walking outside 15»): its minutes are added
 * like «+30 min» on the card, once, only while the challenge runs on that day. «Undo» on the card takes them away like any added minutes.
 */
export async function walkOutdoors(db, session) {
  if (session?.art !== 'walking' || !(Number(session.min) >= 1)) return;
  await db.transaction('rw', db.settings, async () => {
    const rec = outdoorOf((await db.settings.get(OUTDOOR_KEY))?.value);
    if (!rec || !runningToday(rec, session.day)) return;
    await db.settings.put({ key: OUTDOOR_KEY, value: JSON.parse(JSON.stringify(addMin(rec, session.day, Math.round(Number(session.min))))) });
  });
}
/** Delete a session: its log entry and its details. */
export async function deleteSession(db, id) {
  await db.transaction('rw', db.flowLog, db.flowSessions, async () => {
    await db.flowLog.delete(id);
    await db.flowSessions.delete(id);
  });
}

/* ---------- hobby pages 3 «Nach dem Gong» (B3, B5) ---------- */
/**
 * The note after the gong (H23a: all optional) and the kind it was: written into the session's details.
 * A log entry without details (an old one, a tick) gets them now, with what the entry knows.
 */
export async function saveNote(db, id, patch) {
  await db.transaction('rw', db.flowLog, db.flowSessions, async () => {
    const [s, e] = await Promise.all([db.flowSessions.get(id), db.flowLog.get(id)]);
    if (!s && !e) return;
    const base = s ?? { id, actId: e.actId, day: e.day, at: e.at ?? null, min: e.min ?? null, marks: [] };
    await db.flowSessions.put(JSON.parse(JSON.stringify({ ...base, ...patch })));
  });
}
/** «Rückgängig» after deleting a session: the log entry and its details come back. */
export async function restoreSession(db, entry, session) {
  await db.transaction('rw', db.flowLog, db.flowSessions, async () => {
    if (entry) await db.flowLog.put(entry);
    if (session) await db.flowSessions.put(session);
  });
}
