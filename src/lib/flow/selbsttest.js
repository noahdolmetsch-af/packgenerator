/**
 * «Wöchentlicher Selbsttest» (Noah 29.11.2026, Punkt 4 des Pakets «Haken-Verlauf», nach dem Fehler «Gym: 10 Tage her», der niemand merkte): once a week the
 * app checks its own numbers against the ticks. It counts the raw ticks (the flowLog) the plain way and compares with what the pages say:
 * (1) the grid shows every day on which an activity was ticked, (2) «Rests longest» names the real last tick (activities with the same name as
 * one), (3) no activity stands twice under one name, (4) no tick belongs to an activity that is gone (unless it was kept on purpose),
 * (5) no tick lies in the future, (6) no watch workout waits at «Count?» for a long time. A difference is reported in words, never hidden
 * and never corrected by itself. Pure rules, no page, no database. The page part is HakenSelbsttest.svelte.
 */
import { addDays, daysBetween, normAct } from '../flow.js';
import { rowsOf } from './hakenverlauf.js';
import { pauseLine } from './tagwoche.js';
import { sameActs } from './satz.js';
import { nameKey } from './similar.js';

export const AUTO_RUN_DAYS = 7; // the test runs by itself when the last run is this old
export const SPAN = 90; // the days the grid is checked over
export const WAIT_DAYS = 7; // a watch workout older than this at «Count?» is reported

/**
 * log: flowLog; acts: flowActs; goneIds: the ids of «Gelöscht, Verlauf behalten»; waiting: the watch workouts at «Count?» (suggestions()); today.
 * → { day: today, checks (how many numbers were compared), issues: [{ kind, ... }], notes: [{ kind: 'uhr', n, oldest }] }
 * kinds: 'raster' { actId, days }, 'pause' { actId, says, real }, 'doppelt' { name, actIds }, 'verwaist' { n }, 'zukunft' { n }
 */
export function selbsttest({ log = [], acts = [], goneIds = [], waiting = [], today } = {}) {
  const live = acts.map(normAct);
  const issues = [];
  let checks = 0;
  const from = addDays(today, -(SPAN - 1));

  // (1) the grid shows every day with an own tick
  const grid = rowsOf({ acts, log, tripDayList: [], today, n: SPAN });
  const rows = new Map(grid.groups.flatMap((g) => g.rows).map((r) => [r.act.id, r]));
  for (const a of live.filter((x) => !x.paused)) {
    const raw = new Set(log.filter((e) => e.actId === a.id && e.day >= from && e.day <= today).map((e) => e.day));
    if (!raw.size) continue;
    checks += 1;
    const shown = rows.get(a.id)?.days ?? new Set();
    const missing = [...raw].filter((d) => !shown.has(d)).sort();
    if (missing.length) issues.push({ kind: 'raster', actId: a.id, days: missing });
  }

  // (2) «Rests longest» names the real last tick
  const p = pauseLine(log, live, today);
  if (p) {
    checks += 1;
    const ids = new Set(sameActs(p.act, live));
    const last = log.filter((e) => ids.has(e.actId) && e.day <= today).map((e) => e.day).sort().at(-1);
    const real = last ? daysBetween(last, today) : null;
    if (real !== p.since) issues.push({ kind: 'pause', actId: p.act.id, says: p.since, real });
  }

  // (3) one name, one activity
  const byName = new Map();
  for (const a of live.filter((x) => !x.paused)) {
    const k = nameKey(a.nameDe || a.name);
    if (!k) continue;
    byName.set(k, [...(byName.get(k) ?? []), a]);
  }
  checks += 1;
  for (const list of byName.values()) if (list.length > 1) issues.push({ kind: 'doppelt', name: list[0].nameDe || list[0].name, actIds: list.map((a) => a.id) });

  // (4) every tick has its activity (or was kept on purpose), (5) none lies in the future
  const known = new Set([...live.map((a) => a.id), ...goneIds]);
  const orphans = log.filter((e) => e.actId && !known.has(e.actId) && !String(e.via ?? '').startsWith('strava-only'));
  checks += 1;
  if (orphans.length) issues.push({ kind: 'verwaist', n: orphans.length });
  const future = log.filter((e) => e.day > today);
  checks += 1;
  if (future.length) issues.push({ kind: 'zukunft', n: future.length });

  // a pointer, no difference: watch workouts that have waited a week or more at «Count?»
  const notes = [];
  const old = waiting.filter((s) => s.day < addDays(today, -WAIT_DAYS));
  if (old.length) notes.push({ kind: 'uhr', n: old.length, oldest: old.map((s) => s.day).sort()[0] });

  return { day: today, checks, issues, notes };
}

/** Does the test run by itself now? last: the saved result or null. */
export const dueNow = (last, today) => !last?.day || daysBetween(last.day, today) >= AUTO_RUN_DAYS;
