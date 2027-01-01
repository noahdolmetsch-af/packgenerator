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
  return Object.fromEntries(Object.entries(m).filter(([, v]) => v && typeof v === 'object' && (v.w in WORD_FEEL || v.skip === true || v.fix > 0 || cutOk(v.cut) || v.nocut === true || cleanSegs(v.seg) || v.notempo === true || joyWhole(v.joy) || cleanNote(v.n))));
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
/** One day's workouts with the corrections applied: a recording that was too long counts with the minutes the person gave, a shortened one (`cut`) with its own part. */
export function saneExercises(date, exercises = [], value = null) {
  const map = mapOf(value);
  const fixed = (exercises ?? []).map((e) => {
    const fix = e && tooLong(e) ? map[exKey(date, e)]?.fix : null;
    return fix > 0 ? { ...e, min: fix, end: null, fixed: true, km: undefined } : e;
  });
  return applyCuts(date, fixed, value);
}

/**
 * «Kürzen» (Noah 01.01.2027, «Läufe und Aktivitäten manuell kürzen, vergessen die Aktivität anzuhalten»): the person marks the part of a workout of the watch that
 * really was the workout, as minutes from its recorded start: { a: from, b: to, hr?: Ø pulse, mx?: max pulse of that part }. Kept in the same setting under
 * { cut }, next to the answers and the note; the recording itself is never changed, taking the cut back brings everything as it was.
 * A workout with a cut counts with b − a minutes everywhere (saneExercises). `start` stays what the watch wrote (it is the key of the workout, of its
 * pulse curve and of its tick); `off` says how many minutes later the part begins. Numbers the watch wrote for the whole recording and that cannot be
 * cut out exactly (calories, steps, km, climb) are cut by the share of time and marked `approx` (shown with «ca.»); the zone minutes, splits and laps of the
 * watch are left out, they belong to the whole recording.
 */
export const CUT_MAX = 1440;
export function cutOk(c) {
  return !!c && typeof c === 'object' && Number.isFinite(c.a) && Number.isFinite(c.b) && c.a >= 0 && c.b > c.a && c.b <= CUT_MAX;
}
/** A cut from whatever was typed or stored: whole minutes, optional pulse numbers; null when it is no cut. */
export function cleanCut(c) {
  if (!c || typeof c !== 'object') return null;
  const a = Math.round(Number(c.a));
  const b = Math.round(Number(c.b));
  if (!(Number.isFinite(a) && Number.isFinite(b) && a >= 0 && b > a && b <= CUT_MAX)) return null;
  const pulse = (x) => (Number.isFinite(Number(x)) && Number(x) >= 30 && Number(x) <= 250 ? Math.round(Number(x)) : null);
  const hr = pulse(c.hr);
  const mx = pulse(c.mx);
  return { a, b, ...(hr ? { hr } : {}), ...(mx ? { mx } : {}) };
}
/** The cut kept for a workout, or null. */
export const cutOf = (value, date, e) => mapOf(value)[exKey(date, e)]?.cut ?? null;
/** The new setting value with the cut of a workout (null takes it back). The answers, the note and the fun stay. */
export function withCut(value, key, cut) {
  const map = mapOf(value);
  const c = cleanCut(cut);
  if (!key) return { v: 1, map };
  if (c) map[key] = { ...(map[key] ?? {}), cut: c };
  else if (map[key]) {
    const { cut: had, ...rest } = map[key]; // eslint-disable-line no-unused-vars
    if (Object.keys(rest).length) map[key] = rest;
    else delete map[key];
  }
  return { v: 1, map };
}

/** «Nein danke» to the suggestion «Auf … kürzen?» of a workout: the app does not suggest it again. */
export const noCutOf = (value, date, e) => mapOf(value)[exKey(date, e)]?.nocut === true;
export function withNoCut(value, key, on = true) {
  const map = mapOf(value);
  if (!key) return { v: 1, map };
  if (on) map[key] = { ...(map[key] ?? {}), nocut: true };
  else if (map[key]) {
    const { nocut, ...rest } = map[key]; // eslint-disable-line no-unused-vars
    if (Object.keys(rest).length) map[key] = rest;
    else delete map[key];
  }
  return { v: 1, map };
}

