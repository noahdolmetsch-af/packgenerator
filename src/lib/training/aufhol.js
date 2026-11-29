/**
 * «Aufholplan» (Noah 29.11.2026 «unbedingt», «4b»): when the hours goal of the week is a little behind, one offer says what would bring it back:
 *  1. existing sessions that were missed earlier this week move to a day that still fits this week (the rules of «Verpasst? Ich verteile neu»);
 *  2. what is still missing after that is filled with a few new light sessions (zone 2, 20 to 75 minutes), each on a day and at a time that fit.
 * Only an offer: nothing is written before the tap, one Undo takes it all back. Everything here is pure; the card is `plans/Catchup.svelte`
 * and `TrainingWeek.svelte` writes the plan. The placing is `planMissed` (verpasst.js), so there is one set of rules for «what fits where».
 */
import { planMissed, movedPlan } from './verpasst.js';
import { GAP_MIN, GAP_SHARE } from '../kurs.js';

/** The new light sessions: at least this long, at most this long, at most this many. */
export const CATCH_MIN = 20;
export const CATCH_MAX = 75;
export const CATCH_COUNT = 3;
export const CATCH_ID = 'catchup-';

const five = (n) => Math.round(n / 5) * 5;

/** How the missing minutes split into new light sessions. 12 → [] (under the leeway of the goal), 100 → [50, 50], 400 → [75, 75, 75]. */
export function lightSizes(gapMins, goalMins = 0) {
  const gap = Math.max(0, Math.round(Number(gapMins) || 0));
  const leeway = Math.max(GAP_MIN, Math.round((Number(goalMins) || 0) * GAP_SHARE));
  if (gap <= leeway || gap < CATCH_MIN) return [];
  const n = Math.min(CATCH_COUNT, Math.max(1, Math.ceil(gap / CATCH_MAX)));
  const each = Math.min(CATCH_MAX, Math.max(CATCH_MIN, five(gap / n)));
  return Array.from({ length: n }, () => each);
}

/**
 * The catch-up plan. Input as `planMissed` (verpasst.js), plus:
 *  gapMins: what the plan does not hold yet (`weekKurs().gap`); kind: the kind of the new sessions (the one the user does most, default bike); seed: makes the ids of the new sessions unique (default: today)
 * → { moves: [{ s, pick }], adds: [session], covered, gapLeft } where
 *   moves: missed sessions that fit into this week (pick = { day, time, mins }); adds: new sessions ready for the plan (id, day, time, mins, zone 2);
 *   covered: minutes the moves and adds bring; gapLeft: what still does not fit this week (never a failure: «more does not fit»).
 */
export function aufholPlan({ gapMins = 0, kind = 'bike', seed = '', missed = [], plan = [], today, nowMin = 0, goalMins = 0, doneMins = 0, busy = [], rest = [], wx = {}, acts = [] }) {
  const gap = Math.max(0, Math.round(Number(gapMins) || 0));
  const base = { today, nowMin, goalMins, doneMins, busy, rest, wx, acts };
  // 1. what exists: missed sessions that fit into this week
  const placed = missed.length ? planMissed({ ...base, missed, plan }) : { items: [] };
  const moves = placed.items.filter((i) => i.pick && !i.counts && !i.pick.next).map((i) => ({ s: i.s, pick: i.pick }));
  const movedMins = moves.reduce((a, m) => a + (m.pick.mins || m.s.mins || 0), 0);
  const after = moves.reduce((p, m) => movedPlan(p, m.s, m.pick), plan);
  // 2. what is new: light sessions for the rest
  const sizes = lightSizes(gap - movedMins, goalMins);
  const wanted = sizes.map((mins, i) => ({ id: `${CATCH_ID}${seed || today}-${i + 1}`, day: today, kind, name: '', mins, zone: 2 }));
  const put = wanted.length ? planMissed({ ...base, missed: wanted, plan: after }) : { items: [] };
  const adds = put.items.filter((i) => i.pick && !i.pick.next).map((i) => ({ id: i.s.id, day: i.pick.day, kind, name: '', mins: i.pick.mins, zone: 2, ...(i.pick.time ? { time: i.pick.time } : {}) }));
  const covered = movedMins + adds.reduce((a, s) => a + s.mins, 0);
  return { moves, adds, covered, gapLeft: Math.max(0, gap - covered) };
}

/** The plan with the moves and the new sessions in it. Pure; one write, one Undo. */
export const caughtUpPlan = (plan, { moves = [], adds = [] }) => [...moves.reduce((p, m) => movedPlan(p, m.s, m.pick), plan), ...adds];
