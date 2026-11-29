/**
 * «HFV in den Vordergrund» (Noah 29.11.2026): the hint of today read from the database, for every place that says «your HRV is high»
 * (Heute: the hint line and the sentence under the greeting; Woche: the suggestion for the week). One reading, one limit, one sentence.
 * The 12 months are read only when today has an HFV value and the hint is on (the start of the app stays light).
 */
import { addDays } from '../health.js';
import { HFV_KEY, HFV_LOOK_DAYS, hfvHint, hfvLimit, cleanHfv } from './hfv.js';

/** → the hint of hfvHint() or null. d: the database (db.js), today: YYYY-MM-DD. */
export async function loadHfvHint(d, today) {
  const set = (await d.settings.get(HFV_KEY))?.value;
  if (!d.healthDays || !cleanHfv(set).on) return null;
  const row = await d.healthDays.where('date').equals(today).first();
  if (!(Number(row?.hrvMs) > 0)) return null;
  const rows = await d.healthDays.where('date').between(addDays(today, -HFV_LOOK_DAYS), today, true, true).toArray();
  return hfvHint({ health: rows, today, settings: set });
}

/** The limit the phone message uses (hfvLimit), read from the database; null when the hint is off or there is no health data. */
export async function loadHfvLimit(d, today) {
  const set = (await d.settings.get(HFV_KEY))?.value;
  if (!d.healthDays || !cleanHfv(set).on) return null;
  const rows = await d.healthDays.where('date').between(addDays(today, -HFV_LOOK_DAYS), today, true, true).toArray();
  return hfvLimit({ health: rows, today, settings: set });
}
