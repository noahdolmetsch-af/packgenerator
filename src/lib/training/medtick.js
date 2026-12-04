/**
 * «Meditation hakt die Gewohnheit selbst ab» (Noah «1a» 04.12.2026): a meditation made in the app (the timer, a tick) ticks the unit
 * «Meditation» of the same day in the weekly plan (training.weeklog), so nobody ticks twice. The tick is a normal tick: it can be taken
 * away in «Meine Woche» and then stays away (it is written once, when the meditation is saved, never read back from the history).
 * A past week, a day without a «Meditation» unit and a unit let go for the week are left alone. Never throws.
 */
import { WEEKPLAN_KEY } from './wochenplan.js';
import { WEEKLOG_KEY, logOf, setDone, weekLog, weekPins, weekFor, isPast } from './wochenlog.js';
import { mondayOf } from '../training.js';
import { localDay } from '../localday.js';

const DAY = /^\d{4}-\d{2}-\d{2}$/;
export const MED_ACT = 'meditation';

/** The log with the unit «Meditation» of a day ticked, or the same log when nothing is to be ticked. units: the units of that week. */
export function withMedTick(log, monday, day, units) {
  const id = `med@${(new Date(`${day}T12:00:00Z`).getUTCDay() + 6) % 7}`;
  const w = weekLog(log, monday);
  if (!units.some((u) => u.id === id) || w.done[id] || w.released.includes(id)) return log;
  return setDone(log, monday, id, true, day);
}

/** Tick the unit «Meditation» of the entry's day in the weekly plan. → true when something was written. */
export async function tickMedUnit(db, entry, today = localDay()) {
  try {
    if (!entry || entry.actId !== MED_ACT || entry.via === 'plan' || !DAY.test(entry.day ?? '')) return false;
    const monday = mondayOf(entry.day);
    if (isPast(monday, today)) return false;
    return await db.transaction('rw', db.settings, async () => {
      const stored = (await db.settings.get(WEEKPLAN_KEY))?.value ?? null;
      if (stored == null) return false;
      const cur = logOf((await db.settings.get(WEEKLOG_KEY))?.value);
      const wp = weekPins(cur, monday);
      const { week } = weekFor(stored, monday, wp.pins, weekLog(cur, monday).mode, [], wp.carried);
      const next = withMedTick(cur, monday, entry.day, week.units);
      if (next === cur) return false;
      await db.settings.put({ key: WEEKLOG_KEY, value: next });
      return true;
    });
  } catch {
    return false;
  }
}
