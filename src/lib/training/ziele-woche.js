/**
 * «Meine Ziele diese Woche» (Noah 13.12.2026 «1-5a», Frage 4a, Thread «Trainingswoche jede Woche leicht anpassen»): the units a person wants per week
 * (the goals of the weekly plan, training/wochenplan.js) with «+» and «−». By default a change counts for THIS week only (`mode.counts` of the week
 * in training.weeklog, applied by `modeCfg`); «Immer so» writes it into the standard goals instead. Pure: no clock, no database, no texts.
 */
import { GOAL_TYPES, MAX_COUNT, stepCount } from './wochenplan.js';

/** The units shown: every goal type but the free rest block (it holds no hours). */
export const SHOWN = GOAL_TYPES.filter((t) => t !== 'rest');

/**
 * The rows of the card. cfg: the stored goals of the season; mode: the mode of the week ({ counts }).
 * → [{ type, base, now, delta }] — base: the standard goal, now: this week, delta: now − base.
 */
export function goalRows(cfg, mode = {}) {
  return SHOWN.map((type) => {
    const base = cfg.counts?.[type] ?? 0;
    const now = Math.max(0, Math.min(MAX_COUNT[type], base + (mode.counts?.[type] ?? 0)));
    return { type, base, now, delta: now - base };
  });
}

/** The week's mode after one step of one unit, for this week only (a delta of 0 is dropped). */
export function stepForWeek(cfg, mode = {}, type, dir) {
  if (!SHOWN.includes(type)) return mode;
  const base = cfg.counts?.[type] ?? 0;
  const now = Math.max(0, Math.min(MAX_COUNT[type], base + (mode.counts?.[type] ?? 0) + dir));
  const counts = { ...(mode.counts ?? {}) };
  if (now === base) delete counts[type];
  else counts[type] = now - base;
  const out = { ...mode };
  if (Object.keys(counts).length) out.counts = counts;
  else delete out.counts;
  return out;
}

/**
 * «Immer so»: the standard goal becomes what the week shows after the step, and the week's own change for that unit goes (it is the standard now).
 * → { cfg, mode }
 */
export function stepAlways(cfg, mode = {}, type, dir, summer) {
  if (!SHOWN.includes(type)) return { cfg, mode };
  const base = cfg.counts?.[type] ?? 0;
  const now = Math.max(0, Math.min(MAX_COUNT[type], base + (mode.counts?.[type] ?? 0) + dir));
  const counts = { ...(mode.counts ?? {}) };
  delete counts[type];
  const out = { ...mode };
  if (Object.keys(counts).length) out.counts = counts;
  else delete out.counts;
  return { cfg: stepCount(cfg, type, now - base, summer), mode: out };
}