/**
 * «Tempo» (Noah 01.01.2027 «1c», «Läufe auf dem Laufband», «a und b und c»): the speed a treadmill workout ran at. The watch writes the distance
 * from its own guess and is often wrong on a treadmill; the person knows the speed on the display. Kept next to the answer and the cut under
 * { seg: [{ m?: minutes, v: km/h }] }: one section without `m` is the whole counted time («10.9 km/h the whole hour»), several sections each give their
 * minutes and their speed (intervals, zone 2, over-under). The distance of the workout is then the sum of speed × time (`tempoWorkout`), it replaces
 * the guess of the watch and «Rückgängig» brings that back. A cut comes first, the sections are clipped to the minutes that count.
 */
export const SEG_MAX = 24;
const kmhOk = (v) => (Number.isFinite(Number(v)) && Number(v) >= 1 && Number(v) <= 40 ? Math.round(Number(v) * 10) / 10 : null);
/** Sections from whatever was typed or stored: { v } (whole time) or [{ m, v }, …]; null when there is no usable one. */
export function cleanSegs(list) {
  if (!Array.isArray(list) || !list.length) return null;
  const out = [];
  for (const x of list.slice(0, SEG_MAX)) {
    const v = kmhOk(x?.v);
    if (!v) continue;
    const m = Math.round(Number(x?.m));
    if (Number.isFinite(m) && m > 0 && m <= CUT_MAX) out.push({ m, v });
    else if (list.length === 1) out.push({ v });
  }
  if (!out.length) return null;
  return out.length === 1 ? out : out.filter((x) => x.m > 0);
}
/** The sections kept for a workout, or null. */
export const segsOf = (value, date, e) => cleanSegs(mapOf(value)[exKey(date, e)]?.seg);
/** The new setting value with the sections of a workout (null takes them back). The answers, the cut and the note stay. */
export function withSegs(value, key, segs) {
  const map = mapOf(value);
  const c = cleanSegs(segs);
  if (!key) return { v: 1, map };
  if (c) map[key] = { ...(map[key] ?? {}), seg: c };
  else if (map[key]) {
    const { seg, ...rest } = map[key]; // eslint-disable-line no-unused-vars
    if (Object.keys(rest).length) map[key] = rest;
    else delete map[key];
  }
  return { v: 1, map };
}
/** «Nein danke» to «Mit welchem Tempo?»: the app does not ask again for this workout. */
export const noTempoOf = (value, date, e) => mapOf(value)[exKey(date, e)]?.notempo === true;
export function withNoTempo(value, key, on = true) {
  const map = mapOf(value);
  if (!key) return { v: 1, map };
  if (on) map[key] = { ...(map[key] ?? {}), notempo: true };
  else if (map[key]) {
    const { notempo, ...rest } = map[key]; // eslint-disable-line no-unused-vars
    if (Object.keys(rest).length) map[key] = rest;
    else delete map[key];
  }
  return { v: 1, map };
}
/**
 * The sections clipped to the minutes that count: [{ m, v }] with a whole-time section turned into its minutes; a section that begins after the end goes,
 * one that reaches over it is shortened. Returns { parts, covered } (covered: the minutes the sections give a speed for).
 */
export function clipSegs(segs, min) {
  const s = cleanSegs(segs);
  const total = Math.round(Number(min));
  if (!s || !(total > 0)) return { parts: [], covered: 0 };
  if (s.length === 1 && !(s[0].m > 0)) return { parts: [{ m: total, v: s[0].v }], covered: total };
  let left = total;
  const parts = [];
  for (const x of s) {
    const m = Math.min(x.m, left);
    if (m > 0) parts.push({ m, v: x.v });
    left -= m;
    if (left <= 0) break;
  }
  return { parts, covered: total - Math.max(0, left) };
}
/** The distance of sections in km (two decimals): the sum of speed × time. */
export const kmOfSegs = (parts) => Math.round(parts.reduce((a, x) => a + (x.v * x.m) / 60, 0) * 100) / 100;

/** One workout with its speed applied: the distance is speed × time (not a guess of the watch), `kmh` the average speed over the minutes that have one. */
export function tempoWorkout(w, segs) {
  const { parts, covered } = clipSegs(segs, w?.min);
  if (!parts.length) return w;
  const km = kmOfSegs(parts);
  return { ...w, km, kmh: Math.round((km / (covered / 60)) * 10) / 10, seg: parts, tempo: true, km0: Number.isFinite(Number(w.km)) ? w.km : null };
}

const clockMin = (hhmm) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(hhmm ?? ''));
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};
/** The share of a recording's number that belongs to the shortened part (rounded as the watch rounds it). */
const share = (v, ratio, dec = 0) => (Number.isFinite(v) ? Math.round(v * ratio * 10 ** dec) / 10 ** dec : undefined);

