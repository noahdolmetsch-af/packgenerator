/**
 * «Der Wochenplan lernt mit» (Noah «alle Ideen 1-9» 29.12.2026, Idee 7; Noah «1c 2c 3b 4a 5b» 30.12.2026): the app proposes a hard or an easy unit for the days
 * of the week, with its reason, and never writes anything by itself: a tap opens the window of «Vorschläge übernehmen» (`ui/PlanSheet.svelte`), where you
 * choose day, time and minutes. Pure, no clock, no database: the page reads the numbers and writes the plan.
 *
 * What the proposal looks at (4a, all four together):
 *   Antwort des Tages   today's answer of «Für heute» (`flow/form/tagesantwort.js` dayAnswer: 'rest' | 'easy' | 'normal' | 'hard'): tired → an easy unit today,
 *                       fresh and no hard day yet this week → a hard unit today
 *   Meine ideale Woche  the weekday of your long ride (`idealwoche/rechnen.js` idealWeek: long) is the day for a hard unit
 *   Wetter              no hard unit outside on a wet day (the forecast of the page: wet[day] = true)
 *   Erholungszeit       after a long day or a big stretch, the days your own nights needed (`erholung/zeit.js`, and your felt energy, `erholung/gefuehl.js`) are easy days;
 *                       with the verdict «none» no easy day is proposed for that reason
 * Remembering (5b): «Nie mehr vorschlagen» writes the weekday and the kind (`never`, `erholung/lernen.js`); such a proposal never comes again.
 *
 * Rules that keep the week sane: no hard unit next to a hard day (planned, or a long day that was ridden), at most MAX_HARD hard units in a week, nothing on a day
 * that holds a unit already or lies in the past, nothing on days of holidays that pause the plan.
 */
import { shiftDays as addDays } from '../daymath.js';
import { weekdayOf } from '../idealwoche/rechnen.js'; // 0 = Monday, the same count as `ideal.long`
import { loadOf } from '../training/tpauswahl.js'; // 'H' | 'M' | 'L' of a session: from its zone, else from its name (Schwelle, Tempo, Intervalle …)

export const KINDS = ['hard', 'light'];
/** At most this many hard units are proposed (with the hard ones already in the plan) in one week. */
export const MAX_HARD = 2;
/** A planned session counts as a hard day from this many minutes, or when its zone or its name says hard (`training/tpauswahl.js` loadOf). */
export const HARD_MINS = 150;
/** The minutes of a proposed hard unit, when your own long day gives none, and of an easy one. */
export const HARD_FALLBACK = 90;
export const LIGHT_MINS = 45;
export const HARD_ZONE = 4;
export const LIGHT_ZONE = 2;

const ORDER = ['rest', 'easy', 'normal', 'hard'];
const round15 = (m) => Math.max(15, Math.round(m / 15) * 15);

/** The key under which «Nie mehr vorschlagen» is remembered: the weekday (0 = Monday) and the kind. */
export const neverKey = (day, kind) => `${weekdayOf(day)}|${kind}`;

/** Is a planned session a hard day? */
export const hardSession = (s) => !!s && !s.rest && (loadOf(s) === 'H' || (Number(s.mins) || 0) >= HARD_MINS);

/**
 * The proposals of the week: [{ key, src: 'tag', kind: 'hard'|'light', day, mins, zone, why: [code] }], oldest day first.
 *
 * week7: the seven days (YYYY-MM-DD); today; level: the answer of today ('rest'|'easy'|'normal'|'hard') or null;
 * ideal: { long: weekday (0 = Monday) | null, longMins?: minutes of your long day } or null;
 * wet: { [day]: true } days with rain; sessions: the plan of the week (a day holding one gets no proposal), the rest days are `rest: true` entries;
 * ridden: days of this week that held a long day already (`erholung/zeit.js` loadDays); free: days that are paused (holidays);
 * need: { days, source: 'body' | 'felt' } how many days after a long day are easy ones (0 / null: none);
 * never: the remembered keys (neverKey).
 * why codes: 'tired' · 'fresh' · 'ideal-long' · 'dry' · 'after-long' (body) · 'after-felt' (your felt energy) · 'no-hard' (no hard unit yet this week)
 */
export function tageVorschlaege({ week7 = [], today, level = null, ideal = null, wet = {}, sessions = [], ridden = [], free = [], need = null, never = [] } = {}) {
  const open = (d) => d >= today && week7.includes(d) && !free.includes(d) && !sessions.some((s) => s.day === d && !s.rest);
  const hardDays = [...new Set([...sessions.filter(hardSession).map((s) => s.day), ...ridden])];
  const nextToHard = (d) => hardDays.includes(addDays(d, -1)) || hardDays.includes(addDays(d, 1)) || hardDays.includes(d);
  const tired = level === 'rest' || level === 'easy';
  const out = [];
  const taken = new Set();
  const put = (kind, day, why, extra = {}) => {
    if (taken.has(day) || !open(day) || never.includes(neverKey(day, kind))) return false;
    taken.add(day);
    out.push({ key: `t|${kind}|${day}`, src: 'tag', kind, day, mins: kind === 'hard' ? round15(ideal?.longMins || HARD_FALLBACK) : LIGHT_MINS, zone: kind === 'hard' ? HARD_ZONE : LIGHT_ZONE, why, ...extra });
    return true;
  };

  // 1. easy days: tired today, and the days your body or your feeling needed after a long day
  if (tired) put('light', today, ['tired']);
  if (need?.days > 0) {
    const code = need.source === 'felt' ? 'after-felt' : 'after-long';
    for (const l of hardDays) for (let k = 1; k <= need.days; k++) put('light', addDays(l, k), [code]);
  }

  // 2. hard days: the weekday of your long ride, and today when you are fresh and the week has no hard day yet
  let hard = hardDays.filter((d) => week7.includes(d)).length;
  const hardOk = (d) => hard < MAX_HARD && !wet[d] && !nextToHard(d) && !(d === today && tired);
  const longDay = ideal?.long != null ? week7.find((d) => weekdayOf(d) === ideal.long && open(d)) : null;
  if (longDay && hardOk(longDay)) {
    const why = ['ideal-long', ...(wet[longDay] === false ? ['dry'] : []), ...(longDay === today && ORDER.indexOf(level) >= 2 ? ['fresh'] : [])];
    if (put('hard', longDay, why)) hard++;
  }
  if (!hard && level === 'hard' && hardOk(today) && !taken.has(today)) {
    if (put('hard', today, ['fresh', 'no-hard'])) hard++;
  }
  return out.sort((a, b) => a.day.localeCompare(b.day) || a.kind.localeCompare(b.kind));
}
