/**
 * «Kürzen» (Noah 01.01.2027, «Läufe und Aktivitäten manuell kürzen in der App, vergessen die Aktivität anzuhalten», «für alles in der App»):
 * the writing side of shortening a workout of the watch. The rule for what a cut does to the numbers lives in healthfeel.js (`cutWorkout`, `applyCuts`);
 * the pulse curve is cut in uhrkurve.js (`trimCurve`, `suggestEnd`). Here: the one write that keeps the cut, updates the tick the app made from the
 * workout («Zählen?» / automatic counting wrote its minutes once) and hands back one function that takes everything back («Rückgängig»).
 * The recording itself is never changed. Tests: tests/kuerzen.test.js.
 */
import { HEALTH_FEEL_KEY, withCut, exKey, uncut, shownStart, cleanCut } from './healthfeel.js';
import { idOf, zurichAt } from './fitbittraining.js';

/** How the person's minutes read: «1 h 2 min» style is the caller's job; here only numbers. */
export const minutesOf = (cut) => (cleanCut(cut) ? cleanCut(cut).b - cleanCut(cut).a : null);

/**
 * Keeps (or, with null, takes back) the cut of one workout. date: its day; w: the workout as the page holds it (with a cut already applied or not);
 * cut: { a, b, hr?, mx? } in minutes from the recorded start, or null. The tick made from this workout (id `fl-fbl-<day>-<HHMM>`) follows when it still
 * carries the minutes the app counted; a tick whose minutes the person typed themselves stays as it is.
 * → an async function that puts everything back, or null when nothing was written.
 */
export async function setCut(db, date, w, cut) {
  const c = cut ? cleanCut(cut) : null;
  if (cut && !c) return null;
  const whole = uncut(w);
  const key = exKey(date, whole);
  const beforeValue = (await db.settings.get(HEALTH_FEEL_KEY))?.value ?? null;
  const counted = new Set([Math.round(Number(w?.min)), Math.round(Number(whole?.min))].filter((n) => n > 0));
  const tickId = idOf(date, whole);
  const tick = (await db.flowLog.get(tickId).catch(() => null)) ?? null;
  const newMin = c ? c.b - c.a : Math.round(Number(whole.min));
  const follow = !!tick && Number.isFinite(Number(tick.min)) && counted.has(Math.round(Number(tick.min)));
  const next = follow ? { ...tick, min: Math.max(1, newMin), at: zurichAt(date, shownStart({ start: whole.start, off: c?.a ?? 0 })) } : null;
  await db.transaction('rw', db.settings, db.flowLog, async () => {
    await db.settings.put({ key: HEALTH_FEEL_KEY, value: withCut(beforeValue, key, c) });
    if (next) await db.flowLog.put(next);
  });
  return async () => {
    await db.transaction('rw', db.settings, db.flowLog, async () => {
      await db.settings.put({ key: HEALTH_FEEL_KEY, value: beforeValue });
      if (follow && tick) await db.flowLog.put(tick);
    });
  };
}
