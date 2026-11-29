// «Eine Wochenansicht» (Noah 29.11.2026): «Stunden nur diese Woche», die Arten der Woche
// Bereich: Training, Woche und Challenge
import { describe, it, expect } from 'vitest';
import { modeOf, logOf, setMode, hoursOverride } from '../src/lib/training/wochenlog.js';
import { modeCfg, defaultsFor, planOf } from '../src/lib/training/wochenplan.js';
import { turnMode, withHours, MODES } from '../src/lib/training/week/modes.js';

describe('stunden nur diese woche', () => {
  it('modeOf keeps hours inside the limits and drops light and hard', () => {
    expect(modeOf({ hours: 8 })).toEqual({ hours: 8 });
    expect(modeOf({ hours: 8, light: true, ski: true })).toEqual({ hours: 8, ski: true });
    expect(modeOf({ hours: 3 })).toEqual({});
    expect(modeOf({ hours: 40 })).toEqual({});
    expect(modeOf({ hours: 'x' })).toEqual({});
    expect(modeOf({ hours: 8.4 })).toEqual({ hours: 8 });
  });

  it('withHours sets and takes away, and replaces lighter and harder', () => {
    expect(withHours({ light: true, rain: true }, 9)).toEqual({ rain: true, hours: 9 });
    expect(withHours({ hours: 9, rain: true }, null)).toEqual({ rain: true });
  });

  it('turnMode keeps the pairs apart', () => {
    expect(turnMode({ light: true }, 'hard')).toEqual({ hard: true });
    expect(turnMode({ hit: true }, 'kraft')).toEqual({ kraft: true });
    expect(turnMode({ hours: 8 }, 'rain')).toEqual({ hours: 8, rain: true });
    expect(MODES.map((m) => m.key)).toEqual(['light', 'hard', 'hit', 'kraft', 'ski', 'rain']);
  });

  it('modeCfg: the hours replace the goal, also the goal of a week with TrainingPeaks', () => {
    const cfg = planOf(null).winter;
    expect(cfg.hours).toBe(defaultsFor(false).hours);
    expect(modeCfg(cfg, false, { hours: 8 }).hours).toBe(8);
    expect(modeCfg({ ...cfg, tpHours: 20 }, false, { hours: 8 }).tpHours).toBe(8);
    expect(modeCfg({ ...cfg, tpHours: 20 }, false, { hours: 8, light: true }).hours).toBe(8);
    expect(modeCfg(cfg, false, { hours: 3 }).hours).toBe(cfg.hours); // out of the limits: ignored
  });

  it('setMode writes the hours of one week only, hoursOverride reads them', () => {
    const today = '2026-11-25';
    const mon = '2026-11-23';
    let log = setMode(logOf(null), mon, { hours: 8 }, today);
    expect(hoursOverride(log, mon)).toBe(8);
    expect(hoursOverride(log, '2026-11-30')).toBe(null);
    log = setMode(log, mon, withHours({ hours: 8 }, null), today);
    expect(hoursOverride(log, mon)).toBe(null);
  });
});
