/**
 * «Auf Kurs?» (Noah 29.11.2026, Thread «Ziele mit Auf Kurs? zeigen», Antworten «1-5a» und «2b», «4b»): every goal says in one quiet line whether you
 * are on course and what is still missing. Pure rules, tested in tests/kurs.test.js; the line itself is lib/ui/KursZeile.svelte.
 *
 * Principles: only an offer to look, never a reproach. Two words at most («Auf Kurs», «Etwas dahinter»), no red, never «missed» as a verdict.
 * Every goal keeps its own card; there is no extra page for goals (Noah «1a»).
 *
 *  - weekKurs():          the hours goal of the week: done + what the plan still holds from now on, against the goal.
 *  - challengeKurs():     the daily goal (Draussen, own challenges): on course only while the forecast reaches all days; before the forecast exists, while today can
 *                         still be reached (Noah «3a», changed by Noah «Weiter» 06.12.2026, Gesamtklicktest B4: «Auf Kurs» only when the pace reaches the days).
 *  - challengeForecast(): «if it goes on like this, N of M days».
 *  - weekReached():       «Ziel erreicht» on Geschafft: this tick took the week over its hours goal (Noah «5a»).
 *  - challengeEnd():      a challenge that is through: every day counted or not, no verdict (Noah «5a»).
 *  - gemeindenTempo():    the municipalities have no date (Noah «2b»): only the forecast from your own pace, no verdict.
 */

/** A week within this share of the goal counts as on course (the plan may fall a little short). */
export const GAP_SHARE = 0.05;
/** …but never less than this many minutes of leeway. */
export const GAP_MIN = 10;
/** A forecast for a daily goal needs at least this many days that are decided. */
export const FORECAST_MIN_DAYS = 3;

const whole = (n) => Math.max(0, Math.round(Number(n) || 0));

/**
 * The hours goal of a week. doneMins: what you did this week; planLeftMins: what the plan still holds from today on (not yet done); goalMins: the goal.
 * → null without a goal; else { state: 'done' | 'ok' | 'behind', missing, planLeft, gap } in minutes.
 *   missing: what is still missing to the goal; gap: how much of it the plan does NOT hold yet (what a catch-up plan would have to bring).
 */
export function weekKurs({ doneMins = 0, planLeftMins = 0, goalMins = 0 } = {}) {
  const goal = whole(goalMins);
  if (!(goal > 0)) return null;
  const done = whole(doneMins);
  const planLeft = whole(planLeftMins);
  if (done >= goal) return { state: 'done', missing: 0, planLeft, gap: 0 };
  const missing = goal - done;
  const gap = Math.max(0, missing - planLeft);
  const leeway = Math.max(GAP_MIN, Math.round(goal * GAP_SHARE));
  return { state: gap <= leeway ? 'ok' : 'behind', missing, planLeft, gap };
}

/**
 * The daily goal. st: the result of standing() (outdoor.js) or the same shape; nowMin: minutes since midnight.
 * Only a running challenge has a course. «On course» only when the forecast (challengeForecast) reaches all days of the challenge (Noah «Weiter» 06.12.2026,
 * Gesamtklicktest B4: 2 days reached and 12 missed said «On course»). «A little behind» otherwise, never red and never a reproach. Before the forecast exists
 * (fewer than FORECAST_MIN_DAYS decided days) the old rule holds: on course while the goal of today is reached or can still be reached before midnight (Noah «3a»).
 * A reached today is «done» (it says «Done», not «On course»).
 * → null without a running challenge; else { state: 'done' | 'ok' | 'behind', left, pace? } (pace: true when the pace, not the day, makes it «behind»).
 */
export function challengeKurs(st, nowMin = 0) {
  if (!st || st.phase !== 'running') return null;
  const left = whole(st.today?.left);
  if (st.today?.done || left <= 0) return { state: 'done', left: 0 };
  const f = challengeForecast(st);
  if (f && f.projected < f.total) return { state: 'behind', left, pace: true };
  return { state: left > 1440 - whole(nowMin) ? 'behind' : 'ok', left };
}

/**
 * «If it goes on like this»: the days reached so far and the days that are decided give a share; it is carried over the days that are left.
 * → null before FORECAST_MIN_DAYS days are decided or outside a running challenge; else { projected, total }.
 */
export function challengeForecast(st) {
  if (!st || st.phase !== 'running') return null;
  const decided = whole(st.doneN) + whole(st.missed);
  if (decided < FORECAST_MIN_DAYS) return null;
  const total = whole(st.total);
  const rest = Math.max(0, total - decided);
  const projected = Math.min(total, whole(st.doneN) + Math.round((rest * st.doneN) / decided));
  return { projected, total };
}

/**
 * The pace of the municipalities: how many are new in the last 12 months, per month, and in which year the rest would be reached at that pace.
 * been/total: as in goalOf (jagd.js); last12: new in the last 12 months; year: the current year (a number).
 * → { left, perMonth, etaYear } where perMonth is a whole number (0 without a pace) and etaYear is null without a pace or when nothing is left.
 */
export function gemeindenTempo({ been = 0, total = 0, last12 = 0, today = '' } = {}) {
  const left = Math.max(0, whole(total) - whole(been));
  const per = whole(last12) / 12;
  if (!left || !(per > 0)) return { left, perMonth: Math.round(per), etaYear: null };
  const months = left / per;
  if (months > 600) return { left, perMonth: Math.round(per), etaYear: null }; // more than 50 years: no forecast worth showing
  const start = Date.parse(`${today || '2000-01-01'}T12:00:00Z`);
  const etaYear = new Date(start + months * 30.44 * 864e5).getUTCFullYear();
  return { left, perMonth: Math.round(per), etaYear };
}

/** «Ziel erreicht» on Geschafft: did the tick that was just made take the week over its hours goal? mins: the week with the tick; justMins: the tick. */
export function weekReached({ mins = 0, goalMins = 0, justMins = 0 } = {}) {
  const goal = whole(goalMins);
  return goal > 0 && whole(mins) >= goal && whole(mins) - whole(justMins) < goal;
}

/** A challenge that is through (phase 'over'): { all, doneN, total }; all when every day counted. null while it still runs. */
export function challengeEnd(st) {
  if (!st || st.phase !== 'over') return null;
  const total = whole(st.total);
  const doneN = whole(st.doneN);
  return { all: total > 0 && doneN >= total, doneN, total };
}
