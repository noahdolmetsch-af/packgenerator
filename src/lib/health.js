/**
 * Fitbit über Google Health (Noah 14.10.2026 «ich möchte fitbit anbindung sofort»): the app side of
 * the daily values. Observation only: no score, no diagnosis, nothing is invented.
 *
 * - Table healthDays (db.js): one row per day { date, restingHr, hrvMs, sleep, steps, azm, src, at }.
 *   The same shape comes from the server (api/_lib/googledays.js) and from the one-time Fitbit file.
 * - Merge: per value the newer source wins; a value the new source does not have stays.
 * - Fetch: the server (api/google?step=days) with this device's Strava key. The first time the last
 *   90 days, later from 3 days before the last day held (sleep and HRV can arrive late).
 * The server keeps no health values; they live only in this app (and its backups).
 */
import { localDay } from './localday.js';
import { normalOf as usualMedian, NORMAL_DAYS as USUAL_DAYS, MIN as USUAL_MIN, yearAgo } from './auswerten/normal.js';
import { healthNormal } from './healthnormal.js';
import { readKey } from './strava/client.svelte.js';
import { FETCH_LIMIT_MS } from './ui/connstatus.js';

export const GOOGLE_URL = 'https://packgen-three.vercel.app/api/google';
/** db.settings: { lastSync, until, fetch } (in backups). */
export const HEALTH_KEY = 'health';
/** The values a day can hold, in the order the app shows them. */
export const VALUES = ['sleep', 'restingHr', 'hrvMs', 'steps', 'azm'];
/**
 * «Alle Werte» (Noah 27.10.2026 «alle holen, zumindest optional anzeigen»): numbers per day (VO₂max, the
 * watch's distance in km, floors, climbed metres, weight and body fat from Fitbit, lowest and mean pulse).
 */
export const MORE_NUM = ['vo2max', 'distKm', 'floors', 'climbM', 'fitKg', 'bodyFat', 'hrMin', 'hrAvg'];
/**
 * …and values with a shape: minutes per activity level { sed, light, mod, very } and per pulse zone
 * { light, mod, vig, peak }, the Fitbit workouts [{ type, name, start, end, min, kcal?, km?, hr?, azm? }],
 * per hour the steps and the mean pulse (24 places, null = no value), the VO₂max level (text) and «estimated».
 * «Alle Fitbit-Daten» (Noah 07.12.2026 «2a» «3a»): a workout may also carry zoneMin { light, mod, vig, peak } (minutes in the watch's zones),
 * splits and laps [{ s: seconds, m?: metres, hr?: pulse }]; a day may carry hrBounds { light: [min, max], … } (the watch's own pulse zones).
 */
export const MORE_SHAPED = ['levels', 'hrZones', 'hrBounds', 'exercises', 'stepH', 'hrH', 'vo2level', 'vo2est'];
/** One workout kept as it came; the newer parts (zoneMin, splits, laps) are checked and dropped when they do not fit. */
function cleanExercise(e) {
  const { zoneMin, splits, laps, ...rest } = e;
  const out = { ...rest };
  const zm = zoneMin && typeof zoneMin === 'object' && !Array.isArray(zoneMin) ? Object.fromEntries(Object.entries(zoneMin).filter(([k, x]) => ['light', 'mod', 'vig', 'peak'].includes(k) && Number.isFinite(x) && x >= 0)) : null;
  if (zm && Object.keys(zm).length) out.zoneMin = zm;
  for (const [k, list] of [['splits', splits], ['laps', laps]]) {
    const rows = Array.isArray(list) ? list.filter((r) => r && Number.isFinite(r.s) && r.s > 0).slice(0, 60).map((r) => ({ s: r.s, ...(Number.isFinite(r.m) ? { m: r.m } : {}), ...(Number.isFinite(r.hr) ? { hr: r.hr } : {}) })) : [];
    if (rows.length >= 2) out[k] = rows;
  }
  return out;
}
const finOrNull = (v) => (v === null || Number.isFinite(v) ? v : undefined);
/** One shaped value checked, or undefined when it does not fit. */
export function cleanShaped(k, v) {
  if (k === 'hrBounds') {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return undefined;
    const out = {};
    for (const z of ['light', 'mod', 'vig', 'peak']) {
      const b = v[z];
      if (Array.isArray(b) && b.length === 2 && b.every(Number.isFinite) && b[0] > 0 && b[1] >= b[0]) out[z] = [b[0], b[1]];
    }
    return Object.keys(out).length ? out : undefined;
  }
  if (k === 'levels' || k === 'hrZones') {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return undefined;
    const out = Object.fromEntries(Object.entries(v).filter(([, x]) => Number.isFinite(x)));
    return Object.keys(out).length ? out : undefined;
  }
  if (k === 'stepH' || k === 'hrH') {
    if (!Array.isArray(v) || v.length !== 24) return undefined;
    const out = v.map(finOrNull);
    return out.some((x) => x === undefined) ? undefined : out;
  }
  if (k === 'exercises') {
    if (!Array.isArray(v)) return undefined;
    const out = v.filter((e) => e && typeof e === 'object' && Number.isFinite(e.min)).slice(0, 20).map(cleanExercise);
    return out.length ? out : undefined;
  }
  if (k === 'vo2level') return typeof v === 'string' && v ? v.slice(0, 30) : undefined;
  if (k === 'vo2est') return v === true ? true : undefined;
  return undefined;
}
/**
 * Kept as well, without their own switch (Garmin-Übersicht 20.10.2026): calories of the day, active
 * calories, highest pulse; «Körperwerte»: oxygen saturation (%), breathing rate, skin temperature (°C
 * difference to your normal). Apple Health export (27.10.2026): VO2max (ml/kg/min) and body weight (kg).
 */
