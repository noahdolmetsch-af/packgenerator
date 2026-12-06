/**
 * «Erinnerung lernt deine Zeit» für die Draussen-Challenge (Lern-Paket Stufe 3, Noah «3a» 05.12.2026): the app looks at when you really go
 * out (the start of your Strava outdoor activities, the first one of each day) and, once it knows your usual time, offers to move the phone
 * reminder to a quarter of an hour before it. Only an offer, never by itself; «No, thanks» is remembered (remindlearn/learn.js declineOut).
 * Pure functions on the rows of outdoorquelle.js outdoorActs; tested in tests/remindlearn.test.js.
 */
import { isOutdoor } from '../outdoor.js';
import { middle, LEAD, MIN_GAP } from './learn.js';

/** The days looked at, and how many of them must have a start before anything is offered. */
export const WINDOW_DAYS = 21;
export const MIN_DAYS = 8;
/** A start counts from this many seconds of moving time (a short walk to the bus is no start) and from this hour. */
export const MIN_MOVING_S = 15 * 60;
export const FROM_HOUR = 6;

const zurichHm = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Zurich', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
/** Minutes after midnight of the start of a Strava row (its local `time` «07:10», else its ISO `start` in Zurich time), or null. */
export function startMinutes(a) {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(a?.time ?? ''));
  if (m) return Number(m[1]) * 60 + Number(m[2]);
  if (!a?.start) return null;
  const d = new Date(a.start);
  if (Number.isNaN(d.getTime())) return null;
  const [h, mi] = zurichHm.format(d).split(':').map(Number);
  return h * 60 + mi;
}

const addDaysIso = (iso, n) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/** The first start of each day in the last WINDOW_DAYS days before `today`: { 'YYYY-MM-DD': minutes }. */
export function dayStarts(acts = [], today) {
  const from = addDaysIso(today, -WINDOW_DAYS);
  const out = {};
  for (const a of acts ?? []) {
    if (!a?.day || a.day < from || a.day >= today || !isOutdoor(a) || !(Number(a.movingS) >= MIN_MOVING_S)) continue;
    const min = startMinutes(a);
    if (min == null || min < FROM_HOUR * 60) continue;
    if (!(a.day in out) || min < out[a.day]) out[a.day] = min;
  }
  return out;
}

/** The offer: { usual, at, days } (minutes) or null. current: the reminder time today as «HH:MM»; no: the minute you said «No, thanks» to. */
export function outdoorOffer(acts, today, current, no = null) {
  const starts = Object.values(dayStarts(acts, today));
  if (starts.length < MIN_DAYS) return null;
  const usual = middle(starts);
  const at = Math.min(1425, Math.max(0, Math.floor((usual - LEAD) / 15) * 15));
  const now = Number(String(current).slice(0, 2)) * 60 + Number(String(current).slice(3, 5));
  if (!Number.isFinite(now) || Math.abs(at - now) < MIN_GAP || no === at) return null;
  return { usual, at, days: starts.length };
}
/** Minutes after midnight as «HH:MM». */
export const hmOf = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
