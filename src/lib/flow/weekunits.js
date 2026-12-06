/**
 * «Eine Zahl für die Woche» (V3, Noah «3a» of the Vereinfachen order): the head of Aktiv, «Tick off today» and the week card
 * all show the same number «k of n units» (Monday to Sunday). This file reads the fixed and planned dates once and counts.
 */
import { liveQuery } from 'dexie';
import { db } from '../db.js';
import { FIXED_KEY, PLAN_KEY, fixedList, weekPlan, weekUnits } from '../flowweek.js';
import { loadWeekData, doneWeek } from '../training/wochenzahlen.js';
import { mondayOf } from '../training.js';
import { localDay } from '../localday.js';

/** The fixed dates and the planned days (readable store; use as $weekSets). */
export const weekSets = liveQuery(async () => {
  const [f, p] = await Promise.all([db.settings.get(FIXED_KEY), db.settings.get(PLAN_KEY)]);
  return { fixed: fixedList(f?.value), plans: Array.isArray(p?.value) ? p.value : [] };
});

/**
 * «Eine Wochenrechnung» (Noah 06.12.2026 «ja»): the units done this week, from the one place (training/wochenzahlen.js: ticks, the watch and Strava once each,
 * the same number as Training, Heute and Auswerten). Readable store: undefined while it is read, then the number (use as $weekDoneN).
 */
export const weekDoneN = liveQuery(async () => {
  const today = localDay();
  return doneWeek(await loadWeekData(db, today), mondayOf(today))?.n ?? 0;
});

/** { done, total } of the week Monday to Sunday, or null (nothing ticked or planned yet). doneN: the shared number of the units done (weekDoneN). */
export function unitsOfWeek({ acts = [], states = [], log = [], today, sets, doneN = null }) {
  const s = sets ?? { fixed: [], plans: [] };
  return weekUnits(weekPlan({ acts, states, log, today, fixed: s.fixed, plans: s.plans, no: [], forecast: null }).days, doneN);
}