/** One joined workout with its cut applied (a cut that does not fit the recording any more, for instance after a new sync, leaves it as it is). */
export function cutWorkout(j, cut) {
  const c = cleanCut(cut);
  const min0 = Number(j?.min);
  if (!c || !(min0 > 0)) return j;
  const b = Math.min(c.b, Math.round(min0));
  if (!(b > c.a) || (c.a === 0 && b >= Math.round(min0))) return j;
  const ratio = (b - c.a) / min0;
  const { azm, zoneMin, splits, laps, pieces, ...rest } = j; // eslint-disable-line no-unused-vars
  const out = { ...rest, min: b - c.a, end: null, off: c.a, fixed: true, approx: true, cut: { a: c.a, b, min0: Math.round(min0), end0: j.end ?? null } };
  for (const [k, dec] of [['km', 2], ['hm', 0], ['kcal', 0], ['steps', 0]]) {
    const v = share(j[k], ratio, dec);
    if (v !== undefined) out[k] = v;
  }
  if (c.hr) out.hr = c.hr;
  return out;
}

/** The workouts of a day with the cuts and the speeds of the person applied: both belong to the workout as the app joins its pieces (the key of the first piece). */
export function applyCuts(date, exercises = [], value = null) {
  const map = mapOf(value);
  const keys = Object.keys(map).filter((k) => k.startsWith(`${date}|`) && (map[k].cut || map[k].seg));
  if (!keys.length) return exercises;
  const hit = new Map();
  for (const j of joinPieces(exercises)) {
    const k = exKey(date, j);
    if (map[k]?.cut || map[k]?.seg) hit.set(k, j);
  }
  if (!hit.size) return exercises;
  const inside = (e) =>
    [...hit.values()].some((j) => {
      if (String(e.type ?? '') !== String(j.type ?? '')) return false;
      const s = clockMin(e.start);
      const js = clockMin(j.start);
      if (s == null || js == null) return false;
      let je = clockMin(j.end);
      if (je != null && je < js) je += 1440;
      const es = s < js ? s + 1440 : s;
      return je == null ? s === js : es >= js && es <= je;
    });
  const rest = exercises.filter((e) => !inside(e));
  const done = [...hit.entries()].map(([k, j]) => {
    const cut = map[k].cut ? cutWorkout(j, map[k].cut) : j;
    return map[k].seg ? tempoWorkout(cut, map[k].seg) : cut;
  });
  return [...rest, ...done];
}

/** A workout as the watch recorded it, before the cut (for the window of its pulse curve and the cache of it). */
export function uncut(e) {
  if (!e?.cut) return e;
  const { cut, off, approx, fixed, ...rest } = e; // eslint-disable-line no-unused-vars
  return { ...rest, min: cut.min0, end: cut.end0 ?? null };
}
/** The clock time (HH:MM) at which the shown part of a workout begins: its start plus `off`. */
export function shownStart(e) {
  const s = clockMin(e?.start);
  if (s == null || !(e?.off > 0)) return e?.start ?? '';
  const m = (s + e.off) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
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
  const keep = { ...(map[key]?.fix > 0 ? { fix: map[key].fix } : {}), ...(cutOk(map[key]?.cut) ? { cut: map[key].cut } : {}), ...(map[key]?.nocut === true ? { nocut: true } : {}), ...(cleanSegs(map[key]?.seg) ? { seg: cleanSegs(map[key].seg) } : {}), ...(map[key]?.notempo === true ? { notempo: true } : {}), ...(joyWhole(map[key]?.joy) ? { joy: map[key].joy } : {}), ...(cleanNote(map[key]?.n) ? { n: map[key].n } : {}) };
  const fix = Object.keys(keep).length ? keep : null;
  const put = (v) => (v || fix ? (map[key] = { ...(fix ?? {}), ...(v ?? {}) }) : delete map[key]);
  if (answer === 'later') put({ skip: true });
  else if (answer in WORD_FEEL) put(map[key]?.w === answer ? null : { w: answer });
  else put(null);
  const keys = Object.keys(map).sort();
  // the oldest answers go, never a cut or minutes the person gave (they change numbers, an answer only says a word)
  const old = keys.filter((k) => !map[k].cut && !map[k].seg && !(map[k].fix > 0));
  for (const k of old.slice(0, Math.max(0, keys.length - MAX))) delete map[k];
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
