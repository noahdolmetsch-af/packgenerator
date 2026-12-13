/**
 * «Spuren-Karte» (Noah «D und E» 13.12.2026, Skizze E): the week side by side in tracks, one column per day: movement (minutes), sleep of the night
 * after, resting pulse, mood. Only reading, nothing is saved, nothing is rated. Pure: no database, no clock.
 * The movement comes from the one calculation of weekcalc.js (`calc.items.sessions`, as «Woher?» lists it), the Fitbit days from `data.health`,
 * the mood from the week strip (weekreview.js weekStrip, the «Wi gaht's?» answers).
 *
 *   weekTracks   { days: [{ day, future, move, n, sleep, rhr, mood }], has, show, note }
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

export function weekTracks({ calc, health = [], strip = [], monday, today }) {
  const by = new Map((health ?? []).filter((h) => h?.date).map((h) => [h.date, h]));
  const sessions = calc?.items?.sessions ?? [];
  const days = strip.map((d) => {
    const mine = sessions.filter((s) => s.day === d.day);
    const rhr = by.get(d.day)?.restingHr;
    const future = d.day > today;
    const sleep = future || shiftDay(d.day, 1) > today ? null : sleepOf(by, d.day);
    return {
      day: d.day,
      future,
      n: mine.length,
      move: mine.length ? Math.round(mine.reduce((a, s) => a + (Number(s.min) || 0), 0)) : null,
      sleep,
      rhr: !future && Number.isFinite(rhr) && rhr > 0 ? Math.round(rhr) : null,
      mood: d.mood,
    };
  });
  const count = (k) => days.filter((d) => d[k] != null).length;
  const has = { move: count('move'), sleep: count('sleep'), rhr: count('rhr'), mood: count('mood') };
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