export const EXTRA = ['kcal', 'kcalActive', 'hrMax', 'spo2', 'breath', 'skinTemp', ...MORE_NUM, ...MORE_SHAPED, 'weightKg'];
export const FIRST_DAYS = 90;
/**
 * Raised when the server reads new values (2: calories, highest pulse, oxygen, breathing, skin
 * temperature, 21.10.2026): the next fetch takes the last FILL_DAYS days again, once.
 */
// 3 (22.10.2026): the nights since 12 Oct had no civil day; once again the last 30 days, so sleep fills in.
// 4 (27.10.2026 «Alle Werte»): VO₂max, distance, floors, workouts, hours …: once the whole 90 days again.
// 5 (07.12.2026 «Alle Fitbit-Daten»): splits, laps and the time in the watch's zones per workout, and the watch's own pulse zones per day: once the whole 90 days again.
export const FILL_V = 5;
export const FILL_DAYS = 90;
const minDay = (a, b) => (a < b ? a : b);
export const AGAIN_DAYS = 3;

export class HealthError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}

/** «iso» plus n calendar days (UTC arithmetic on a date string, no time zone involved). */
export function addDays(iso, n) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** A row as stored: only known values, numbers checked. Null when it is not a day. */
export function cleanDay(r) {
  if (!r || !/^\d{4}-\d{2}-\d{2}$/.test(r.date ?? '')) return null;
  const out = { date: r.date };
  for (const k of ['restingHr', 'hrvMs', 'steps', 'azm', ...EXTRA]) {
    if (MORE_SHAPED.includes(k)) {
      const v = cleanShaped(k, r[k]);
      if (v !== undefined) out[k] = v;
    } else if (Number.isFinite(r[k])) out[k] = r[k];
  }
  if (r.sleep && Number.isFinite(r.sleep.asleepMin)) out.sleep = { ...r.sleep };
  return out;
}

/** The old row with the new values on top (per value the newer source wins). */
export function mergeDay(old, neu, src, at) {
  const out = { ...(old ?? {}), date: neu.date };
  for (const k of [...VALUES, ...EXTRA]) if (neu[k] !== undefined) out[k] = neu[k];
  return { ...out, src, at };
}

/** Writes the rows; returns how many days changed or were new. */
export async function saveDays(db, rows, { src = 'google', at = new Date().toISOString() } = {}) {
  const clean = rows.map(cleanDay).filter(Boolean);
  if (!clean.length) return 0;
  let changed = 0;
  await db.transaction('rw', db.healthDays, async () => {
    const old = await db.healthDays.bulkGet(clean.map((r) => r.date));
    const next = clean.map((r, i) => {
      const m = mergeDay(old[i], r, src, at);
      const same = old[i] && [...VALUES, ...EXTRA].every((k) => JSON.stringify(old[i][k]) === JSON.stringify(m[k]));
      if (!same) changed++;
      return same ? old[i] : m;
    });
    await db.healthDays.bulkPut(next);
  });
  return changed;
}

/** Which days to ask for: { from, to } (both inclusive, at most 90 days). */
export function rangeToFetch(lastDay, today) {
  const first = addDays(today, -(FIRST_DAYS - 1));
  if (!lastDay) return { from: first, to: today };
  const from = addDays(lastDay, -AGAIN_DAYS);
  return { from: from < first ? first : from, to: today };
}

