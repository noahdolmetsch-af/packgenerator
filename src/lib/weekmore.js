/**
 * «Wochenrückblick mit mehr Daten» (Noah 01.11.2026 «3c 5c»): the pure rules of the new tiles on the week review
 * (#/flow/review) and of the note and goal of a week. No database, no clock: every function gets its days.
 *
 *   bodyTiles    resting heart rate, HRV, sleep, steps and active-zone minutes of the week (Fitbit), each against
 *                the same days of the week before
 *   zonesWeek    time in the five heart rate zones of the week's activities
 *   bikesWeek    km and rides per bike (the Strava gear of the activities)
 *   outdoorWeek  weather (high, rain, sun) and appointments per day, from the daily values kept on this device
 *   noteOf, putNote   the week's own note, its goal and whether the goal was reached (db.settings 'weeknotes')
 * Health data is observation only: what was, never what is good.
 */
import { shiftDay, zoneSecs, isoWeek } from './training.js';
import { weekSums, weekEnd, dayValues, baseShare, trainStreak, SLEEP_Q } from './weekreview.js';
import { isoWeek as weekKey } from './kmbook.js';
import { pulsZahlen, sumSecs } from './flow/pulszahlen.js';

export const NOTES_KEY = 'weeknotes';
/** Weeks kept in the record of notes. */
export const KEEP_NOTE_WEEKS = 104;
const MAX_TEXT = 600;

const r1 = (x) => Math.round(x * 10) / 10;
const mean = (xs) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null);
const days = (monday, upto) => Array.from({ length: 7 }, (_, i) => shiftDay(monday, i)).filter((d) => d <= upto);

/** The Fitbit values of a week: [{ key, unit, how: 'mean' | 'sum', value, prev, diff, n, days: [{ day, v }] }]; a value with no day at all is left out. */
export const BODY = [
  { key: 'restingHr', unit: 'bpm', how: 'mean', get: (h) => h.restingHr },
  { key: 'hrvMs', unit: 'ms', how: 'mean', get: (h) => h.hrvMs },
  { key: 'sleep', unit: 'min', how: 'mean', get: (h) => h.sleep?.asleepMin },
  { key: 'steps', unit: 'steps', how: 'mean', get: (h) => h.steps },
  { key: 'azm', unit: 'min', how: 'sum', get: (h) => h.azm },
];

export function bodyTiles(health = [], monday, upto) {
  const by = new Map(health.filter((h) => h?.date).map((h) => [h.date, h]));
  const read = (m, to, get) => days(m, to).map((day) => ({ day, v: Number.isFinite(get(by.get(day) ?? {})) && get(by.get(day) ?? {}) > 0 ? get(by.get(day)) : null }));
  const out = [];
  for (const b of BODY) {
    const now = read(monday, upto, b.get);
    const before = read(shiftDay(monday, -7), shiftDay(upto, -7), b.get);
    const vs = now.filter((x) => x.v != null).map((x) => x.v);
    if (!vs.length) continue;
    const ps = before.filter((x) => x.v != null).map((x) => x.v);
    const agg = (xs) => (b.how === 'sum' ? xs.reduce((s, x) => s + x, 0) : mean(xs));
    const value = Math.round(agg(vs) * 10) / 10;
    const prev = ps.length ? Math.round(agg(ps) * 10) / 10 : null;
    out.push({ key: b.key, unit: b.unit, how: b.how, value, prev, diff: prev == null ? null : r1(value - prev), n: vs.length, days: now });
  }
  return out;
}

/**
 * «Aktivzonenminuten gegen das eigene Normal» (Noah 22.11.2026 «a», Thread «Alle Sportarten und Erholung», Schritt K): the active zone
 * minutes of a week next to YOUR usual week (the median of the weeks before, up to a year back, paused weeks left out) and the same
 * week a year ago. The guideline of the watch (150 a week) is only a line, never a goal or a rating (the page adds it). Only reading.
 * A week counts for the median when at least four of its days have a value (a half-synced week would pull the usual down).
 * health: db.healthDays; pauses: the Mondays of «Pause» weeks (week.pauses). → { normal, weeks, year } or null without a usual week.
 */
