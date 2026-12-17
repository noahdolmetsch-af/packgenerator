/**
 * «Spuren-Karte» (Noah «D und E» 13.12.2026, Skizze E): the week side by side in tracks, one column per day: movement (minutes), sleep of the night
 * after, resting pulse, mood. Only reading, nothing is saved, nothing is rated. Pure: no database, no clock.
 * The movement comes from the one calculation of weekcalc.js (`calc.items.sessions`, as «Woher?» lists it), the Fitbit days from `data.health`,
 * the mood from the week strip (weekreview.js weekStrip, the «Wi gaht's?» answers).
 *
 *   weekTracks   { days: [{ day, future, move, n, kinds, sleep, rhr, mood, hrv, steps, azm, zones }], has, show, note }
 *                kinds = the minutes of the day per sport [{ id, name, min }] (the colours of «Bewegen»); hrv, steps, azm = the Fitbit values of the day itself;
 *                zones = seconds per pulse zone Z1–Z5 of the day (the caller reads them, `zoneDays`: { 'YYYY-MM-DD': [5 seconds] })
 *   trackUsual   «Dein Üblich» behind the bars (Noah «2a» 13.12.2026): the middle half of the same weekday in the weeks before, and of the nights
 *   show         the card is worth drawing: movement on some day and at least two values in one more track
 *   note         one quiet sentence about the night after the longest day, or null (only with 3 other nights and 30 min difference)
 */
import { shiftDay } from './training.js';

/** The night after a day: the Fitbit day of the next morning (the date of a sleep is the day it ended). */
const MIN_OTHER_NIGHTS = 3;
const MIN_DIFF = 30; // minutes

const sleepOf = (by, day) => {
  const m = by.get(shiftDay(day, 1))?.sleep?.asleepMin;
  return Number.isFinite(m) && m > 0 ? m : null;
};

const whole = (v) => (Number.isFinite(v) && v > 0 ? Math.round(v) : null);

/** The minutes of a day per sport, biggest first (a sport without an id of its own is told by its name). */
function kindsOf(mine) {
  const by = new Map();
  for (const s of mine) {
    const id = s.actId ?? `name:${s.name}`;
    const row = by.get(id) ?? { id, name: s.nameDe ?? s.name ?? '', min: 0 };
    row.min += Number(s.min) || 0;
    by.set(id, row);
  }
  return [...by.values()].filter((k) => k.min > 0).map((k) => ({ ...k, min: Math.round(k.min) })).sort((a, b) => b.min - a.min);
}

export function weekTracks({ calc, health = [], strip = [], monday, today, zoneDays = {} }) {
  const by = new Map((health ?? []).filter((h) => h?.date).map((h) => [h.date, h]));
  const sessions = calc?.items?.sessions ?? [];
  const days = strip.map((d) => {
    const mine = sessions.filter((s) => s.day === d.day);
    const row = by.get(d.day);
    const future = d.day > today;
    const sleep = future || shiftDay(d.day, 1) > today ? null : sleepOf(by, d.day);
    const secs = future ? null : zoneDays?.[d.day];
    const zones = Array.isArray(secs) && secs.some((x) => x > 0) ? secs.map((x) => Math.max(0, Math.round(x))) : null;
    return {
      day: d.day,
      future,
      n: mine.length,
      move: mine.length ? Math.round(mine.reduce((a, s) => a + (Number(s.min) || 0), 0)) : null,
      kinds: kindsOf(mine),
      sleep,
      rhr: !future ? whole(row?.restingHr) : null,
      mood: d.mood,
      hrv: !future ? whole(row?.hrvMs) : null,
      steps: !future ? whole(row?.steps) : null,
      azm: !future ? whole(row?.azm) : null,
      zones,
    };
  });
  const count = (k) => days.filter((d) => d[k] != null).length;
  const has = { move: count('move'), sleep: count('sleep'), rhr: count('rhr'), mood: count('mood'), hrv: count('hrv'), steps: count('steps'), azm: count('azm'), zones: count('zones') };
  const show = has.move >= 1 && (has.sleep >= 2 || has.rhr >= 2 || has.mood >= 2);

  let note = null;
  const longest = days.filter((d) => (d.move ?? 0) > 0 && d.sleep != null).sort((a, b) => b.move - a.move)[0];
  if (show && longest) {
    const others = days.filter((d) => d.sleep != null && d.day !== longest.day);
    if (others.length >= MIN_OTHER_NIGHTS) {
      const rest = Math.round(others.reduce((a, d) => a + d.sleep, 0) / others.length);
      if (Math.abs(longest.sleep - rest) >= MIN_DIFF) note = { day: longest.day, move: longest.move, sleep: longest.sleep, rest, shorter: longest.sleep < rest };
    }
  }
  return { days, has, show, note };
}

