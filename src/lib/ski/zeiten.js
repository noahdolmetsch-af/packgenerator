/**
 * «Zeiten einsetzen» in «Tour planen» (Noah 19.12.2026 «1-5a», Frage 5): the times of «Dein Morgen» worked out from the train and the guide
 * value of the ascent. Pure functions, no database. The turnaround is never filled in: it stays the person's own decision.
 */
import { minutesOf } from '../skiplan.js';

/** Minutes between getting up and the train. */
export const WAKE_BEFORE = 45;
/** Minutes at the stop before the ascent starts (skins on, transceiver check). */
export const READY_MIN = 15;
/** Walking pace from the stop to the start of the route, metres per minute (about 4 km/h). */
export const WALK_M_PER_MIN = 67;
/** The keys «Zeiten einsetzen» may write. turnAt is not among them. */
export const FILL_KEYS = ['wakeAt', 'leaveAt', 'ascentAt', 'peakPlanAt', 'trainAt'];

const pad = (n) => String(n).padStart(2, '0');
/** 425 → '07:05'; outside one day → ''. */
export function clockOf(min) {
  if (!Number.isFinite(min) || min < 0 || min >= 24 * 60) return '';
  return `${pad(Math.floor(min / 60))}:${pad(Math.round(min % 60))}`;
}
const down5 = (m) => Math.floor(m / 5) * 5;
const up5 = (m) => Math.ceil(m / 5) * 5;

/** The connection out that the plan uses: the one leaving at leaveAt, otherwise the first of the day. */
export function chosenTrain(out = [], leaveAt = '') {
  const list = Array.isArray(out) ? out.filter((c) => minutesOf(c?.dep) != null) : [];
  return list.find((c) => c.dep === leaveAt) ?? list[0] ?? null;
}

/**
 * The times worked out. now: { wakeAt, leaveAt, ascentAt, peakPlanAt, trainAt } as saved; timeMin: the ascent in minutes (guide value);
 * train: { out: connection | null, stopM: metres from the stop to the start, back: connection | null } or null (by car, no timetable).
 * Returns only the keys that could be worked out: { key: 'HH:MM' }.
 */
export function timesFrom(now = {}, timeMin = 0, train = null) {
  const res = {};
  let leave = minutesOf(now.leaveAt);
  let ascent = minutesOf(now.ascentAt);
  const out = train?.out ?? null;
  if (out && minutesOf(out.dep) != null) {
    leave = minutesOf(out.dep);
    res.leaveAt = out.dep;
    const arr = minutesOf(out.arr);
    if (arr != null) {
      const walk = Number(train.stopM) > 0 ? Math.ceil(Number(train.stopM) / WALK_M_PER_MIN) : 0;
      ascent = up5(arr + walk + READY_MIN);
      res.ascentAt = clockOf(ascent);
    }
  }
  if (leave != null) res.wakeAt = clockOf(down5(leave - WAKE_BEFORE));
  if (ascent != null && Number(timeMin) > 0) res.peakPlanAt = clockOf(up5(ascent + Number(timeMin)));
  if (train?.back && minutesOf(train.back.dep) != null) res.trainAt = train.back.dep;
  for (const k of Object.keys(res)) if (!res[k] || !FILL_KEYS.includes(k)) delete res[k];
  return res;
}

/** The bulletin for the next day comes out at 17:00: from then on (and once something is filled in) «Am Vorabend» stands open. */
export const EVENING_FROM = 17;
/**
 * Is «Am Vorabend» (danger level, avalanche problems, before the tour) open? tripDay: 'YYYY-MM-DD'; now: Date; plan: trip.ski.plan.
 * Open on the tour day and after, the day before from 17:00, and whenever a level, a problem or a point is already there.
 */
export function eveningOpen(tripDay, now = new Date(), plan = {}) {
  if (plan?.level || plan?.problems?.length || plan?.pre?.length) return true;
  if (!tripDay) return true;
  const day = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = day(now);
  if (tripDay <= today) return true;
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return tripDay === day(next) && now.getHours() >= EVENING_FROM;
}