export const AZM_NORMAL_WEEKS = 52;
export const AZM_MIN_WEEKS = 4;
export const AZM_MIN_DAYS = 4;
const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
export function azmNormal(health = [], monday, upto = shiftDay(monday, 6), pauses = []) {
  const by = new Map(health.filter((h) => h?.date && Number.isFinite(h.azm) && h.azm > 0).map((h) => [h.date, h.azm]));
  const week = (m, to = shiftDay(m, 6)) => {
    const ds = days(m, to).filter((d) => by.has(d));
    return { n: ds.length, sum: ds.reduce((x, d) => x + by.get(d), 0) };
  };
  const sums = [];
  for (let i = 1; i <= AZM_NORMAL_WEEKS; i++) {
    const m = shiftDay(monday, -7 * i);
    if (pauses.includes(m)) continue;
    const w = week(m);
    if (w.n >= AZM_MIN_DAYS) sums.push(w.sum);
  }
  const yearMonday = shiftDay(monday, -364);
  const y = week(yearMonday, shiftDay(upto, -364));
  const year = y.n ? Math.round(y.sum) : null;
  if (sums.length < AZM_MIN_WEEKS) return year == null ? null : { normal: null, weeks: sums.length, year };
  return { normal: Math.round(median(sums)), weeks: sums.length, year };
}

/**
 * «Wochenrückblick: mehr Daten» (Noah 02.11.2026 «2b»): body weight, meditation minutes, trips and sleep phases of a week.
 * Each is null when the week has no value, never 0.
 */
const okKg = (v) => Number.isFinite(v) && v >= 30 && v <= 250;
/** The last weight of the days {day, kg}: from the weight entries of Ich › Gewicht (entries: [{ day, kg }]) and Fitbit/Apple days (weightKg, fitKg). */
export function weightWeek(entries = [], health = [], monday, upto) {
  const byDay = new Map();
  for (const h of health) {
    const kg = Number.isFinite(h?.weightKg) ? h.weightKg : h?.fitKg;
    if (h?.date && okKg(kg)) byDay.set(h.date, kg);
  }
  for (const e of entries) if (e?.day && okKg(e.kg)) byDay.set(e.day, e.kg); // an entry of your own wins over the watch
  const last = (m, to) => {
    const ds = days(m, to).filter((d) => byDay.has(d));
    return ds.length ? { day: ds.at(-1), kg: byDay.get(ds.at(-1)), n: ds.length } : null;
  };
  const now = last(monday, upto);
  if (!now) return null;
  const before = last(shiftDay(monday, -7), shiftDay(upto, -7));
  return { kg: r1(now.kg), day: now.day, n: now.n, prev: before ? r1(before.kg) : null, diff: before ? r1(now.kg - before.kg) : null };
}

/** Minutes and sessions of meditation (Aktiv ticks) in the days, against the same days of the week before. */
export function meditationWeek(log = [], monday, upto) {
  const sum = (m, to) => {
    const hits = log.filter((l) => l?.actId === 'meditation' && l.day >= m && l.day <= to && Number.isFinite(l.min) && l.min > 0);
    return { min: hits.reduce((s, l) => s + l.min, 0), n: hits.length };
  };
  const now = sum(monday, upto);
  if (!now.n) return null;
  const before = sum(shiftDay(monday, -7), shiftDay(upto, -7));
  return { ...now, prev: before.n ? before.min : null, diff: before.n ? now.min - before.min : null };
}

/** Trips (your own plans) that touch the days: [{ id, title, start, end, days }], oldest first; skipped trips are left out. */
export function tripsWeek(trips = [], monday, upto) {
  const out = [];
  for (const tr of trips) {
    if (!tr?.startDate || tr.skipped) continue;
    const start = String(tr.startDate).slice(0, 10);
    const n = Math.max(1, Number(tr.days) || 1);
    const end = shiftDay(start, n - 1);
    if (end < monday || start > upto) continue;
    out.push({ id: tr.id, title: tr.title || '', start, end, days: n });
  }
  return out.sort((a, b) => a.start.localeCompare(b.start));
}

/** Mean minutes per night in deep, REM and light sleep (and awake) over the nights with phases; null when no night has them. */
export function sleepPhasesWeek(health = [], monday, upto) {
  const by = new Map(health.filter((h) => h?.date).map((h) => [h.date, h.sleep]));
  const nights = days(monday, upto).map((d) => by.get(d)).filter((s) => s && [s.deepMin, s.remMin, s.lightMin].some((x) => Number.isFinite(x) && x > 0));
  if (!nights.length) return null;
  const m = (k) => {
    const v = nights.map((s) => s[k]).filter((x) => Number.isFinite(x) && x > 0);
    return v.length ? Math.round(mean(v)) : null;
  };
  return { deep: m('deepMin'), rem: m('remMin'), light: m('lightMin'), awake: m('awakeMin'), n: nights.length };
}

