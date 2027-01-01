/**
 * «Fenster der Woche» (Noah «1-5a» 01.01.2027, Idee C): one calm card on Heute that Noah opens himself. It looks at the next seven days and names the ONE day
 * that is a good window for a longer ride: dry and light (`wetter/kern.js` bestWindows), your body is ready (`erholung/`), the week plan leaves the day free
 * (`training.js` sessions) and no tour stands on it yet. Nothing is sent, nothing is written: a tap on «Create tour and packing list» is what makes a tour.
 * Pure, no clock, no database: the numbers go in, codes and numbers come out (the texts are made in the card). Tested in tests/fenster.test.js.
 */
import { shiftDays } from '../daymath.js';
import { tripEnd } from '../tripstate.js';
import { weekdayOf } from '../idealwoche/rechnen.js';
import { LONG_H } from '../erholung/zeit.js';
import { hoursOf } from '../vorschlaege/regeln.js';
import { KMS, KM_STD } from '../runde/kandidaten.js';
import { costWord } from '../wetter/kern.js';

/** A window is good up to this cost (`costWord`: good, ok); a worse one is no window. */
export const MAX_COST = 3.5;
/** A planned unit of this many minutes or more fills the day: no ride is proposed on it. */
export const FULL_MINS = 120;
/** The rides of these last days say how long your long rides are. */
export const HISTORY_DAYS = 90;
/** A ride counts for «your length» from this many km. */
export const LONG_KM = 25;
/** Without rides: the length of the round and the speed to estimate the hours with. */
export const KM_DEFAULT = KM_STD;

const median = (a) => {
  const s = [...a].sort((x, y) => x - y);
  return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : 0;
};

/**
 * The length of the round: the one of `KMS` that is nearest to the middle of your longer rides of the last 90 days (at least 3 such rides), else 60.
 * rides: `tempoRides` rows [{ date, km }]. → km
 */
export function kmOf(rides = [], today) {
  const from = shiftDays(today, -HISTORY_DAYS);
  const km = rides.filter((r) => r.use !== false && r.date && r.date >= from && r.date <= today && r.km >= LONG_KM).map((r) => r.km);
  if (km.length < 3) return KM_DEFAULT;
  const mid = median(km);
  return KMS.reduce((best, k) => (Math.abs(k - mid) < Math.abs(best - mid) ? k : best), KMS[0]);
}

/** The riding hours of a round of `km` with your pace (the rule of «Dein Tempo», or the standard), at least 1, whole hours up. */
export const hoursFor = (km, gainM, pace = null) => Math.max(1, Math.min(8, Math.ceil(hoursOf({ km, up: gainM ?? km * 8 }, pace) - 0.01)));

/** The days a tour holds (skipped and archived trips hold none). */
export function tripDays(trips = []) {
  const out = new Set();
  for (const t of trips) {
    if (!t?.startDate || t.skipped || t.archived) continue;
    const end = tripEnd(t) ?? t.startDate;
    for (let d = t.startDate, n = 0; d <= end && n < 40; d = shiftDays(d, 1), n++) out.add(d);
  }
  return out;
}

/** The minutes of planned units on a day (rest days of the plan count as free). */
export const plannedMins = (sessions = [], day) => sessions.filter((s) => s.day === day && !s.rest).reduce((sum, s) => sum + (Number(s.mins) || 0), 0);

/**
 * The days that are no good for a long ride because of your body: the days after a long day your own nights (or your mornings) needed, and today when the
 * answer of «Für heute» says tired. need: { days } or null; ridden: the long days of this week (`tageEingang`); sessions: the plan; level: today's answer.
 * → Set of days
 */
export function quietDays({ today, need = null, ridden = [], sessions = [], level = null } = {}) {
  const out = new Set();
  const long = new Set([...ridden, ...sessions.filter((s) => !s.rest && (Number(s.mins) || 0) >= LONG_H * 60).map((s) => s.day)]);
  if (need?.days > 0) for (const l of long) for (let k = 1; k <= need.days; k++) out.add(shiftDays(l, k));
  if (level === 'rest' || level === 'easy') out.add(today);
  return out;
}

