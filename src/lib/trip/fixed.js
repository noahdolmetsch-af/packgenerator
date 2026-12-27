/**
 * TZ-2 «Fest nach der Fahrt» (spec tour-zustaende §2, §4; Noah 13.10.2026 «1-5 a», 5a; mockup TZ2):
 *   - the packing list of a completed or rated trip is fixed: «this is how you rode»;
 *   - «Wieder öffnen» asks once, then the trip is planned again; a saved debrief stays;
 *   - a trip whose date passed but was never ended asks «Did you ride?» and does NOT count as ridden
 *     until «Yes» (Noah 21.12.2026, tripstate.js). Four answers (Noah «2d»): Yes ends it on its last day
 *     (finished), «Not riding» marks it skipped (then it is no trip any more), «Moved» gives it a new
 *     start date (planned again), «Only a part» ends it on the last day you rode (days shortened).
 * The state itself comes from tripstate.js (rule 2: trip.reopened). No migration: `reopened` is a
 * plain field of the trip, like finished and skipped. Pure (the browser tests read it in Node); the
 * writes are in reopen.svelte.js.
 */
import { tripEnd } from '../tripstate.js';

/** Is the packing list fixed (completed or rated)? info: tripStateInfo(). */
export const isFixed = (info) => info?.state === 'done' || info?.state === 'rated';

/** Does the trip ask «Did you ride?» (the date passed, never ended, no debrief started)? */
export const asksRide = (info) => info?.state === 'plan' && !!info.ask;

/** Did the question stay open for too long (ASK_STALE_DAYS)? The trip is «not confirmed»: it does not count and the app stops asking, «Yes» is still possible. */
export const isUnconfirmed = (info) => info?.state === 'plan' && !!info.unconfirmed;

/** Does the trip wait for an answer to «Did you ride?» (asking, or no longer asking)? These trips never count as ridden. */
export const waitsForAnswer = (info) => asksRide(info) || isUnconfirmed(info);

/** The fields «Wieder öffnen» changes: the end is taken back as in «Wieder planen» (ending.js
 * planAgainChanges) and the trip marked reopened. */
export const reopenChanges = (trip) => ({ finished: null, endReason: null, ...(trip.status === 'done' ? { status: 'planned' } : {}), reopened: true });

/** «Ohne Datum planen» (Noah 27.12.2026 «a»): a tour that counts as ridden becomes a planned tour without a start day; packing list and debrief stay.
 * `reopened` keeps it planned even with a saved debrief (tripstate.js rule 2), `startDate: null` is the same «no date set» as an idea. */
export const undatedChanges = (trip) => ({ ...reopenChanges(trip), startDate: null });

/** The fields of the answer to «Did you ride?»: yes ends the trip on its last day, no skips it. */
export const rideAnswerChanges = (trip, yes) => (yes ? { finished: tripEnd(trip), reopened: null } : { skipped: true });

/** «Moved»: the same trip on a new start date, planned again (nothing else changes; the list stays). */
export const moveChanges = (trip, startDate) => ({ startDate, finished: null, reopened: null });

/** «Only a part»: the trip ends on the `n`-th day (1 to days − 1); the planned length is kept in `daysPlanned`. */
export const partChanges = (trip, n) => {
  const k = Math.max(1, Math.min(Math.round(Number(n) || 1), Math.max(1, (Number(trip.days) || 1) - 1)));
  return { days: k, finished: tripEnd({ startDate: trip.startDate, days: k }), reopened: null, daysPlanned: Number(trip.days) || k };
};

/** The four answers as changes: 'yes' | 'no' | 'moved' (arg: the new start day) | 'part' (arg: the number of days ridden). */
export function answerChanges(trip, answer, arg = null) {
  if (answer === 'yes') return rideAnswerChanges(trip, true);
  if (answer === 'no') return rideAnswerChanges(trip, false);
  if (answer === 'moved') return moveChanges(trip, arg);
  if (answer === 'part') return partChanges(trip, arg);
  return {};
}

/** The fields to write back for an Undo: each changed field as it was before (null when it was missing). */
export const beforeOf = (trip, changes) => Object.fromEntries(Object.keys(changes).map((k) => [k, trip?.[k] ?? null]));

/**
 * «Der Morgen danach» (Noah «1b» 21.12.2026): does a message at the morning of `day` ask «Did you ride?»? Yes when a planned trip's last day is the day
 * before and nothing ended it yet (no end, no «Not riding», no debrief started). Pure; read by the daily message (push/taeglich.js).
 */
export function asksOnMorning(trips = [], day = '') {
  const before = new Date(`${day}T12:00:00Z`);
  before.setUTCDate(before.getUTCDate() - 1);
  const last = before.toISOString().slice(0, 10);
  return (trips ?? []).some((x) => x && !x.skipped && !x.archivedAt && !x.idea && x.testTrip !== true && !x.finished && x.status !== 'done' && !x.fromRide && !x.reopened && tripEnd(x) === last);
}

/** The main button «Did it take place?» (phase.js mainStep, kind 'ask'): brings the question of the page (StateNote, `data-ask`) into view and puts the focus on its first answer. */
export function showQuestion() {
  const band = typeof document === 'undefined' ? null : document.querySelector('[data-ask]');
  if (!band) return;
  band.scrollIntoView({ block: 'center', behavior: 'smooth' });
  band.querySelector('button, a')?.focus({ preventScroll: true });
}
