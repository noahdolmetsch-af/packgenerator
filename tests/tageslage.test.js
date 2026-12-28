// Bereich: Heute
// «Tageslage» (Noah 29.11.2026): the shared calculation of the card «Für heute» (slider, evening, plan, «Passt nicht»). Fictional days only.
import { describe, it, expect } from 'vitest';
import { tageslage, shiftLevel, learnedShift, fitRate, phaseOf, openPlan, tipOfLevel } from '../src/lib/tag/tageslage.js';

const day = '2026-10-09';

describe('tageslage: the shared calculation of a day', () => {
  it('phase: today until 18, tomorrow until 22, gone at night', () => {
    expect([phaseOf(9), phaseOf(17), phaseOf(18), phaseOf(21), phaseOf(22), phaseOf(3)]).toEqual(['today', 'today', 'tomorrow', 'tomorrow', 'gone', 'gone']);
  });
  it('slider: careful goes one step calmer, bold one step more, never past the ends', () => {
    expect(shiftLevel('hard', -1)).toBe('normal');
    expect(shiftLevel('rest', 1)).toBe('easy');
    expect(shiftLevel('rest', -1)).toBe('rest');
    expect(shiftLevel('hard', 1)).toBe('hard');
    expect(shiftLevel(null, 1)).toBe(null);
  });
  it('the slider changes the card, the base level stays visible', () => {
    const a = tageslage({ day, hour: 9, level: 'hard', mut: 'careful', dry: true });
    expect(a.base).toBe('hard');
    expect(a.level).toBe('normal');
    const b = tageslage({ day, hour: 9, level: 'normal', mut: 'bold', dry: false });
    expect(b.level).toBe('hard');
    expect(b.card.kind).toBe('wet');
  });
  it('Passt nicht: two «too much» in a week make it calmer, one does not, old ones do not count', () => {
    const p = (d, reason) => ({ day: d, reason });
    expect(learnedShift([p('2026-10-08', 'hard')], day)).toBe(0);
    expect(learnedShift([p('2026-10-08', 'hard'), p('2026-10-05', 'hard')], day)).toBe(-1);
    expect(learnedShift([p('2026-10-08', 'easy'), p('2026-10-07', 'easy')], day)).toBe(1);
    expect(learnedShift([p('2026-09-20', 'hard'), p('2026-09-21', 'hard')], day)).toBe(0);
    expect(learnedShift([p('2026-10-08', 'hard'), p('2026-10-07', 'hard'), p('2026-10-06', 'easy'), p('2026-10-05', 'easy')], day)).toBe(0);
    expect(learnedShift([p('2026-10-08', 'time'), p('2026-10-07', 'time')], day)).toBe(0);
  });
  it('4a: a day with nothing special or no values is «go as planned», never empty', () => {
    expect(tageslage({ day, hour: 9, level: 'normal', dry: true }).card.kind).toBe('steady');
    expect(tageslage({ day, hour: 9, level: null }).card.kind).toBe('steady');
    expect(tageslage({ day, hour: 9, level: 'rest' }).card.kind).toBe('rest');
    // on rain too: a normal day with rain is «inside, or later», not «nothing stands out»
    expect(tageslage({ day, hour: 9, level: 'normal', dry: false }).card.kind).toBe('wet');
    expect(tageslage({ day, hour: 9, level: null, dry: false }).card.kind).toBe('wet');
  });
  it('evening looks to tomorrow: its plan, else its weather; at night nothing', () => {
    const plan = [{ id: 'a', day: '2026-10-10', mins: 90, zone: 4, name: 'Intervals' }];
    const e = tageslage({ day, hour: 19, level: 'hard', plan, planNext: plan });
    expect(e.phase).toBe('tomorrow');
    expect(e.card.kind).toBe('next-plan');
    expect(e.card.vars.name).toBe('Intervals');
    expect(tageslage({ day, hour: 19, dryNext: true }).card.kind).toBe('next-dry');
    expect(tageslage({ day, hour: 19, dryNext: false }).card.kind).toBe('next-wet');
    expect(tageslage({ day, hour: 19 }).card.kind).toBe('next-open');
    expect(tageslage({ day, hour: 23, level: 'hard' }).card).toBe(null);
  });
  it('evening: a tour day tomorrow beats weather, the open day and the plan (Noah 08.12.2026 «2a»)', () => {
    const tour = { id: 'tr1', title: 'Alpentour', n: 3, m: 4 };
    const plan = [{ id: 'a', day: '2026-10-10', mins: 90, zone: 4, name: 'Intervals' }];
    for (const extra of [{}, { dryNext: true }, { dryNext: false }, { plan, planNext: plan }]) {
      const c = tageslage({ day, hour: 19, tourNext: tour, ...extra }).card;
      expect(c.kind).toBe('next-tour');
      expect(c.vars).toEqual({ name: 'Alpentour', n: 3, m: 4 });
      expect(c.body).toBe('Day {n} of {m} of your tour.');
      expect(c.mainHref).toBe(`#/tour/${encodeURIComponent('t:tr1')}`);
    }
    expect(tageslage({ day, hour: 19, tourNext: { ...tour, n: 1 } }).card.body).toBe('The tour starts tomorrow.');
    // by day the tour does not touch the card, at night nothing shows
    expect(tageslage({ day, hour: 9, level: 'normal', tourNext: tour }).card.kind).not.toBe('next-tour');
    expect(tageslage({ day, hour: 23, tourNext: tour }).card).toBe(null);
  });
  it('plan of today: named, and a hard session on a calm day is a clash; the card never changes the plan', () => {
    const plan = [
      { id: 'x', day, mins: 60, zone: 4, name: 'Hills', done: false },
      { id: 'y', day, mins: 30, zone: 1, name: 'Spin', done: true },
      { id: 'z', day: '2026-10-10', mins: 30, zone: 1 },
    ];
    expect(openPlan(plan, day)).toMatchObject({ id: 'x', hard: true, mins: 60 });
    expect(openPlan([{ id: 'r', day, rest: true, mins: 0 }], day)).toBe(null);
    const l = tageslage({ day, hour: 9, level: 'easy', plan });
    expect(l.plan.id).toBe('x');
    expect(l.clash).toBe(true);
    expect(tageslage({ day, hour: 9, level: 'hard', plan, dry: true }).clash).toBe(false);
    expect(plan[0].day).toBe(day);
  });
  it('Gestern follows: calm levels give the tip «easy», others nothing of their own', () => {
    expect(tipOfLevel('rest')).toBe('easy');
    expect(tipOfLevel('easy')).toBe('easy');
    expect(tipOfLevel('normal')).toBe(null);
    expect(tipOfLevel(null)).toBe(null);
  });
});

