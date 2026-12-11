/**
 * «Muster lernen» for workouts of the watch (Noah 07.12.2026, Auswahl 4.2; built 10.12.2026): when the watch cannot name a workout («Sport», «Aerobic
 * Workout») it is suggested for Gym. After the person has counted such workouts for another sport a few times at the same weekday and hour, the next
 * one is suggested for that sport («Wie meistens»). Only a suggestion: the row says so, «Count it» and «Other sport» work as before, nothing is counted
 * by itself. The learning reads only what the person decided (flowLog entries counted from the watch); nothing new is stored.
 * Pure; the words are in the page.
 */

/** Hours-minutes of a moment in Europe/Zurich (built once). */
let fmt;
export function zurichMinutes(iso) {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return null;
  fmt ??= new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Zurich', hourCycle: 'h23', hour: '2-digit', minute: '2-digit' });
  const p = Object.fromEntries(fmt.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return Number(p.hour) * 60 + Number(p.minute);
}
const toMin = (hhmm) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(hhmm ?? ''));
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};
const weekday = (day) => new Date(`${day}T12:00:00Z`).getUTCDay();

/** How close two workouts must be to count as «the same slot». */
export const NEAR_START_MIN = 90;
export const NEAR_LENGTH = (min) => Math.max(15, Math.round(min * 0.3));
/** At least this many matches, and the winner holds at least this share. */
export const MIN_MATCHES = 2;
export const MIN_SHARE = 2 / 3;

/**
 * The sport the person usually counts such a workout for.
 * item: { day, start, min } of the workout; log: flowLog; labels: the fbType words of the generic types («Sport», «Aerobic workout»);
 * viaKey: the `via` of entries counted from the watch; valid: ids of the activities that exist and are not paused.
 * → { actId, n, of } (n of `of` matching earlier workouts) or null.
 */
export function learnedAct(item, log = [], { labels, viaKey, valid } = {}) {
  const at = toMin(item?.start);
  const len = Number(item?.min);
  if (!item?.day || at == null || !(len > 0)) return null;
  const wd = weekday(item.day);
  const votes = new Map();
  let of = 0;
  for (const e of log) {
    if (e?.via !== viaKey || !labels.has(String(e.fbType ?? '').toLowerCase()) || !e.actId || !e.day || e.day === item.day) continue;
    const start = zurichMinutes(e.at);
    const min = Number(e.min);
    if (start == null || !(min > 0) || weekday(e.day) !== wd) continue;
    if (Math.abs(start - at) > NEAR_START_MIN || Math.abs(min - len) > NEAR_LENGTH(len)) continue;
    of += 1;
    votes.set(e.actId, (votes.get(e.actId) ?? 0) + 1);
  }
  if (of < MIN_MATCHES) return null;
  const [actId, n] = [...votes.entries()].sort((a, b) => b[1] - a[1])[0];
  if (n / of < MIN_SHARE || !valid.has(actId)) return null;
  return { actId, n, of };
}
