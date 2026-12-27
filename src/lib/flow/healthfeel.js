/**
 * «Von selbst» (Noah 21.11.2026, Thread «Training erfassen vereinfachen», T3, «auch auf Aktivitäten von Health anwenden»): a workout
 * the watch recorded (Fitbit via Google Health, kept in healthDays.exercises) asks «How was it?» like a Strava activity: the same
 * three words, or «Later». Pure functions; the card is src/lib/training/plans/FeelAsk.svelte.
 * The answers live in ONE setting (training.healthfeel, in the backups) because a Fitbit workout has no row of its own:
 * { v: 1, map: { '<day>|<start>|<type>': { w: 'light'|'good'|'hard', joy?: 1|2|3 } | { skip: true } } }. No new table, no schema change.
 * `joy` is the answer to «And the fun?» (Noah «1-5a» 19.12.2026, freude-sport.js); it stays when the word changes.
 * A workout that Strava has as well (rule: dieselbe.js, Garmin via Strava wins) is not asked twice: Strava's card asks. A plain walk of the
 * watch is never asked (Noah 27.11.2026), pieces of one workout are asked once.
 */
import { WORD_FEEL } from '../training.js';
import { coveredBy, fitFamily, isWalk, joinPieces, tooLong } from './dieselbe.js';
import { joyWhole } from './freude-sport.js';
import { cleanNote } from './notiztext.js';

export const HEALTH_FEEL_KEY = 'training.healthfeel';
const MAX = 200;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

/** The key of one workout of a day row. */
export const exKey = (date, e) => `${date}|${e?.start ?? ''}|${e?.type ?? ''}`;

/** The answers map of the stored setting value (anything else reads as none). */
export function mapOf(value) {
  const m = value && typeof value === 'object' && value.map && typeof value.map === 'object' ? value.map : {};
  return Object.fromEntries(Object.entries(m).filter(([, v]) => v && typeof v === 'object' && (v.w in WORD_FEEL || v.skip === true || v.fix > 0 || joyWhole(v.joy) || cleanNote(v.n))));
}

/**
 * «Wie lange war es wirklich?» (Noah 30.11.2026 «1a»): the minutes a person gave a recording of the watch that was too long to be real
 * (dieselbe.js tooLong), kept in the same setting under { fix: minutes }. A workout with a fix counts with these minutes (`fixed: true`).
 */
export const fixOf = (value, date, e) => mapOf(value)[exKey(date, e)]?.fix ?? null;
/** The new setting value with the minutes kept for a workout (null or 0 takes them back). The answers stay. */
export function withFix(value, key, min) {
  const map = mapOf(value);
  const n = Math.round(Number(min));
  if (n > 0 && n <= 1440) map[key] = { ...(map[key] ?? {}), fix: n };
  else if (map[key]) {
    const { fix, ...rest } = map[key]; // eslint-disable-line no-unused-vars
    if (Object.keys(rest).length) map[key] = rest;
    else delete map[key];
  }
  return { v: 1, map };
}
/** One day's workouts with the corrections applied: a recording that was too long counts with the minutes the person gave. */
export function saneExercises(date, exercises = [], value = null) {
  const map = mapOf(value);
  return (exercises ?? []).map((e) => {
    const fix = e && tooLong(e) ? map[exKey(date, e)]?.fix : null;
    return fix > 0 ? { ...e, min: fix, end: null, fixed: true, km: undefined } : e;
  });
}
/**
 * The recordings of the watch that are too long to be real, and the ones the person corrected, newest first (the card «Uhr-Aufzeichnung»
 * on Auswerten › Woche): [{ key, date, name, min (as recorded), fix (minutes given or null) }].
 */
export function longRecordings(rows = [], value = null) {
  const map = mapOf(value);
  const out = [];
  for (const r of rows ?? []) {
    if (!r?.date || !Array.isArray(r.exercises)) continue;
    for (const e of r.exercises) {
      if (!e || !tooLong(e)) continue;
      const key = exKey(r.date, e);
      if (isWalk(e)) continue; // a plain walk never counts anyway
      out.push({ key, date: r.date, name: e.name ?? '', min: Math.round(e.min), fix: map[key]?.fix ?? null });
    }
  }
  return out.sort((a, b) => b.date.localeCompare(a.date));
}

/** The word kept for a workout, or null. */
export const wordOfEx = (value, date, e) => mapOf(value)[exKey(date, e)]?.w ?? null;

/**
 * True when Strava has the same workout (rule: dieselbe.js): the same day and the times touch, or the same sport a little before or after
 * (up to 30 minutes), or, without a time, the same length within 10 %. The watch may have started late or cut the ride into pieces.
 */
export const onStrava = (date, e, acts = []) => !!coveredBy(date, e, acts);

/**
 * The workouts of the last 3 days without an answer and not on Strava, newest first (Noah 27.11.2026 «3b»: the open ones stand as a small list).
 * → [{ key, date, ...workout }]
 */
