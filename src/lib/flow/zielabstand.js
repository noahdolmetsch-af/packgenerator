/**
 * «Ziel anpassen?» (Noah 21.12.2026 «3c», Klicktest Auswerten live, Vorschlag C3): where the goal of an activity and what really happened are far apart,
 * the app says so in ONE calm sentence and leads to the editor of the activity. Never automatic, nothing is changed here, no chart, no rating.
 * Pure: `goal` = times per week (goalPerWeek in rituale.js), `perWeek` = the mean per week of a window of `weeks` weeks with `n` units in it.
 * → null (close enough, or too little to say) | { kind: 'low' | 'high', goal, perWeek }
 */
export const GAP_MIN_WEEKS = 8; // a window shorter than this says nothing
export const GAP_MIN_UNITS = 2; // an activity that was never ticked in the window has no gap to talk about, it has not started
export const GAP_LOW = 0.4; // under 40 % of the goal
export const GAP_HIGH = 2; // twice the goal or more

export function goalGap({ goal, perWeek, weeks, n = 0 } = {}) {
  if (typeof goal !== 'number' || !(goal > 0) || typeof perWeek !== 'number' || !Number.isFinite(perWeek) || !(weeks >= GAP_MIN_WEEKS)) return null;
  if (n < GAP_MIN_UNITS) return null;
  if (perWeek >= goal * GAP_HIGH) return { kind: 'high', goal, perWeek };
  if (perWeek <= goal * GAP_LOW) return { kind: 'low', goal, perWeek };
  return null;
}