/**
 * Seconds per heart rate zone Z1–Z5 over the activities of the days → { secs: [5], total, z } or null without heart rate data.
 * `z` is the result of flow/pulszahlen.js (minutes and percent per zone, Z2, the three parts «Locker · Tempo · Hart», the highest pulse of the span).
 */
export function zonesWeek(acts = [], monday, upto, bounds) {
  const list = [];
  let max = null;
  for (const a of acts) {
    if (!a.day || a.day < monday || a.day > upto) continue;
    const z = zoneSecs(a.hist, bounds);
    if (!z) continue;
    list.push(z);
    if (Number.isFinite(a.hrMax) && a.hrMax > (max ?? 0)) max = a.hrMax;
  }
  const secs = sumSecs(list);
  const total = secs ? secs.reduce((s, x) => s + x, 0) : 0;
  return total ? { secs, total, z: pulsZahlen(secs, max) } : null;
}

/** Km and rides per bike → [{ id, name, km, n }] by km, biggest first; the Strava gear id names the bike (`gear`: [{ id, name }]). */
export function bikesWeek(acts = [], monday, upto, gear = []) {
  const names = new Map(gear.map((g) => [String(g.id), g.name]));
  const by = new Map();
  for (const a of acts) {
    if (!a.day || a.day < monday || a.day > upto || a.kind !== 'bike') continue;
    const id = a.gearId ? String(a.gearId) : '';
    const row = by.get(id) ?? { id, name: id ? (names.get(id) ?? '') : '', km: 0, n: 0 };
    row.km += Number(a.km) || 0;
    row.n += 1;
    by.set(id, row);
  }
  return [...by.values()].map((r) => ({ ...r, km: r1(r.km) })).filter((r) => r.km > 0 || r.n > 0).sort((a, b) => b.km - a.km);
}

/** Weather and appointments of each day of the week → { days: [{ day, tmax, rainMm, sunH, events }], hasWeather, hasEvents }. Days without a value stay null. */
export function outdoorWeek(weather = {}, events = {}, monday, upto) {
  const list = days(monday, upto).map((day) => ({ day, tmax: weather[day]?.tmax ?? null, rainMm: weather[day]?.rainMm ?? null, sunH: weather[day]?.sunH ?? null, events: Number.isFinite(events[day]) ? events[day] : null }));
  return { days: list, hasWeather: list.some((d) => d.tmax != null || d.rainMm != null || d.sunH != null), hasEvents: list.some((d) => d.events != null) };
}

/* ---------------------------------------------------------------- the note and the goal of a week */

const clean = (s) => (typeof s === 'string' ? s.trim().slice(0, MAX_TEXT) : '');

/** The stored record, cleaned: { weeks: { 'YYYY-Www': { note, goal, goalDone } } }. */
export function notesOf(value) {
  const weeks = {};
  for (const [k, v] of Object.entries(value?.weeks ?? {})) {
    if (!/^\d{4}-W\d{2}$/.test(k) || !v || typeof v !== 'object') continue;
    const row = { note: clean(v.note), goal: clean(v.goal), goalDone: !!v.goalDone };
    if (row.note || row.goal) weeks[k] = row;
  }
  return { weeks };
}

/** The note and goal of the week that starts on this Monday (empty texts when there are none). */
export const noteOf = (value, monday) => notesOf(value).weeks[weekKey(monday)] ?? { note: '', goal: '', goalDone: false };

/** The record with one week changed (only the given fields); an empty note and goal remove the week. */
export function putNote(value, monday, change) {
  const c = notesOf(value);
  const k = weekKey(monday);
  const row = { ...noteOf(value, monday), ...change };
  const weeks = { ...c.weeks };
  const next = { note: clean(row.note), goal: clean(row.goal), goalDone: !!row.goalDone && !!clean(row.goal) };
  if (next.note || next.goal) weeks[k] = next;
  else delete weeks[k];
  const keep = Object.keys(weeks).sort().slice(-KEEP_NOTE_WEEKS);
  return { weeks: Object.fromEntries(keep.map((x) => [x, weeks[x]])) };
}

/* ---------------------------------------------------------------- the course over several weeks (Noah 02.11.2026 «1a 3a») */

