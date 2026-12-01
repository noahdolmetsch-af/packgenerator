// Bereich: Auswerten und Analyse
// «Alltag» (Noah 01.12.2026 «zähneputzen ist keine sportart»): a habit in the category Everyday is ticked and has its streak, but counts as no sport,
// no active minutes and no recovery. Fictional data only.
import { describe, it, expect } from 'vitest';
import { normAct, RINGS, summary, actState } from '../src/lib/flow.js';
import { einheiten } from '../src/lib/flow/einheiten.js';
import { training } from '../src/lib/flow/sportjahr.js';
import { perDay, groups } from '../src/lib/home/gestern.js';
import { perWeek } from '../src/lib/flow/auswertung.js';

const DAY = '2026-11-30';
const acts = [
  { id: 'teeth', name: 'Brush teeth', ring: 'everyday', goals: [{ id: 'g', count: 1, days: 1 }], minMin: 0 },
  { id: 'run', name: 'Running', ring: 'move', goals: [{ id: 'g', count: 1, days: 7 }], minMin: 30 },
  { id: 'sauna', name: 'Sauna', ring: 'rest', goals: [{ id: 'g', count: 2, days: 7 }], minMin: 20 },
];
const tick = (id, actId, extra = {}) => ({ id, actId, day: DAY, at: `${DAY}T07:00:00.000Z`, n: 1, ...extra });
const log = [tick('a', 'teeth'), tick('b', 'run'), tick('c', 'sauna')];
const usual = { teeth: 60, run: 45 };

describe('category Everyday', () => {
  it('is a known category and survives normAct', () => {
    expect(RINGS).toContain('everyday');
    expect(normAct({ id: 'x', name: 'x', ring: 'everyday' }).ring).toBe('everyday');
    expect(normAct({ id: 'x', name: 'x', ring: 'nonsense' }).ring).toBe('move');
  });

  it('gets no estimated minutes, the others still do', () => {
    const u = einheiten({ acts, log, usual });
    const by = Object.fromEntries(u.map((x) => [x.actId, x]));
    expect(by.teeth).toMatchObject({ ring: 'everyday', min: null, minQuelle: null });
    expect(by.run).toMatchObject({ ring: 'move', min: 45, minQuelle: 'ca.' });
  });

  it('is no sport and adds no active minutes', () => {
    const u = einheiten({ acts, log, usual });
    expect(training(u).map((x) => x.actId)).toEqual(['run']);
    expect(perDay(u).get(DAY)).toEqual({ min: 45, ca: 45, n: 1 });
  });

  it('has its own group on the card «Gestern» and stays out of sport and rest', () => {
    const g = groups({ yday: DAY, units: einheiten({ acts, log, usual }), nameOf: (u) => u.actId });
    expect(g.everyday.names.map((x) => x.name)).toEqual(['teeth']);
    expect(g.everyday.min).toBe(0);
    expect(g.sport.names.map((x) => x.name)).toEqual(['run']);
    expect(g.rest.names.map((x) => x.name)).toEqual(['sauna']);
  });

  it('stands in no ring summary and is counted apart in the ticks per week', () => {
    const states = acts.map((a) => actState(normAct(a), log, DAY, []));
    const names = summary(states).missing.map((m) => m.act.id).concat(summary(states).met.map((a) => a.id));
    expect(names).not.toContain('teeth');
    const w = perWeek(log, '2026-11-30', '2026-11-30', (id) => acts.find((a) => a.id === id).ring);
    expect(w[0].rings).toMatchObject({ everyday: 1, move: 1, rest: 1 });
  });
});
