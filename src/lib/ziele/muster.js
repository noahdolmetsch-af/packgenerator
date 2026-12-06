/**
 * «Ziele im Blick», Stufe 3 (Noah 05.12.2026 «2c»): patterns. Up to three calm observations from the own days: on which weekday you tick most, the longest streak of a
 * challenge, how many of the last weeks reached the hours. Observation only: no rating, no «should», nothing is guessed. Every pattern says where its number comes
 * from («Woher kommt die Zahl?»). Pure rules, tested in tests/ziele-muster.test.js.
 */
export const MIN_TICKS = 12;
export const TICK_WEEKS = 8;
export const MAX_MUSTER = 3;

const dayN = (d) => Math.round(Date.parse(`${d}T00:00:00Z`) / 864e5);
/** 0 = Monday … 6 = Sunday. */
const dowOf = (d) => (new Date(`${d}T12:00:00Z`).getUTCDay() + 6) % 7;

/** The weekday with most ticks in the last 8 weeks: { dow, n, total, weeks } or null (too few ticks, or no weekday stands out). */
export function weekdayPattern(tickDays = [], today) {
  const from = dayN(today) - TICK_WEEKS * 7 + 1;
  const days = tickDays.filter((d) => typeof d === 'string' && dayN(d) >= from && d <= today);
  if (days.length < MIN_TICKS) return null;
  const per = Array(7).fill(0);
  for (const d of days) per[dowOf(d)]++;
  const top = Math.max(...per);
  // it must stand out: at least four ticks and half as many again as an even spread
  if (top < 4 || top < (days.length / 7) * 1.5) return null;
  const dow = per.indexOf(top);
  if (per.filter((n) => n === top).length > 1) return null;
  return { dow, n: top, total: days.length, weeks: TICK_WEEKS };
}

/** The longest run of reached days of a trail ('ok'; a day still open today does not break it): { best } or null under three days. */
export function streakPattern(trail = []) {
  let best = 0;
  let run = 0;
  for (const s of trail) {
    if (s === 'ok') best = Math.max(best, ++run);
    else if (s !== 'today') run = 0;
  }
  return best >= 3 ? { best } : null;
}

/** How many of the finished weeks (the last six, not this one) reached the goal of the week: { n, of } or null under three finished weeks or when none did. */
export function weeksPattern(history) {
  if (history?.kind !== 'weeks' || !(history.goal > 0)) return null;
  const done = history.done;
  const last = done.reduce((a, v, i) => (v != null ? i : a), -1);
  const past = done.slice(0, Math.max(0, last)).filter((v) => v != null).slice(-6);
  if (past.length < 3) return null;
  const n = past.filter((v) => v >= history.goal).length;
  // «0 of 4» would only be a mood-killer: a pattern needs at least one week that worked
  return n > 0 ? { n, of: past.length } : null;
}

/**
 * The patterns for the page: [{ id, kind, vars, source }] with at most three, in a fixed order (weekday, streak, weeks).
 * items: the items of quellen.js (trail and history are read from them); tickDays: the days of the ticks of the last weeks.
 */
export function muster({ today, tickDays = [], items = [] }) {
  const out = [];
  const w = weekdayPattern(tickDays, today);
  if (w) out.push({ id: 'weekday', kind: 'weekday', vars: w, source: { kind: 'ticks', n: w.total, weeks: w.weeks } });
  const c = items.find((i) => i.trail?.length && streakPattern(i.trail));
  if (c) out.push({ id: `streak:${c.id}`, kind: 'streak', vars: { ...streakPattern(c.trail), item: c }, source: { kind: 'days', item: c } });
  const h = items.find((i) => i.history?.kind === 'weeks' && weeksPattern(i.history));
  if (h) out.push({ id: `weeks:${h.id}`, kind: 'weeks', vars: weeksPattern(h.history), source: { kind: 'weeks' } });
  return out.slice(0, MAX_MUSTER);
}