/** How long one call may take before the app stops waiting (Noah 1.11.2026: «Holt …» never ended). */
export const CALL_TIMEOUT_MS = 60000;
/** One call to the server. Throws HealthError with the server's code (network: no answer at all, timeout: too slow). */
export async function call(step, { method = 'GET', body = null, params = {}, key = readKey(), doFetch = (...a) => fetch(...a), timeoutMs = CALL_TIMEOUT_MS } = {}) {
  if (!key) throw new HealthError('unauthorized');
  const headers = { Authorization: `Bearer ${key}` };
  if (body) headers['Content-Type'] = 'application/json';
  const ctl = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => ((timedOut = true), ctl.abort()), timeoutMs);
  try {
    let res;
    try {
      res = await doFetch(`${GOOGLE_URL}?${new URLSearchParams({ step, ...params })}`, { method, headers, body: body ? JSON.stringify(body) : undefined, signal: ctl.signal });
    } catch {
      throw new HealthError(timedOut ? 'timeout' : 'network');
    }
    return await readAnswer(res, () => timedOut);
  } finally {
    clearTimeout(timer);
  }
}

async function readAnswer(res, wasTimeout) {
  let data;
  try {
    data = await res.json();
  } catch {
    if (wasTimeout()) throw new HealthError('timeout');
    data = null;
  }
  if (!res.ok || !data || data.ok === false) throw new HealthError(data?.code ?? data?.error ?? 'server_error');
  return data;
}

/** The days from..to cut into windows of at most `size` days, oldest first. */
export function windows(from, to, size = WINDOW_DAYS) {
  const out = [];
  for (let a = from; a <= to; a = addDays(a, size)) {
    const b = addDays(a, size - 1);
    out.push({ from: a, to: b < to ? b : to });
  }
  return out;
}
/** One request asks for at most this many days: a long one took the server minutes and never ended. */
export const WINDOW_DAYS = 30;

/** Fetch the missing days and keep them. Returns { from, to, changed, missing (values Google did not give) }. */
export async function syncHealth(db, { c = call, now = new Date(), onProgress = null, limitMs = FETCH_LIMIT_MS, clock = () => Date.now() } = {}) {
  const startedAt = clock();
  const last = await db.healthDays.orderBy('date').last();
  const old = (await db.settings.get(HEALTH_KEY))?.value ?? {};
  const range = rangeToFetch(last?.date ?? null, localDay(now));
  // once after new values came to the server (calories, oxygen, …): the last FILL_DAYS days again
  const from = last && old.fill !== FILL_V ? minDay(range.from, addDays(localDay(now), -(FILL_DAYS - 1))) : range.from;
  const to = range.to;
  const at = now.toISOString();
  let changed = 0;
  const missingAll = new Set();
  // window by window, the newest first (Noah 2.11.2026: the old order needed three slow calls before today's
  // days came, and a stop in between started again at the oldest). What has come is kept at once. When an older
  // window fails after a newer one came, the fetch ends quietly and tries the older days again next time.
  let incomplete = false;
  let got = 0;
  const wins = windows(from, to).reverse();
  const daysOf = (w) => Math.round((Date.parse(`${w.to}T12:00:00Z`) - Date.parse(`${w.from}T12:00:00Z`)) / 864e5) + 1;
  const total = wins.reduce((n, w) => n + daysOf(w), 0);
  let doneDays = 0;
  onProgress?.({ done: 0, total });
  for (const w of wins) {
    // Noah 03.11.2026 «1a»: a whole fetch ends after 2 minutes; what came is kept, the older days follow next time
    if (got && clock() - startedAt > limitMs) {
      incomplete = true;
      break;
    }
    let r;
    try {
      r = await c('days', { params: { from: w.from, to: w.to } });
    } catch (err) {
      if (!got) throw err;
      incomplete = true;
      break;
    }
    got++;
    doneDays += daysOf(w);
    onProgress?.({ done: doneDays, total });
    const { days, missing } = r;
    changed += await saveDays(db, days ?? [], { src: 'google', at });
    for (const m of Array.isArray(missing) ? missing : []) missingAll.add(m);
  }
  const prev = (await db.settings.get(HEALTH_KEY))?.value ?? {};
  const until = (await db.healthDays.orderBy('date').last())?.date ?? null;
  await db.settings.put({ key: HEALTH_KEY, value: { ...prev, lastSync: at, until, ...(incomplete ? {} : { fill: FILL_V }) } });
  return { from, to, changed, missing: [...missingAll] };
}

/** The latest day (up to «today») that has value k, or null. */
export function latest(rows, k, today) {
  for (let i = rows.length - 1; i >= 0; i--) if (rows[i].date <= today && rows[i][k] !== undefined) return rows[i];
  return null;
}

