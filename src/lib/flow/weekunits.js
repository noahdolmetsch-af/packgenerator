/**
 * «Eine Zahl für die Woche» (V3, Noah «3a» of the Vereinfachen order): the head of Aktiv, «Tick off today» and the week card
 * all show the same number «k of n units» (Monday to Sunday). This file reads the fixed and planned dates once and counts.
 */
import { liveQuery } from 'dexie';
import { db } from '../db.js';
import { FIXED_KEY, PLAN_KEY, fixedList } from '../flowweek.js';
import { loadWeekData, weekShareOf } from '../training/wochenzahlen.js';
import { mondayOf } from '../training.js';
import { localDay } from '../localday.js';

/** The fixed dates and the planned days (readable store; use as $weekSets). */
export const weekSets = liveQuery(async () => {
  const [f, p] = await Promise.all([db.settings.get(FIXED_KEY), db.settings.get(PLAN_KEY)]);
  return { fixed: fixedList(f?.value), plans: Array.isArray(p?.value) ? p.value : [] };
});

/**
 * «x von y geplanten Einheiten» (Noah «a» 14.12.2026): the share of the plan done this week, from the one place (training/wochenzahlen.js `weekShareOf`:
 * Erledigt against Geplant, the same numbers as Training, Woche, Heute and Auswerten). Readable store: undefined while it is read, then { done, of, extra } (use as $weekShare).
 */
export const weekShare = liveQuery(async () => {
  const today = localDay();
  return weekShareOf(await loadWeekData(db, today), mondayOf(today), today);
});
