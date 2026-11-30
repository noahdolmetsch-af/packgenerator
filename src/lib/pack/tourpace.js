/**
 * One riding time for a tour (Noah 30.11.2026 «1a»): the card of the route and the line «Riding hours» under it count with
 * the same pace (your own pace from your rides, the bike's pace on its surface, «long days» from a long day on), not once
 * with your pace and once with the standard guess. Pure; the pages hand in what they read from the database.
 *   → { pace, tired, tiredDay, stages, hours (a day, 0.5 steps), minutes (the whole route, rounded to 10) | null }
 */
import { ridingHours, SPEED_KMH, CLIMB_MH } from '../route.js';
import { stageCount } from '../ride.js';
import { paceOf } from '../pace.js';
import { paceFor, usualSurface } from '../review/werte.js';
import { tiredness, isLongDay } from '../pace-muede.js';

export function tourPace({ trip, paceValue = null, werte = null }) {
  const bike = (werte?.bikes ?? []).find((b) => b.id === trip?.bikeId) ?? null;
  const pace = paceFor(paceOf(paceValue), werte?.grid ?? [], trip?.bikeId ?? null, bike ? usualSurface(bike, werte?.rides ?? []) : null);
  const stages = stageCount(trip);
  const tired = pace.standard ? null : tiredness(werte?.rides ?? []);
  const tiredDay = isLongDay(tired, (trip?.route?.km ?? 0) / Math.max(1, stages));
  const hours = ridingHours(trip?.route, stages, tiredDay ? { ...pace, tired } : pace);
  let minutes = null;
  const r = trip?.route;
  if (r?.km) {
    let h = r.km / (pace?.kmh || SPEED_KMH) + (r.gainM ?? 0) / (pace?.climbMh || CLIMB_MH);
    if (tiredDay && tired?.factor) h *= tired.factor;
    minutes = Math.max(10, Math.round((h * 60) / 10) * 10);
  }
  return { pace, tired, tiredDay, stages, hours, minutes, bike };
}
