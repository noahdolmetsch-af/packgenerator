/**
 * «Eine freiwillige Erinnerung aufs Handy» (Noah 30.11.2026 «1-5a», Datenanalyse Teil D): one message a day at your usual time,
 * «Wie geht's? Ein Tipp.», off until you switch it on. The app offers it once, after three evenings with an answer, like the
 * evening-before reminder of a tour (remindlearn/EveOffer.svelte). It uses the phone messages of Ich › Erinnerungen aufs Handy
 * (push kind `moment`), so it needs no new server and no new cost. A day on which you already answered the evening questions gets none.
 *
 * The record (settings key `momentRemind`, travels in every backup and in the device sync):
 *   { at: 'HH:MM' | '', no: 'YYYY-MM-DD' | '' }
 *   at: the time of the message; no: the day you said «No, thanks» (the offer comes again after AGAIN_DAYS).
 * Pure functions, tested in tests/abfragen-erinnerung.test.js.
 */
import { addDays } from '../flow.js';

export const REMIND_KEY = 'momentRemind';
/** The settings record of the phone messages (push/schedule.js PUSH_KEY). */
export const PUSH_RECORD = 'push';
/** The evening core questions (the same as CORE.evening in kern.js, which tests/abfragen-erinnerung.test.js checks; kept here so the phone messages do not load the question engine). */
export const EVENING_IDS = ['spass.stimmung', 'erreicht.zufrieden'];
/** The morning core questions (the same as CORE.morning in kern.js, checked by tests/abfragen-erinnerung.test.js): one answer of them and the morning message stays away. */
export const MORNING_IDS = ['erholung.schlaf', 'erholung.akku'];
/** The midday round's questions that count as «answered at noon» for the 13:00 message (Noah «1a» 20.12.2026). */
export const MIDDAY_IDS = ['spass.stimmung', 'erholung.akku'];
export const MIN_EVENINGS = 3;
export const AGAIN_DAYS = 30;
/** The message never comes before this time (minutes), and the offer proposes at most this late. */
export const FROM_MIN = 18 * 60;
export const LATEST_MIN = 22 * 60 + 45;
/** The time when there is not enough to learn from: the evening round of Wi gaht's. */
export const STD_AT = '20:30';
/** The offer names a time this many minutes before you usually answer. */
export const LEAD = 15;

const HM = /^([01]\d|2[0-3]):[0-5]\d$/;
const isDay = (x) => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);
const pad = (n) => String(n).padStart(2, '0');
export const hmOfMin = (min) => `${pad(Math.floor(min / 60))}:${pad(min % 60)}`;
const minOfHm = (hm) => Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3, 5));

/** The stored record made safe. */
export function remindOf(value) {
  return { at: HM.test(value?.at ?? '') ? value.at : '', no: isDay(value?.no) ? value.no : '' };
}
/** The record after a time was chosen (switching on, or moving it). */
export const withAt = (value, at, std = STD_AT) => ({ ...remindOf(value), at: HM.test(at) ? at : std });
/** The record after «No, thanks». */
export const declined = (value, today) => ({ ...remindOf(value), no: today });

/** The evening answers (mood, satisfaction) from FROM_MIN on: the first one of each day → [{ day, min }], oldest first. */
export function eveningTimes(answers = []) {
  const ids = new Set(EVENING_IDS);
  const first = new Map();
  for (const a of answers) {
    if (!ids.has(a?.qid) || !isDay(String(a.at ?? '').slice(0, 10)) || !HM.test(String(a.at).slice(11, 16))) continue;
    const day = String(a.at).slice(0, 10);
    const min = minOfHm(String(a.at).slice(11, 16));
    if (min < FROM_MIN) continue;
    if (!first.has(day) || min < first.get(day)) first.set(day, min);
  }
  return [...first].map(([day, min]) => ({ day, min })).sort((a, b) => a.day.localeCompare(b.day));
}

/** The middle of the times (the lower one of the two middles for an even count). */
const middle = (mins) => {
  const s = [...mins].sort((a, b) => a - b);
  return s.length ? s[Math.floor((s.length - 1) / 2)] : null;
};

/**
 * The offer: { at } ('HH:MM', LEAD minutes before the middle of the evenings you answered, on a step of 15 and between FROM_MIN and
 * LATEST_MIN) or null. From MIN_EVENINGS evenings with an answer; not when it is already on, not for AGAIN_DAYS after «No, thanks».
 */
export function offerOf({ answers = [], rec = null, today, on = false } = {}) {
  if (on) return null;
  const r = remindOf(rec);
  if (r.no && addDays(r.no, AGAIN_DAYS) > today) return null;
  const times = eveningTimes(answers).slice(-8);
  if (times.length < MIN_EVENINGS) return null;
  const mid = middle(times.map((x) => x.min));
  const step = Math.round((mid - LEAD) / 15) * 15;
  return { at: hmOfMin(Math.min(LATEST_MIN, Math.max(FROM_MIN, step))) };
}

/**
 * The days that get a message: today (when its time has not passed and no evening question is answered yet) and the days after.
 * rec: the record (its `at`, else STD_AT); answeredToday: an evening question is answered today; nowHm: 'HH:MM' now.
 * → ['YYYY-MM-DD', …] (the caller builds the moment from the day and `at`).
 */
export function remindDays({ rec = null, today, nowHm = '00:00', answeredToday = false, ahead = 14, std = STD_AT } = {}) {
  const at = remindOf(rec).at || std;
  const days = [];
  for (let i = 0; i <= ahead; i++) {
    const day = addDays(today, i);
    if (i === 0 && (answeredToday || nowHm >= at)) continue;
    days.push(day);
  }
  return { at, days };
}