describe('Hat gepasst (Lern-Paket Stufe 2): ein Ja ist das Gegengewicht zu «Passt nicht»', () => {
  const p = (d, reason) => ({ day: d, reason });
  it('without a «Hat gepasst» the result is the same as before (alt gegen neu)', () => {
    expect(learnedShift([p('2026-10-08', 'hard'), p('2026-10-05', 'hard')], day)).toBe(-1);
    expect(learnedShift([p('2026-10-08', 'easy'), p('2026-10-07', 'easy')], day)).toBe(1);
  });
  it('each yes takes one «too much» away: two «too much» and one yes are not enough to make it calmer', () => {
    expect(learnedShift([p('2026-10-08', 'hard'), p('2026-10-07', 'hard'), p('2026-10-06', 'ok')], day)).toBe(0);
    expect(learnedShift([p('2026-10-08', 'hard'), p('2026-10-07', 'hard'), p('2026-10-06', 'hard'), p('2026-10-05', 'ok')], day)).toBe(-1);
    expect(learnedShift([p('2026-10-08', 'hard'), p('2026-10-07', 'hard'), p('2026-10-06', 'hard'), p('2026-10-05', 'ok'), p('2026-10-04', 'ok')], day)).toBe(0);
    expect(learnedShift([p('2026-10-08', 'hard'), p('2026-10-07', 'hard'), p('2026-10-06', 'hard'), p('2026-10-05', 'hard')], day)).toBe(-1);
    expect(learnedShift([p('2026-10-08', 'ok'), p('2026-10-07', 'ok'), p('2026-10-06', 'ok')], day)).toBe(0);
  });
  it('fitRate counts the answers of the last 14 days: yes against all notes', () => {
    expect(fitRate([], day)).toEqual({ ok: 0, total: 0 });
    expect(fitRate([p('2026-10-08', 'ok'), p('2026-10-07', 'hard'), p('2026-10-06', 'ok'), p('2026-09-01', 'ok')], day)).toEqual({ ok: 2, total: 3 });
  });
});