/** Weeks in a course. */
export const COURSE_WEEKS = 8;
/** The values a course can show: key → unit. A detail page is opened with ?k=<key>. */
export const COURSE = {
  restingHr: 'bpm',
  hrvMs: 'ms',
  sleep: 'min',
  steps: 'steps',
  azm: 'min',
  zones: 'pct',
  bikes: 'km',
  tmax: 'deg',
  rain: 'mm',
  hours: 'hours',
  sleepFelt: 'pt',
  streak: 'days',
  weight: 'kg',
  meditation: 'min',
  deep: 'min',
  rem: 'min',
};

/**
 * One value over the last COURSE_WEEKS weeks. The bars count every earlier week in full (Monday to Sunday) and the running week up to
 * today (Datenprüfung mit Noahs Backup 09.12.2026: «KW 48 1.7 h» war nur Montag bis Mittwoch und sah aus wie die ganze Woche; so schon in
 * docs/releases/wochenrueckblick-aeltere-wochen.md «Ältere Wochen zählen ganz»). Only the comparison `usual` meets the same days: the mean
 * of the weeks before, each up to the same weekday as the shown week, so a running week is never measured against whole weeks.
 * data: { acts, health, log, flowActs, answers, checks, weather, sessions? }.
 * → { key, unit, points: [{ monday, kw, value | null, same | null, hi }], usual (mean of `same` of the weeks before, or null), now, upto (last day
 *   of the shown week that counts), part (true while the shown week is still running) } or null for an unknown key.
 */
export function weekCourse(key, data, monday, today, bounds) {
  if (!COURSE[key]) return null;
  const upto = weekEnd(monday, today);
  const mean = (xs) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null);
  const valueOf = (m, to) => {
    const dayList = days(m, to);
    if (['restingHr', 'hrvMs', 'sleep', 'steps', 'azm'].includes(key)) return bodyTiles(data.health ?? [], m, to).find((t) => t.key === key)?.value ?? null;
    if (key === 'zones') return baseShare(data.acts ?? [], m, shiftDay(to, 1), bounds);
    if (key === 'bikes') {
      const km = (data.acts ?? []).filter((a) => a.kind === 'bike' && a.day >= m && a.day <= to).reduce((s, a) => s + (Number(a.km) || 0), 0);
      return km > 0 ? r1(km) : null;
    }
    if (key === 'tmax') {
      const v = dayList.map((d) => data.weather?.[d]?.tmax).filter(Number.isFinite);
      return v.length ? r1(mean(v)) : null;
    }
    if (key === 'rain') {
      const v = dayList.map((d) => data.weather?.[d]?.rainMm).filter(Number.isFinite);
      return v.length ? r1(v.reduce((s, x) => s + x, 0)) : null;
    }
    if (key === 'hours') {
      const secs = weekSums(data, m, to).secs;
      return secs > 0 ? r1(secs / 3600) : null;
    }
    if (key === 'sleepFelt') {
      const sv = dayValues(data, SLEEP_Q);
      const v = dayList.map((d) => sv.get(d)).filter(Number.isFinite);
      return v.length ? r1(mean(v)) : null;
    }
    if (key === 'weight') return weightWeek(data.weightEntries ?? [], data.health ?? [], m, to)?.kg ?? null;
    if (key === 'meditation') return meditationWeek(data.log ?? [], m, to)?.min ?? null;
    if (key === 'deep' || key === 'rem') return sleepPhasesWeek(data.health ?? [], m, to)?.[key] ?? null;
    if (key === 'streak') {
      const n = trainStreak(data, m, to);
      return n > 0 ? n : null;
    }
    return null;
  };
  const part = upto < shiftDay(monday, 6);
  const points = Array.from({ length: COURSE_WEEKS }, (_, i) => {
    const back = COURSE_WEEKS - 1 - i;
    const m = shiftDay(monday, -7 * back);
    const hi = back === 0;
    const value = valueOf(m, hi ? upto : shiftDay(m, 6)); // the bar: an earlier week in full, the shown week up to today
    const same = hi || !part ? value : valueOf(m, shiftDay(upto, -7 * back)); // the comparison: the same days as the shown week
    return { monday: m, kw: isoWeek(m), value, same, hi };
  });
  const before = points.slice(0, -1).map((p) => p.same).filter((v) => v != null);
  const usual = before.length ? r1(mean(before)) : null;
  return { key, unit: COURSE[key], points, usual, now: points.at(-1).value, upto, part };
}
