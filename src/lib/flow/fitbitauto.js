/**
 * «Immer so zählen» (Noah 29.11.2026, Punkt 2 des Pakets «Haken-Verlauf»): the watch writes «Sport» or «Aerobic Workout» for a workout it cannot
 * name. On «Zählen?» the person says once «Count as Gym, always like this», and from then on such a workout of the watch counts for that activity
 * by itself (the tick says «counted automatically», the list shows it, «Stop counting automatically» takes the rule back). Nothing else becomes
 * automatic: a type without a rule is asked about as before, and a tick can always be taken back. The rule is a setting (`fitbit.auto`,
 * workout type → activity id) and goes through backup and sync like the others. Pure rules here; the writing is autoZaehlen().
 */
import { normAct, addDays } from '../flow.js';
import { readZaehlen } from './zaehlenlese.js';
import { suggestions, entryOf, HANDLED_KEY, withHandled } from './fitbittraining.js';

export const AUTO_KEY = 'fitbit.auto';

/**
 * Rules that stand from the start (Noah 30.11.2026 «2a»): a spinning or indoor-bike workout of the watch has no doubt about its sport, so it
 * counts for «Indoor ride» by itself (when no Strava ride is the same session, that one wins, and it is no tick of its own that day).
 * «Stop counting automatically» writes STOPPED for the type, so the start rule does not come back.
 */
export const BUILTIN = { spinning: 'spin' };
/** A start rule counts only the workouts of the last days: it counts from now on and never rewrites older days. */
export const BUILTIN_DAYS = 7;
export const STOPPED = '-';
/** The rules in force: the start rules, then what the person saved. */
export const withBuiltin = (rules = {}) => ({ ...BUILTIN, ...rules });

/** The rules of a saved value: { workoutType: actId }, only strings. */
export function rulesOf(value) {
  const out = {};
  if (value && typeof value === 'object' && !Array.isArray(value)) for (const [k, v] of Object.entries(value)) if (k && typeof v === 'string' && v) out[k] = v;
  return out;
}

/** The rules with the types of some suggestions pointing to an activity (rows: suggestions of flow/fitbittraining.js). */
export function withRule(rules = {}, rows = [], actId) {
  const next = { ...rules };
  for (const s of rows) if (s?.key) next[s.key] = actId;
  return next;
}
/** The rules without some types. */
export function withoutRule(rules = {}, keys = []) {
  const next = { ...rules };
  for (const k of keys) {
    if (k in BUILTIN) next[k] = STOPPED;
    else delete next[k];
  }
  return next;
}

/**
 * Split the suggestions: { auto: [suggestion with the actId of its rule], ask: [the others] }. A rule whose activity is gone or paused is
 * ignored (the workout is asked about again).
 */
export function splitAuto(list = [], rules = {}, acts = [], { saved = null, from = null } = {}) {
  const live = new Map(acts.map(normAct).map((a) => [a.id, a]));
  const auto = [];
  const ask = [];
  for (const s of list) {
    const id = rules[s.key];
    const act = id ? live.get(id) : null;
    // a start rule (BUILTIN) the person did not save stays out of older days: those are asked about as before
    if (act && saved && from && s.key in BUILTIN && !(s.key in saved) && s.day < from) {
      ask.push(s);
      continue;
    }
    if (act && !act.paused) auto.push({ ...s, actId: act.id });
    else ask.push(s);
  }
  return { auto, ask };
}

/** The tick of an automatic workout: like the one of «Count it» and marked `auto`. */
export const autoEntry = (s, act) => ({ ...entryOf(s, act), auto: true });

/**
 * Count the workouts that have a rule. One write for the ticks and the handled ids; running it twice writes nothing the second time (the
 * ids are handled, the ticks exist). → how many were counted.
 */
export async function autoZaehlen(db, today) {
  const saved = rulesOf((await db.settings.get(AUTO_KEY))?.value);
  const rules = withBuiltin(saved);
  const data = await readZaehlen(db, today);
  const { auto } = splitAuto(suggestions({ ...data, today }), rules, data.acts, { saved, from: addDays(today, -BUILTIN_DAYS) });
  if (!auto.length) return 0;
  const by = new Map(data.acts.map((a) => [a.id, normAct(a)]));
  const entries = auto.map((s) => autoEntry(s, by.get(s.actId)));
  await db.transaction('rw', db.flowLog, db.settings, async () => {
    await db.flowLog.bulkPut(entries);
    const now = (await db.settings.get(HANDLED_KEY))?.value ?? [];
    await db.settings.put({ key: HANDLED_KEY, value: withHandled(now, auto.map((s) => s.id)) });
  });
  return entries.length;
}