export function healthAllToAsk(rows = [], acts = [], value = null, today = '', shift = (d) => d) {
  const from = shift(today, -3);
  const map = mapOf(value);
  const list = [];
  for (const r of rows) {
    if (!r || !DAY_RE.test(String(r.date)) || r.date < from || r.date > today || !Array.isArray(r.exercises)) continue;
    for (const e of joinPieces(saneExercises(r.date, r.exercises, value))) {
      if (!e || !(e.min > 0) || isWalk(e)) continue;
      const key = exKey(r.date, e);
      if (map[key]?.w || map[key]?.skip || onStrava(r.date, e, acts)) continue;
      list.push({ key, date: r.date, ...e });
    }
  }
  return list.sort((a, b) => `${b.date} ${b.start ?? ''}`.localeCompare(`${a.date} ${a.start ?? ''}`));
}

/** The newest of them, or null. */
export const healthToAsk = (rows, acts, value, today, shift) => healthAllToAsk(rows, acts, value, today, shift)[0] ?? null;

/**
 * The new setting value after a tap: a word is kept; the same word again takes it back; 'later' asks no more.
 * The oldest answers go when there are more than 200.
 */
export function withAnswer(value, key, answer) {
  const map = mapOf(value);
  // the minutes given to a too long recording and the answer «And the fun?» stay
  const keep = { ...(map[key]?.fix > 0 ? { fix: map[key].fix } : {}), ...(joyWhole(map[key]?.joy) ? { joy: map[key].joy } : {}), ...(cleanNote(map[key]?.n) ? { n: map[key].n } : {}) };
  const fix = Object.keys(keep).length ? keep : null;
  const put = (v) => (v || fix ? (map[key] = { ...(fix ?? {}), ...(v ?? {}) }) : delete map[key]);
  if (answer === 'later') put({ skip: true });
  else if (answer in WORD_FEEL) put(map[key]?.w === answer ? null : { w: answer });
  else put(null);
  const keys = Object.keys(map).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - MAX))) delete map[k];
  return { v: 1, map };
}

/** The note kept for a workout of the watch ('' = none; «Notiz zu jedem Haken», Noah 23.12.2026 «1d 2d 3a»: also a workout that only the watch knows). */
export const noteOfEx = (value, date, e) => cleanNote(mapOf(value)[exKey(date, e)]?.n);

/** The new setting value with the note of a workout; an empty text takes it away. The answers, the fun and the minutes stay. */
export function withNoteEx(value, key, text) {
  const map = mapOf(value);
  const n = cleanNote(text);
  if (!key) return { v: 1, map };
  const { n: had, ...rest } = map[key] ?? {}; // eslint-disable-line no-unused-vars
  const next = n ? { ...rest, n } : rest;
  if (Object.keys(next).length) map[key] = next;
  else delete map[key];
  return { v: 1, map };
}

/** The answer «And the fun?» kept for a workout (1–3), or null. */
export const joyOfEx = (value, date, e) => joyWhole(mapOf(value)[exKey(date, e)]?.joy);

/**
 * The new setting value after a tap on a face of «And the fun?» (Noah «1-5a» 19.12.2026): the face is kept next to the word; the same face
 * again takes it back. The word, «Later» and the minutes stay.
 */
export function withJoy(value, key, n) {
  const map = mapOf(value);
  const v = joyWhole(n);
  if (!v || !key) return { v: 1, map };
  const cur = map[key] ?? {};
  if (joyWhole(cur.joy) === v) {
    const { joy, ...rest } = cur; // eslint-disable-line no-unused-vars
    if (Object.keys(rest).length) map[key] = rest;
    else delete map[key];
  } else map[key] = { ...cur, joy: v };
  return { v: 1, map };
}

/** Every kept «And the fun?» of the watch: [{ date, start, type, joy }] (the key says day, start and type). */
export function joysOfWatch(value) {
  const out = [];
  for (const [k, v] of Object.entries(mapOf(value))) {
    const joy = joyWhole(v?.joy);
    if (!joy) continue;
    const [date, start, type] = k.split('|');
    out.push({ date, start: start || null, type: type || '', joy });
  }
  return out;
}

/**
 * The answers to the bike workouts of the watch as numbers per day (Noah 27.11.2026 «1a»: Fitbit answers count like Strava's, here in the
 * «felt effort of rides» of Auswerten; a word counts as the middle of its numbers, training.js WORD_FEEL).
 * rows: [{ date, exercises }] (the days of the table). → Map day → number[]
 */
export function fitFeelByDay(rows = [], value = null) {
  const out = new Map();
  for (const r of rows) {
    if (!r?.date || !Array.isArray(r.exercises)) continue;
    for (const e of joinPieces(r.exercises)) {
      if (fitFamily(e) !== 'bike') continue;
      const w = wordOfEx(value, r.date, e);
      if (w) out.set(r.date, [...(out.get(r.date) ?? []), WORD_FEEL[w]]);
    }
  }
  return out;
}