/**
 * The days of the week in the order the card offers them: [{ day, date, start, end, cost, word, line, warnings, free, ideal, score }], best first.
 * days: `bestWindows(core, …).days`; today; trips; sessions (`training.js` planOf + rest); ideal: { long: weekday (0 = Monday) | null };
 * quiet: quietDays(); level: today's answer.
 * A day is left out when it rains or the window is worse than MAX_COST, a tour stands on it, a unit of FULL_MINS or more is planned, or your body asks for a quiet day.
 * The score is the cost of the window, a little less on your own long day and on a day without any plan (the weekend is no rule: you decide which day is free).
 */
export function offers({ days = [], today, trips = [], sessions = [], ideal = null, quiet = new Set() } = {}) {
  const held = tripDays(trips);
  const out = [];
  for (const d of days) {
    if (d.date < today || d.date > shiftDays(today, 6)) continue;
    if (d.cost > MAX_COST || held.has(d.date) || quiet.has(d.date)) continue;
    const mins = plannedMins(sessions, d.date);
    if (mins >= FULL_MINS) continue;
    const free = mins === 0;
    const isLong = ideal?.long != null && weekdayOf(d.date) === ideal.long;
    const score = Math.round((d.cost - (isLong ? 0.5 : 0) - (free ? 0.3 : 0)) * 100) / 100;
    out.push({ day: d.date, start: d.start, end: d.end, cost: d.cost, word: costWord(d.cost), line: d.line, warnings: d.warnings ?? [], free, plannedMins: mins, ideal: isLong, score });
  }
  return out.sort((a, b) => a.score - b.score || a.day.localeCompare(b.day));
}

/**
 * When nothing fits: the day that would be the nearest thing to a window (the lowest cost of the seven, no rule but the weather), or null.
 * → { day, start, end, cost } | null
 */
export function nearest(days = [], today) {
  const list = days.filter((d) => d.date >= today && d.date <= shiftDays(today, 6));
  const best = list.reduce((a, b) => (!a || b.cost < a.cost ? b : a), null);
  return best ? { day: best.date, start: best.start, end: best.end, cost: best.cost } : null;
}

/**
 * The line «Du»: what your own numbers say about the day. → { key, ... } or null (nothing is said without numbers; never an order).
 *   'tired'  today's answer says tired and the day is today or tomorrow (the card then does not offer today, but tomorrow may be the day)
 *   'ready'  the answer of today is normal or hard and the day is today or tomorrow
 *   'time'   the day is further away: after the last long day there is time (`need` is not asking for quiet days on it)
 *   null     no answer of the day and no ride to count from
 */
export function duLine({ day, today, level = null, need = null, ridden = [] } = {}) {
  const near = day <= shiftDays(today, 1);
  if (near && (level === 'rest' || level === 'easy')) return { key: 'tired' };
  if (near && level) return { key: 'ready' };
  if (!near && (ridden.length || need)) return { key: 'time', days: need?.days ?? 0 };
  return null;
}

/**
 * The line «Woche»: the long rides of this week so far and what the plan says about the day.
 * → { long: number of long days this week (ridden or planned up to the day before `day`), last: the day of the latest one | null, plan: 'free' | 'unit', mins }
 */
export function weekLine({ day, monday, ridden = [], sessions = [] } = {}) {
  const longPlanned = sessions.filter((s) => !s.rest && s.day >= monday && s.day < day && (Number(s.mins) || 0) >= LONG_H * 60).map((s) => s.day);
  const longs = [...new Set([...ridden.filter((d) => d >= monday && d < day), ...longPlanned])].sort();
  const mins = plannedMins(sessions, day);
  return { long: longs.length, last: longs.at(-1) ?? null, plan: mins > 0 ? 'unit' : 'free', mins };
}

/**
 * The closed line on Heute: `week` is the best offer, or null. → { key: 'day', day } | { key: 'none', day? } | null (nothing, while the weather is not there).
 */
export function closedLine({ core = null, best = null, near = null } = {}) {
  if (!core) return null;
  if (best) return { key: 'day', day: best.day };
  return { key: 'none', ...(near ? { day: near.day } : {}) };
}
