/**
 * «Der Wochenplan lernt mit»: what the page of the week needs from your numbers, in one place (Noah «1c 2c 3b 4a 5b» 30.12.2026). Pure: the whole of «Form und
 * Erholung» (`form-data.js` formOf: day table, today's readiness, the felt mornings) goes in; the page puts the result into `tage.js` tageVorschlaege.
 *
 *   level   today's answer of «Für heute» (`flow/form/tagesantwort.js`), or null
 *   ideal   { long: weekday of your long day | null, longMins } from «Meine ideale Woche» (`idealwoche/rechnen.js`, the same 12 months)
 *   ridden  the days of this week up to yesterday that held a long day (LONG_H hours)
 *   zeit    erholungszeit() (the nights) and felt: gefuehlNach() (your mornings), each with its verdict
 *   need    { days, source: 'body' | 'felt' } the easy days after a long day your body or your feeling asked for, or null
 */
import { dayAnswer } from '../flow/form/tagesantwort.js';
import { windowOf, inWindow, weekdays, idealWeek } from '../idealwoche/rechnen.js';
import { shiftDays as addDays } from '../daymath.js';
import { erholungszeit, rowFor, LONG_H } from './zeit.js';
import { gefuehlNach } from './gefuehl.js';

export function tageEingang({ table, ready = null, feltBy = new Map(), today, monday, cfg = null }) {
  const level = ready ? (dayAnswer(ready)?.level ?? ready.level ?? null) : null;
  const win = windowOf(today);
  const wd = weekdays(inWindow(table, win.from, win.to));
  const week = idealWeek({ wd, plan: cfg });
  const ideal = { long: week.long, longMins: week.long != null && wd[week.long]?.sportH ? Math.round(wd[week.long].sportH * 60) : null };
  const ridden = [];
  for (let d = monday; d < today; d = addDays(d, 1)) if ((table.get(d)?.time ?? 0) / 3600 >= LONG_H) ridden.push(d);
  const zeit = erholungszeit(table, today);
  const felt = gefuehlNach(table, feltBy, today);
  const body = rowFor(zeit, { hours: LONG_H })?.verdict === 'dip' ? zeit.long.days : 0;
  const mind = felt.verdict === 'dip' ? felt.days : 0;
  const need = Math.max(body, mind) > 0 ? { days: Math.max(body, mind), source: body >= mind ? 'body' : 'felt' } : null;
  return { level, ideal, ridden, zeit, felt, need };
}
