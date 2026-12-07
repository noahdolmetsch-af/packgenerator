/**
 * «Von selbst zählen» (Noah 30.11.2026 «1a 2a 3b 4a 5a», thread «Abhaken auf einen Blick verbessern»; before that «Immer so zählen», 29.11.2026):
 * the watch recognises its workouts by itself, so a clear one counts by itself, for the app activity of its type (Tennis, Laufen, Velo
 * draussen, Spinning …; «Sport» and «Aerobic Workout» count as «Gym»). The tick says «counted automatically», a tick can always be taken
 * back (its id stays handled, so it does not come back). Only these are asked about:
 *   • doubts (fitbittraining.js doubtOf: shorter than 10 or longer than 180 minutes; pulse and overlaps are no doubt), any age;
 *   • clear workouts of the days before the watch started counting by itself (`fitbit.autoFrom`, set on the first run, 7 days back): one
 *     button counts them all, or leaves them out.
 * A person's own rule (`fitbit.auto`, workout type → activity id, «Count for this sport always» before) still counts at any age; a type with
 * the value STOPPED («Stop counting automatically») is asked about again. Pure rules here; the writing is autoZaehlen().
 */
import { normAct, addDays } from '../flow.js';
import { readZaehlen } from './zaehlenlese.js';
import { suggestions, entryOf, doubtOf, HANDLED_KEY, AUTO_KEY, AUTO_FROM_KEY, withHandled } from './fitbittraining.js';

export { AUTO_KEY, AUTO_FROM_KEY };

/** Set once the clear workouts from before the first day were counted (Noah 06.12.2026): { day, n, ids } — the ids of the ticks, for the one «Take back». */
export const OLDER_KEY = 'fitbit.olderCounted';

/**
 * Rules that stand from the start (Noah 30.11.2026 «2a»): a spinning or indoor-bike workout of the watch counts for «Indoor ride» (when no
 * Strava ride is the same session, that one wins). «Stop counting automatically» writes STOPPED for the type.
 */
export const BUILTIN = { spinning: 'spin', indoorbike: 'spin' };
/** The days before the first run that count by themselves: older days are asked about once with one button. */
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
/** The rules with some types stopped: they are asked about again, nothing is counted by itself for them. */
export function withoutRule(rules = {}, keys = []) {
  const next = { ...rules };
  for (const k of keys) next[k] = STOPPED;
  return next;
}

/**
 * Sort the suggestions: { auto: [with the actId that counts], doubts: [asked: doubtful, stopped or without a usable activity],
 * older: [clear, but from before the watch counted by itself] }.
 * rules: withBuiltin(saved); saved: the person's own rules (they count at any age); from: the first day counted by itself (null = every day).
 */
export function triage(list = [], rules = {}, acts = [], { saved = {}, from = null } = {}) {
  const live = new Map(acts.map(normAct).map((a) => [a.id, a]));
  const auto = [];
  const doubts = [];
  const older = [];
  for (const s of list) {
    const rule = rules[s.key];
    const stopped = rule === STOPPED;
    const act = live.get(rule && !stopped ? rule : s.actId) ?? live.get(s.actId);
    if (!act || act.paused || stopped || doubtOf(s)) {
      doubts.push(s);
      continue;
    }
    const own = typeof saved[s.key] === 'string' && saved[s.key] !== STOPPED; // an own rule: no age limit
    if (!own && from && s.day < from) older.push(s);
    else auto.push({ ...s, actId: act.id });
  }
  return { auto, doubts, older };
}

/** What is still asked about, from what readZaehlen() returned: { auto, doubts, older, ask } (ask: doubts first, then the older ones). */
export function pending(data, today) {
  const saved = data?.saved ?? {};
  const r = triage(suggestions({ ...data, today }), withBuiltin(saved), data?.acts ?? [], { saved, from: data?.from ?? addDays(today, -BUILTIN_DAYS) });
  return { ...r, ask: [...r.doubts, ...r.older] };
}

/** The tick of an automatic workout: like the one of «Count it» and marked `auto` (with the type of the watch, for the list of what counts by itself). */
export const autoEntry = (s, act) => ({ ...entryOf(s, act), auto: true, fbKey: s.key });

/**
 * Count what counts by itself. One write for the ticks and the handled ids; running it twice writes nothing the second time (the ids are
 * handled, the ticks exist). data: what readZaehlen() read, when the caller has it already. → how many were counted.
 */
