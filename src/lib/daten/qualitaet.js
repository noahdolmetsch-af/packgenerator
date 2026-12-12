/**
 * «Datenqualität» (Noah «D3» 10.12.2026, Datenprüfung mit seinem Backup): what in your data the numbers cannot count well yet, in one list
 * on Ich › Daten und Backup, each line with the place where you fix it. Only reading; the weeks come from the one week calculation
 * (weekcalc.js `dropped`, Noah «D2»), never from the raw rows again (tests/zahlen-stellen.test.js).
 *
 * data: what training/wochenzahlen.js loadWeekData reads, plus gone (setting flow.goneActs).
 * → { lines: [{ key, n, href }], weeks, from } — key: 'orphan' (ticks of a deleted sport: sessions without time), 'unclear' (the watch
 *   measured far longer than the tick, the tick counts), 'toolong' (a recording of the watch too long to be real, counts nowhere),
 *   'fitbit' (days of the last 4 weeks without a value from the watch, only once the watch sent something). Empty lines: all clean.
 */
import { weekCalc } from '../weekcalc.js';
import { mondayOf, shiftDay } from '../training.js';

/** The weeks the check looks back (the running one included). */
export const QUALITY_WEEKS = 12;
/** The days a missing value of the watch is looked for (yesterday back). */
export const FITBIT_DAYS = 28;
const VALUE_KEYS = ['restingHr', 'hrvMs', 'sleep', 'steps', 'azm'];

export function qualityOf(data = {}, today, weeks = QUALITY_WEEKS) {
  const { log = [], flowActs = [], health = [], gone = [] } = data;
  const known = new Set(flowActs.map((a) => a.id));
  const lines = [];

  // 1. ticks whose sport is gone (under «Deleted, history kept» or gone for good)
  const orphan = log.filter((e) => e.actId && !known.has(e.actId) && e.via !== 'trip');
  if (orphan.length) lines.push({ key: 'orphan', n: orphan.length, sports: new Set(orphan.map((e) => e.actId)).size, named: gone.filter((g) => orphan.some((e) => e.actId === g.id)).length, href: '#/flow/sports' });

  // 2./3. what the week calculation left out for a reason you can act on
  const first = shiftDay(mondayOf(today), -7 * (weeks - 1));
  let unclear = 0;
  let toolong = 0;
  let unclearDay = null; // the newest case: the button opens its week (?w=, as the week page reads it)
  let toolongDay = null;
  for (let m = first; m <= today; m = shiftDay(m, 7)) {
    const c = weekCalc(data, m, shiftDay(m, 6) < today ? shiftDay(m, 6) : today);
    for (const d of c.dropped ?? []) {
      if (d.why === 'unclear') {
        unclear += 1;
        if (!unclearDay || d.day > unclearDay) unclearDay = d.day;
      } else if (d.why === 'toolong') {
        toolong += 1;
        if (!toolongDay || d.day > toolongDay) toolongDay = d.day;
      }
    }
  }
  if (unclear) lines.push({ key: 'unclear', n: unclear, href: `#/auswerten/woche?w=${unclearDay}` });
  if (toolong) lines.push({ key: 'toolong', n: toolong, href: `#/auswerten/woche?w=${toolongDay}` });

  // 4. days without anything from the watch, once it has sent something in the last two months
  const hasValue = (h) => VALUE_KEYS.some((k) => h?.[k] != null && h[k] !== '');
  const withValue = new Set(health.filter(hasValue).map((h) => h.date));
  const since = shiftDay(today, -60);
  if ([...withValue].some((d) => d >= since)) {
    let missing = 0;
    for (let i = 1; i <= FITBIT_DAYS; i++) if (!withValue.has(shiftDay(today, -i))) missing += 1;
    if (missing) lines.push({ key: 'fitbit', n: missing, href: '#/me/fitbit' });
  }
  return { lines, weeks, from: first };
}
