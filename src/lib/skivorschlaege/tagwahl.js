/**
 * Skitour-Weg Frage 2a (Noah 19.12.2026 «1-5a»): «Als Skitour planen» first asks for the day in a small window instead of
 * putting the tour on a day by itself. The chips are the next days a tour is likely on: tomorrow and the next weekend days.
 */
import { addDays, weekdayOf } from '../vorschlaege/wetter.js';

const weekend = (d) => weekdayOf(d) === 6 || weekdayOf(d) === 0;

/** The days to choose from, soonest first: tomorrow, then the next weekend days, at most `max`. Today is never one (a ski tour starts early). */
export function dayChoices(today, max = 3) {
  const out = [addDays(today, 1)];
  for (let i = 2; out.length < max && i <= 14; i++) {
    const d = addDays(today, i);
    if (weekend(d)) out.push(d);
  }
  return out.slice(0, max);
}

/** The day that is chosen when the window opens: the first weekend day among the choices, else the first one. */
export const firstChoice = (days) => days.find(weekend) ?? days[0] ?? null;