/** The value p (0..1) of a sorted list by nearest rank (a real value of yours), as weekband.js and auswerten/normal.js. */
const at = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.round(p * (sorted.length - 1))))];
const halfOf = (xs) => {
  const v = [...xs].sort((a, b) => a - b);
  return { lo: at(v, 0.25), hi: at(v, 0.75) };
};
export const USUAL_MIN_WEEKS = 8; // like the band under the five numbers (weekband.js BAND_MIN)
export const USUAL_MIN_NIGHTS = 14;
const NIGHT_DAYS = 365; // 12 months, like the 52 weeks of «Üblich» (weekrhythm.js USUAL) and «üblich» everywhere (Noah «a» 16.12.2026)

/**
 * «Dein Üblich» for the tracks. `weeks` are the weeks before that count (usualWeeks of weekrhythm.js: breaks and empty weeks already left out).
 *   move   per weekday (Monday = 0): the middle half of the minutes that weekday had in those weeks (a rest day counts as 0), or null
 *   sleep  the middle half of the nights of the half year before `monday`, or null
 * → { move: [{ lo, hi } | null × 7], sleep: { lo, hi } | null, weeks } or null (fewer than USUAL_MIN_WEEKS weeks: no guessing)
 */
export function trackUsual({ weeks = [], health = [], monday }) {
  if (weeks.length < USUAL_MIN_WEEKS) return null;
  const perDay = Array.from({ length: 7 }, () => []);
  for (const w of weeks) {
    const mins = Array(7).fill(0);
    for (const s of w?.items?.sessions ?? []) mins[(new Date(`${s.day}T12:00:00Z`).getUTCDay() + 6) % 7] += Number(s.min) || 0;
    mins.forEach((m, i) => perDay[i].push(m));
  }
  const move = perDay.map((xs) => {
    const h = halfOf(xs);
    return h.hi > 0 ? { lo: Math.round(h.lo), hi: Math.round(h.hi) } : null;
  });
  const from = shiftDay(monday, -NIGHT_DAYS);
  const nights = (health ?? []).filter((h) => h?.date && h.date >= from && h.date < monday).map((h) => h.sleep?.asleepMin).filter((m) => Number.isFinite(m) && m > 0);
  const sleep = nights.length >= USUAL_MIN_NIGHTS ? halfOf(nights) : null;
  return { move, sleep, weeks: weeks.length };
}

/**
 * «Tagesblatt» und «Tag für Tag» (Noah «1a 2a» 13.12.2026): everything of ONE day of the week, only reading the same places as the week:
 * the sessions and rides of weekCalc (`calc.items`), the Fitbit days, the week strip (mood) and the ticks of the day (`log`).
 *   night before = the sleep of the Fitbit day itself (the date of a sleep is the morning it ended), night after = the next Fitbit day
 */
export function dayFacts({ calc, health = [], strip = [], log = [], names = new Map(), day, today }) {
  const by = new Map((health ?? []).filter((h) => h?.date).map((h) => [h.date, h]));
  const sleepAt = (d) => {
    const m = by.get(d)?.sleep?.asleepMin;
    return Number.isFinite(m) && m > 0 && d <= today ? Math.round(m) : null;
  };
  const rhr = by.get(day)?.restingHr;
  const sessions = (calc?.items?.sessions ?? []).filter((s) => s.day === day);
  const rides = (calc?.items?.rides ?? []).filter((r) => r.day === day);
  const ticked = [...new Set((log ?? []).filter((e) => e?.day === day).map((e) => names.get(e.actId) ?? e.actId))];
  const min = sessions.reduce((a, s) => a + (Number(s.min) || 0), 0);
  return {
    day,
    future: day > today,
    sessions,
    rides,
    min: sessions.length ? Math.round(min) : null,
    km: rides.length ? rides.reduce((a, r) => a + (Number(r.km) || 0), 0) : null,
    hm: rides.length ? Math.round(rides.reduce((a, r) => a + (Number(r.hm) || 0), 0)) : null,
    sleepBefore: day > today ? null : sleepAt(day),
    sleepAfter: sleepAt(shiftDay(day, 1)),
    rhr: day <= today && Number.isFinite(rhr) && rhr > 0 ? Math.round(rhr) : null,
    mood: strip.find((d) => d.day === day)?.mood ?? null,
    ticked,
  };
}
