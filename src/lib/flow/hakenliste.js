/**
 * «Haken-Verlauf › Liste» (Noah 29.11.2026, Thread «Abhaken auf einen Blick verbessern», Punkt 5 des Pakets): every tick that was written,
 * one line each, newest first: date, time, activity, what exactly was logged and where it came from (which device, Strava, the watch, the
 * timer). The same lines open behind a number («Woher kommt die Zahl?», flow/belege.js). Pure rules, no page, no database.
 * Since 23.12.2026 (Noah «2a») each line has the ⋯ with «Nicht gemacht» (flow/nichtgemacht.js); nothing else is changed in this list.
 */
import { addDays, normAct } from '../flow.js';
import { mondayOf } from './hakenverlauf.js';
import { tickNote } from './notiztext.js';

/** The source of a tick: 'strava' | 'fitbit' | 'timer' | 'plan' | 'commute' | 'tp' | 'tennis' | 'hand'. */
export function sourceOf(e) {
  if (e?.src === 'tp') return 'tp';
  const v = e?.via;
  if (v === 'strava' || v === 'fitbit' || v === 'timer' || v === 'plan' || v === 'commute' || v === 'tennis') return v;
  return 'hand';
}

/** The words of the sources (German through t()). */
export const SOURCE_TEXT = {
  hand: 'By hand|hv',
  strava: 'Strava|hv',
  fitbit: 'Fitbit watch|hv',
  timer: 'Timer|hv',
  plan: 'From the plan|hv',
  commute: 'Ride to work|hv',
  tp: 'TrainingPeaks|hv',
  tennis: 'Tennis|hv',
};
export const DEVICE_TEXT = { phone: 'Phone|hv', computer: 'Computer|hv' };

/** A placeholder time: the tick has a day but no real clock time (imports, the days of a trip). */
const placeholder = (e) => !e?.at || e.at === `${e.day}T12:00:00.000Z`;

/** «HH:MM» of the tick in Europe/Zurich, or '' when the tick has no real time. */
let fmt;
export function timeOf(e) {
  if (placeholder(e)) return '';
  const ms = Date.parse(e.at);
  if (!Number.isFinite(ms)) return '';
  fmt ??= new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Zurich', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  return fmt.format(new Date(ms));
}

/**
 * The lines of a period: [{ day, items }] newest day first, in a day the newest tick first.
 * Each item: { id, day, time, actId, act (the activity or null when it is gone), n, min, sub, fbType, source, dev, rec, e }.
 * log: flowLog; acts: flowActs; from, to: the days (included); recorded: Map stravaId → the device that recorded the activity (recordedOf()).
 * rec: the recording device of a Strava tick (e.g. «Garmin Edge 1040»), '' when Strava does not know it.
 * note: the note of the tick (Noah 23.12.2026 «Notiz zu jedem Haken»; stravaNotes: Map stravaId → the note of the Strava activity), '' when there is none.
 */
export function listOf({ log = [], acts = [], from, to, recorded, stravaNotes = null } = {}) {
  const by = new Map(acts.map((a) => [a.id, normAct(a)]));
  const byDay = new Map();
  for (const e of log) {
    if (!e?.day || (from && e.day < from) || (to && e.day > to)) continue;
    const item = {
      id: e.id,
      day: e.day,
      time: timeOf(e),
      actId: e.actId,
      act: by.get(e.actId) ?? null,
      n: Number(e.n) > 0 ? Number(e.n) : 1,
      min: Number(e.min) > 0 ? Math.round(Number(e.min)) : null,
      sub: e.sub ? String(e.sub) : '',
      fbType: e.fbType ? String(e.fbType) : '',
      source: sourceOf(e),
      dev: e.dev === 'phone' || e.dev === 'computer' ? e.dev : '',
      rec: e.stravaId != null && recorded ? recorded.get(String(e.stravaId)) || '' : '',
      auto: !!e.auto,
      note: tickNote(e, stravaNotes),
      at: e.at ?? '',
      e,
    };
    const list = byDay.get(e.day) ?? [];
    list.push(item);
    byDay.set(e.day, list);
  }
  return [...byDay.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([day, items]) => ({ day, items: items.sort((x, y) => y.at.localeCompare(x.at) || x.id.localeCompare(y.id)) }));
}

/** The days of the list in weeks (Monday to Sunday), newest week first: [{ monday, days, n }]. */
export function weeksOf(days = []) {
  const weeks = new Map();
  for (const d of days) {
    const m = mondayOf(d.day);
    const w = weeks.get(m) ?? { monday: m, days: [], n: 0 };
    w.days.push(d);
    w.n += d.items.length;
    weeks.set(m, w);
  }
  return [...weeks.values()].sort((a, b) => b.monday.localeCompare(a.monday));
}

/** The period of the list: the days from `today - span + 1` to today (like the grid). */
export const rangeOfSpan = (today, span) => ({ from: addDays(today, -(span - 1)), to: today });

/**
 * The device that recorded each Strava activity (Noah 30.11.2026 «2a»): Map stravaId → «Garmin Edge 1040» … Only activities whose device Strava
 * knows are in it («Strava App» is a source, not a device: it says nothing about which one and stays out). rows: the activities (the summary is enough).
 */
export function recordedOf(rows = []) {
  const out = new Map();
  for (const r of rows) {
    const d = typeof r?.device === 'string' ? r.device.trim() : '';
    if (d && d !== 'Strava App') out.set(String(r.id), d);
  }
  return out;
}

/** The days of the list in months, newest month first: [{ month: 'YYYY-MM', days, n }]. For the old part of the list («All»), where weeks would be too many rows. */
export function monthsOf(days = []) {
  const months = new Map();
  for (const d of days) {
    const m = d.day.slice(0, 7);
    const x = months.get(m) ?? { month: m, days: [], n: 0 };
    x.days.push(d);
    x.n += d.items.length;
    months.set(m, x);
  }
  return [...months.values()].sort((a, b) => b.month.localeCompare(a.month));
}