export async function autoZaehlen(db, today, data = null) {
  const d = data ?? (await readZaehlen(db, today));
  if (!d.health?.length) return 0;
  let from = d.from;
  if (!from) {
    from = addDays(today, -BUILTIN_DAYS);
    await db.settings.put({ key: AUTO_FROM_KEY, value: from });
  }
  const saved = d.saved ?? {};
  const { auto } = triage(suggestions({ ...d, today }), withBuiltin(saved), d.acts, { saved, from });
  if (!auto.length) return 0;
  const by = new Map(d.acts.map((a) => [a.id, normAct(a)]));
  const entries = auto.map((s) => autoEntry(s, by.get(s.actId)));
  await db.transaction('rw', db.flowLog, db.settings, async () => {
    await db.flowLog.bulkPut(entries);
    const now = (await db.settings.get(HANDLED_KEY))?.value ?? [];
    await db.settings.put({ key: HANDLED_KEY, value: withHandled(now, auto.map((s) => s.id)) });
  });
  return entries.length;
}

/**
 * «Die älteren eindeutigen Trainings einmalig zählen» (Noah 06.12.2026, cards on «Zählen?»: «a: einmalig selbst zählen»): the clear workouts of the
 * days before the first day (the 55 older ones, up to 90 days back) count once, by themselves, instead of waiting for a «Yes» on the card. Doubts
 * stay asked about. One transaction: the ticks (auto, like the others), the handled ids and the mark OLDER_KEY, so it runs once, also from two
 * places or two tabs. data: what readZaehlen() read (needs the first day, i.e. autoZaehlen ran).
 * → null (nothing to do or done before) or { n, entries, before, groups: [{ actId, n }] } for the message and the Undo (undoOlder).
 */
export async function countOlder(db, today, data = null, now = today) {
  const d = data ?? (await readZaehlen(db, today));
  if (!d.health?.length || !d.from) return null;
  const saved = d.saved ?? {};
  const list = suggestions({ ...d, today });
  const rules = withBuiltin(saved);
  const ids = new Set(triage(list, rules, d.acts, { saved, from: d.from }).older.map((s) => s.id));
  const rows = triage(list, rules, d.acts, { saved, from: null }).auto.filter((s) => ids.has(s.id));
  const by = new Map(d.acts.map((a) => [a.id, normAct(a)]));
  const entries = rows.map((s) => autoEntry(s, by.get(s.actId)));
  let res = null;
  await db.transaction('rw', db.flowLog, db.settings, async () => {
    if ((await db.settings.get(OLDER_KEY))?.value) return;
    const before = (await db.settings.get(HANDLED_KEY))?.value ?? [];
    await db.settings.put({ key: OLDER_KEY, value: { day: now, n: entries.length, ids: entries.map((e) => e.id) } });
    if (!entries.length) return;
    await db.flowLog.bulkPut(entries);
    await db.settings.put({ key: HANDLED_KEY, value: withHandled(before, rows.map((s) => s.id)) });
    const count = {};
    for (const s of rows) count[s.actId] = (count[s.actId] ?? 0) + 1;
    res = { n: entries.length, entries, before, groups: Object.entries(count).map(([actId, n]) => ({ actId, n })).sort((a, b) => b.n - a.n) };
  });
  return res;
}

/**
 * What the watch counted by itself in a span of days: the ticks marked `auto` (autoEntry) whose day lies from..to, newest first, with the count
 * per sport. Pure. log: flowLog rows. → { n, rows, groups: [{ actId, n }] } (groups: the most first)
 */
export function autoCounted(log = [], from = '', to = '') {
  const rows = log.filter((e) => e.auto === true && e.via === 'fitbit' && e.day >= from && e.day <= to).sort((a, b) => (a.day < b.day ? 1 : a.day > b.day ? -1 : 0));
  const count = {};
  for (const e of rows) count[e.actId] = (count[e.actId] ?? 0) + 1;
  return { n: rows.length, rows, groups: Object.entries(count).map(([actId, n]) => ({ actId, n })).sort((a, b) => b.n - a.n) };
}

/** Takes the older workouts back (the ticks go, the ids are handled again as before, so the card asks about them once more). ids: the ticks of OLDER_KEY or of countOlder. */
export async function undoOlder(db, ids, before = null) {
  await db.transaction('rw', db.flowLog, db.settings, async () => {
    await db.flowLog.bulkDelete(ids);
    if (before) await db.settings.put({ key: HANDLED_KEY, value: before });
  });
}
