/**
 * The bridge between a training plan «Back from the race day» and aufbau.js (Noah 07.12.2026, Trainingsplaner, Lücken 1 und 2):
 * the weeks of the plan from what you train now (form) and from the days that are left (time). Pure: no database, no clock, no texts.
 *   Lücke 1  the plan starts at your form: no week asks for more than the week before plus 8 % (aufbau.js).
 *   Lücke 2  with fewer weeks than the plan needs, the weeks are squeezed in (a lower peak, the taper stays) instead of cutting the first ones away.
 * Only bike race plans (no `kind`, no date plan) use it. Without a form and with the full weeks left, nothing changes: the plan rises as it did.
 */
import { aufbau } from './aufbau.js';

/** The length of the race a plan is written for, in km: it decides how many weeks of taper (aufbau.js `taperWeeks`). */
export const TAPER_KM = { first: 100, short: 100, multi: 500, ultra: 1200 };
const half = (h) => Math.round(h * 2) / 2;

const baseOf = (plan) => (plan?.own ? plan.base : plan?.id);
/** Does this plan use the form at all? Bike race plans and the own copies of them. */
export const usesForm = (plan) => !!plan && !plan.kind && !plan.event && baseOf(plan) in TAPER_KM;

/**
 * { fit, on } — fit: the result of aufbau() (verdict, peakWish, peakHours, weeks) or null; on: whether the form changes the plan
 * (a known form, or fewer weeks than the plan has). today, race, first: calendar days; hrs: the hours of the plan (its peak is 110 % of it);
 * current: the hours you train now (0 = unknown).
 */
export function planShape({ plan, hrs, today, first, race, current = 0 }) {
  if (!usesForm(plan) || !first || !race) return { fit: null, on: false };
  const start = first > today ? first : today;
  const fit = aufbau({ today: start, race, peak: half(hrs * 1.1), current, km: TAPER_KM[baseOf(plan)] });
  const squeezed = first < today;
  return { fit: fit.verdict === 'none' ? null : fit, on: fit.verdict !== 'none' && (current > 0 || squeezed) };
}
