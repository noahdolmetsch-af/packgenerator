// Bereich: Training, Woche und Challenge
// «Meine Ziele diese Woche» (Noah 13.12.2026 «1-5a», Frage 4a): +/- gilt nur fuer diese Woche (mode.counts im Wochenlog), «Immer so» aendert das Standardziel.
import { describe, it, expect } from 'vitest';
import { goalRows, stepForWeek, stepAlways, SHOWN } from '../src/lib/training/ziele-woche.js';
import { modeOf, setMode, logOf, weekLog } from '../src/lib/training/wochenlog.js';
import { configOf, modeCfg, planWeek } from '../src/lib/training/wochenplan.js';

const cfg = configOf({ hours: 8, counts: { hockey: 1, tennis: 2, yoga: 2, gym: 1, sauna: 0, rest: 0, bikeOut: 2, bikeIn: 0, runOut: 1, runIn: 0, mini: 0 } }, false);
const MON = '2026-12-14';

describe('the week\'s own change', () => {
  it('modeOf keeps only known goal types with a whole change, and drops zero', () => {
    expect(modeOf({ counts: { tennis: 1, yoga: 0, nope: 2, gym: 'x', bikeOut: -2 } })).toEqual({ counts: { tennis: 1, bikeOut: -2 } });
    expect(modeOf({ counts: { tennis: 99 } })).toEqual({});
  });
  it('the rows show the standard, this week and the difference', () => {
    const rows = goalRows(cfg, { counts: { tennis: 1, gym: -1 } });
    const r = Object.fromEntries(rows.map((x) => [x.type, x]));
    expect(r.tennis).toMatchObject({ base: 2, now: 3, delta: 1 });
    expect(r.gym).toMatchObject({ base: 1, now: 0, delta: -1 });
    expect(SHOWN).not.toContain('rest');
  });
  it('a step for this week changes only the week, a step back to the standard drops the change', () => {
    const m1 = stepForWeek(cfg, {}, 'tennis', 1);
    expect(m1).toEqual({ counts: { tennis: 1 } });
    expect(stepForWeek(cfg, m1, 'tennis', -1)).toEqual({});
    expect(stepForWeek(cfg, { light: true }, 'gym', 1)).toEqual({ light: true, counts: { gym: 1 } });
    expect(stepForWeek(cfg, {}, 'hockey', 5).counts.hockey).toBe(1); // MAX_COUNT.hockey 2
  });
  it('the planner of that week uses it, the stored goals stay', () => {
    const mode = stepForWeek(cfg, {}, 'tennis', 1);
    const cw = modeCfg(cfg, false, mode);
    expect(cw.counts.tennis).toBe(3);
    expect(cfg.counts.tennis).toBe(2);
    const units = (c) => planWeek(c, { monday: MON, pins: {}, sessions: [] }).units.filter((u) => u.type === 'tennis').length;
    expect(units(cw)).toBe(units(cfg) + 1);
  });
  it('is stored in the week of the log and not in a past week', () => {
    const log = setMode(logOf(null), MON, stepForWeek(cfg, {}, 'gym', 1), MON);
    expect(weekLog(log, MON).mode.counts).toEqual({ gym: 1 });
    expect(setMode(logOf(null), '2026-12-07', { counts: { gym: 1 } }, MON)).toEqual(logOf(null));
  });
});

describe('«Immer so»', () => {
  it('writes the standard goal and clears the week\'s own change for that unit', () => {
    const r = stepAlways(cfg, { counts: { tennis: 1, gym: 1 } }, 'tennis', -1, false);
    expect(r.cfg.counts.tennis).toBe(2); // shown 3 − 1
    expect(r.mode).toEqual({ counts: { gym: 1 } });
    const r2 = stepAlways(cfg, {}, 'yoga', 1, false);
    expect(r2.cfg.counts.yoga).toBe(3);
    expect(cfg.counts.yoga).toBe(2);
  });
});