/**
 * «Dein Normal» (Noah «1 a» 29.11.2026: one rule at every place): the median of value k over the 12 months (365 days)
 * before «today», the same period as Auswerten › «Dein Normal» (at least 7 values), or null. For sleep the minutes asleep.
 */
export const NORMAL_DAYS = USUAL_DAYS;
export function normalOf(rows, k, today, days = NORMAL_DAYS) {
  // The calculation is the one of auswerten/normal.js (Noah 07.12.2026, Fund B3: one place for «üblich»), reached through healthnormal.js (no runes, so wohl.js can use it too).
  return healthNormal(rows, k, today, days);
}

/**
 * «üblich» on Heute (Noah «4a» 16.12.2026, one «üblich» everywhere): the usual range of value k, the middle half of the 12 months
 * before «today», the same rule and the same numbers as «Übliche Spanne» on Auswerten › Stand (auswerten/normal.js, at least 30 days).
 * rows: healthDays rows (for sleep the minutes asleep) or, with `table`, a day table { day → row } and its key. → { lo, hi, median, n (days with a value) } or null.
 */
export function spanOf(rows, k, today, table = null) {
  const tab = table ?? new Map((rows ?? []).filter((r) => r?.date).map((r) => [r.date, { [k]: k === 'sleep' ? r.sleep?.asleepMin : r[k] }]));
  const n = usualMedian(tab, k, today, NORMAL_DAYS, USUAL_MIN);
  return n ? { lo: n.q1, hi: n.q3, median: n.median, n: n.n } : null;
}

/**
 * «Vor einem Jahr war es so» on Heute (Noah «alle Ideen 1-9» 29.12.2026, Idee 1): the middle of the last 4 weeks next to the same 4 weeks a year ago,
 * the one calculation of auswerten/normal.js (yearAgo). table: a day table { day → row }, k its key. → { now, then, nNow, nThen, from, to } or null.
 */
export function yearOf(table, k, today) {
  return yearAgo(table, k, today);
}

/** Active zone minutes of the week (Monday to «today»). */
export function weekAzm(rows, today) {
  const wd = (new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7;
  const monday = addDays(today, -wd);
  return rows.filter((r) => r.date >= monday && r.date <= today).reduce((s, r) => s + (r.azm ?? 0), 0);
}

/** The weekly goal for the active zone minutes (db.settings AZM_WEEK_KEY { of }, in backups). */
export const AZM_WEEK_KEY = 'azmWeek';
export const AZM_WEEK_OF = 150;
export const azmWeekOf = (v) => (Number.isFinite(Number(v?.of)) && Number(v.of) > 0 ? Math.round(Number(v.of)) : AZM_WEEK_OF);

/**
 * Aktiv (Noah 19.10.2026 «1b»): the active zone minutes of this week, Monday to Sunday, one entry per day.
 * min is null for a day without a value and for days after «today». sum counts up to «today».
 */
export function azmWeek(rows, today) {
  const wd = (new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7;
  const monday = addDays(today, -wd);
  const by = new Map((rows ?? []).filter((r) => Number.isFinite(r?.azm)).map((r) => [r.date, r.azm]));
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(monday, i);
    return { date, min: date <= today && by.has(date) ? by.get(date) : null, future: date > today, today: date === today };
  });
  return { monday, days, sum: days.reduce((s, d) => s + (d.min ?? 0), 0), any: days.some((d) => d.min !== null) };
}

/**
 * Fitbit überall (Noah 20.10.2026 22:21): the movement of one Fitbit day, the same rule as the
 * Check-Fragen step sport.bewegung: active zone minutes ≥ 30 or ≥ 12000 steps is a «Bergziege» (1),
 * ≥ 10 minutes or ≥ 5000 steps a «Spaziergänger» (0.5), else a «Faultier» (0). null without azm and steps.
 */
export const MOVE_RULE = { goatAzm: 30, walkerAzm: 10, goatSteps: 12000, walkerSteps: 5000 };
export function moveStep(row) {
  const azm = Number.isFinite(row?.azm) ? row.azm : null;
  const steps = Number.isFinite(row?.steps) ? row.steps : null;
  if (azm == null && steps == null) return null;
  if ((azm ?? 0) >= MOVE_RULE.goatAzm || (steps ?? 0) >= MOVE_RULE.goatSteps) return 1;
  if ((azm ?? 0) >= MOVE_RULE.walkerAzm || (steps ?? 0) >= MOVE_RULE.walkerSteps) return 0.5;
  return 0;
}
