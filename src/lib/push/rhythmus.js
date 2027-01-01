/**
 * «Rhythmus-Erinnerung» (Noah «alles umsetzen» 01.01.2027, Impeccable Aktiv; Leitsatz: «merkt, was dir guttut, noch bevor du es selbst merkst»):
 * on a weekday on which you usually do ONE activity (ticked on at least RHYTHM_MIN of the last RHYTHM_WEEKS same weekdays), one quiet
 * message says that it is still open today. Everything is worked out on this device from the ticks (flowLog); the server only keeps the finished text.
 * Not the everyday care («Alltag»), and not an activity that is done on most days anyway (on five or more weekdays at least 3 times: «daily», it has other reminders).
 * The text holds the name you gave the activity and never a value of your body. Only the next RHYTHM_AHEAD days are planned
 * (the list is built again whenever the app opens or goes to the background), so a tick made later drops a stale message at once for today.
 * Pure; tested in tests/rhythmus-erinnerung.test.js.
 */
import { addDays } from '../flow.js';

export const RHYTHM_WEEKS = 8;
export const RHYTHM_MIN = 4;
/** An activity that reaches RHYTHM_FEW ticks on this many weekdays or more counts as daily: no rhythm message. */
export const RHYTHM_DAILY = 5;
export const RHYTHM_FEW = 3;
/** Today and this many days more are planned. */
export const RHYTHM_AHEAD = 2;

/** 0 = Monday … 6 = Sunday. */
export const wdOf = (day) => (new Date(`${day}T12:00:00Z`).getUTCDay() + 6) % 7;

/**
 * { days: { 'YYYY-MM-DD': { actId, name, wd } }, doneToday } — the days (today … today + RHYTHM_AHEAD) that have a usual activity not done yet,
 * and whether today's usual activity is done already.
 */
export function rhythmPlan({ acts = [], log = [], today, ahead = RHYTHM_AHEAD } = {}) {
  const none = { days: {}, doneToday: false };
  if (!today) return none;
  const from = addDays(today, -7 * RHYTHM_WEEKS);
  const byWd = Array(7).fill(null);
  for (const a of acts) {
    if (!a?.id || a.paused || a.ring === 'everyday' || !String(a.name ?? '').trim()) continue;
    const days = new Set(log.filter((l) => l?.actId === a.id && l.day >= from && l.day < today && (l.n ?? 1) > 0).map((l) => l.day));
    const count = Array(7).fill(0);
    for (const d of days) count[wdOf(d)]++;
    if (count.filter((c) => c >= RHYTHM_FEW).length >= RHYTHM_DAILY) continue;
    for (let w = 0; w < 7; w++) {
      if (count[w] < RHYTHM_MIN) continue;
      if (!byWd[w] || count[w] > byWd[w].count) byWd[w] = { actId: a.id, name: String(a.name).trim(), count: count[w] };
    }
  }
  const days = {};
  let doneToday = false;
  for (let i = 0; i <= ahead; i++) {
    const day = addDays(today, i);
    const w = wdOf(day);
    const u = byWd[w];
    if (!u) continue;
    const done = log.some((l) => l?.actId === u.actId && l.day === day && (l.n ?? 1) > 0);
    if (i === 0) doneToday = done;
    if (!done) days[day] = { actId: u.actId, name: u.name, wd: w };
  }
  return { days, doneToday };
}
