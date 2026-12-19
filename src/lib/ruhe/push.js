/**
 * «Heute passen 10 Minuten Ruhe» in the reminder at 6:45 (Noah «5b» 19.12.2026): the days of the next message that are calm days already when
 * the phone builds its reminders (push/client.js, mostly the evening before). That is a day the card named calm already, or a busy week
 * (the zone minutes, loadHint). A short night or a low HRV of that same morning comes later than 6:45 and is never in the message; the
 * message never names a value either. Loaded with import() only when the meditation reminder is on. Tests: tests/ruhe.test.js.
 */
import { ruheAnlass, dayIn, RUHE_KEY } from './anlass.js';
import { loadHint } from '../home/bodyhints.js';
import { shiftDays } from '../daymath.js';

/** The calm days among today and tomorrow. rec: the record `ruhe`; health: healthDays rows of the last 5 weeks. Pure. */
export function ruheDaysOf({ rec, health = [], today }) {
  const out = [];
  if (dayIn(rec, today)) out.push(today);
  const azm = loadHint({ health, today });
  for (const day of [today, shiftDays(today, 1)]) {
    if (out.includes(day)) continue;
    const a = ruheAnlass({ today: day, phase: 'today', parts: [], low: false, azm, tour: null, medToday: false, rec });
    if (a?.kind === 'week') out.push(day);
  }
  return out;
}

/** The same, read from this device. */
export async function ruheDaysAhead(db, today) {
  const [rec, health] = await Promise.all([db.settings.get(RUHE_KEY), db.healthDays ? db.healthDays.where('date').aboveOrEqual(shiftDays(today, -34)).toArray() : []]);
  return ruheDaysOf({ rec: rec?.value ?? null, health, today });
}
