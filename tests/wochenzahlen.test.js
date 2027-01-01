// Bereich: Training, Woche und Challenge
// «Eine Wochenrechnung» (Noah «ja» 06.12.2026, Gesamtklicktest Fund B1): Erledigt, Geplant und Einheiten im Plan einer Woche werden an EINER
// Stelle gerechnet (src/lib/training/wochenzahlen.js); Training, Wochenplan, Meine Woche und Ziele lesen sie dort. Fiktive Daten, Kalendertage.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { planShare, doneWeek, planWeekNumbers, sessionsOfWeek, weekPlanOf, geplantWeek, planTicks, weekShareOf } from '../src/lib/training/wochenzahlen.js';
import { weekCalc } from '../src/lib/weekcalc.js';
import { weekNumbers, DEFAULT_BOUNDS } from '../src/lib/training.js';
import { normAct } from '../src/lib/flow.js';
import { meinPlan } from '../src/lib/training/meinplan.js';

const P = 'test_data_gtp_';
const MON = '2026-11-09';
const FLOW = [
  normAct({ id: 'tennis', name: 'Tennis', icon: 'tennis', ring: 'move', goals: [{ id: 'g', count: 1, days: 7 }] }),
  normAct({ id: 'yoga', name: 'Yoga', icon: 'yoga', ring: 'move', goals: [{ id: 'g', count: 1, days: 7 }] }),
  normAct({ id: 'meditation', name: 'Meditation', icon: 'lotus', ring: 'mind', goals: [{ id: 'g', count: 1, days: 1 }] }),
];
const tick = (id, actId, day, f = {}) => ({ id: `${P}${id}`, actId, day, at: `${day}T10:00:00.000Z`, n: 1, ...f });
const planTick = (id, actId, day, min) => tick(id, actId, day, { via: 'plan', unit: `${actId}@1`, min });
const strava = (id, day, f = {}) => ({ id: `${P}${id}`, day, time: '18:00', name: `${P}Runde`, type: 'Tennis', kind: 'other', movingS: 3600, ...f });

describe('Erledigt: one number from the shared week calculation', () => {
  it('is the number of weekCalc (the same as Heute, the Rückblick and Auswerten) plus the ticked meditation and stretching, in hours and units', () => {
    const data = { acts: [strava('a', '2026-11-12', { type: 'Yoga' })], flowActs: FLOW, log: [planTick('t1', 'tennis', '2026-11-10', 90)] };
    const d = doneWeek(data, MON);
    const c = weekCalc(data, MON);
    expect(d.moveSecs).toBe(c.secs); // no meditation in this week: nothing is added
    expect(d.secs).toBe(c.secs);
    expect(d.n).toBe(c.n);
    expect(d.mins).toBe(Math.round(c.secs / 60));
    expect(d.secs).toBeGreaterThanOrEqual(90 * 60);
  });
  it('a tick with a duration counts, and says how much of it stands only on the tick', () => {
    const d = doneWeek({ acts: [], flowActs: FLOW, log: [planTick('t1', 'tennis', '2026-11-10', 90)] }, MON);
    expect(d.mins).toBe(90);
    expect(d.tickedSecs).toBe(90 * 60);
    expect(d.tickedN).toBe(1);
  });
  it('a recording of the same session takes the tick\'s place: one unit, no «only ticked»', () => {
    const d = doneWeek({ acts: [strava('r', '2026-11-10')], flowActs: FLOW, log: [planTick('t1', 'tennis', '2026-11-10', 90)] }, MON);
    expect(d.n).toBe(1);
    expect(d.tickedSecs).toBe(0);
  });
  it('a recording of another day or of another sport is its own unit', () => {
    const d = doneWeek({ acts: [strava('r', '2026-11-12'), strava('y', '2026-11-10', { type: 'Yoga' })], flowActs: FLOW, log: [planTick('t1', 'tennis', '2026-11-10', 90)] }, MON);
    expect(d.n).toBe(3);
    expect(d.tickedSecs).toBe(90 * 60);
  });
  it('a tick of another week does not count in this week; a ticked meditation does (Noah «a» 01.01.2027), the units stay movement units', () => {
    const d = doneWeek({ acts: [], flowActs: FLOW, log: [planTick('t0', 'tennis', '2026-11-03', 60), tick('m', 'meditation', '2026-11-10', { min: 20 })] }, MON);
    expect(d.n).toBe(0);
    expect(d.moveSecs).toBe(0);
    expect(d.quietSecs).toBe(20 * 60);
    expect(d.quietN).toBe(1);
    expect(d.secs).toBe(20 * 60);
    expect(d.mins).toBe(20);
  });
  it('a unit of the weekly plan ticked only in the plan counts its planned minutes, once; the same day in the history takes its place', () => {
    const snap = { hours: 6, units: [{ id: 'u-med', type: 'med', d: 1, t: '07:00', mins: 20 }, { id: 'u-str', type: 'stretch', d: 2, t: '07:10', mins: 10 }, { id: 'u-med2', type: 'med', d: 3, t: '07:00', mins: 20 }] };
    const weeklog = { weeks: { [MON]: { done: { 'u-med': '2026-11-10', 'u-str': '2026-11-11', 'u-med2': '2026-11-12' }, no: [], pins: {}, mode: {}, released: [], snap } } };
    const data = { acts: [], flowActs: FLOW, log: [tick('m', 'meditation', '2026-11-10', { min: 15 })], planner: { weeklog } };
    const d = doneWeek(data, MON);
    expect(d.quietSecs).toBe((15 + 10 + 20) * 60); // Tuesday: the history (15), Wednesday: the plan's stretching (10), Thursday: the plan's meditation (20)
    expect(d.quietN).toBe(3);
    expect(d.secs).toBe(d.quietSecs);
  });
  it('a unit that was let go does not count', () => {
    const snap = { hours: 6, units: [{ id: 'u-med', type: 'med', d: 1, t: '07:00', mins: 20 }] };
    const weeklog = { weeks: { [MON]: { done: { 'u-med': '2026-11-10' }, no: [], pins: {}, mode: {}, released: ['u-med'], snap } } };
    expect(doneWeek({ acts: [], flowActs: FLOW, log: [], planner: { weeklog } }, MON).quietSecs).toBe(0);
  });
  it('a planned session ticked by hand counts its planned minutes, minus what a recording of its day counted already (nothing twice)', () => {
    const sessions = [
      { id: 's1', day: '2026-11-10', kind: 'bike', name: 'Intervalle', mins: 79, zone: 2, src: 'tp', done: true },
      { id: 's2', day: '2026-11-09', kind: 'bike', name: 'Kontrolliert', mins: 64, zone: 2, src: 'tp', done: true },
      { id: 's3', day: '2026-11-12', kind: 'bike', name: 'Offen', mins: 250, zone: 2, src: 'tp' },
    ];
    const ride = { id: `${P}r6`, day: '2026-11-10', time: '12:00', name: `${P}Zwift`, type: 'Ride', kind: 'bike', km: 3, hm: 0, movingS: 6 * 60 };
    const d = doneWeek({ acts: [ride], flowActs: FLOW, log: [], sessions }, MON);
    expect(d.mins).toBe(64 + 79); // the 6 minute ride is part of the 79
    expect(d.tickedSecs).toBe((64 + 73) * 60);
    expect(doneWeek({ acts: [ride], flowActs: FLOW, log: [], sessions: [] }, MON).mins).toBe(6); // without the plan sessions only the recording
  });
  it('without data there is no number (the page shows the recordings alone)', () => {
    expect(doneWeek(null, MON)).toBeNull();
  });
});

describe('Geplant and Einheiten im Plan: one count', () => {
  const units = [
    { id: 'tennis@1', type: 'tennis', mins: 60, d: 1 },
    { id: 'gym@2', type: 'gym', mins: 50, d: 2 },
    { id: 'med@1', type: 'med', mins: 30, d: 1 },
    { id: 'stretch@4', type: 'stretch', mins: 10, d: 4 },
    { id: 'rest#1', type: 'rest', mins: 180, d: 4 },
    { id: 'yoga@0', type: 'yoga', mins: 60, d: 0 },
  ];
  const sessions = [
    { id: 's1', day: '2026-11-11', kind: 'bike', mins: 120, src: 'tp' },
    { id: 's2', day: '2026-11-14', kind: 'run', mins: 40 },
    { id: 's3', day: '2026-11-20', kind: 'run', mins: 99 }, // next week
    { id: 'rest-1', day: '2026-11-12', rest: true, mins: 0 },
  ];
  it('the free rest day holds no hours, meditation and stretching do (like the planner), what was let go does not', () => {
    const p = planWeekNumbers({ units, released: ['yoga@0'], sessions, team: [{ mins: 90 }], monday: MON });
    expect(p.own).toBe(60 + 50 + 30 + 10); // tennis, gym, med, stretch
    expect(p.sessions).toBe(160);
    expect(p.team).toBe(90);
    expect(p.mins).toBe(150 + 160 + 90);
  });
  it('units are what can be ticked: without meditation and stretching, the rest day and the sessions in', () => {
    const p = planWeekNumbers({ units, released: ['yoga@0'], sessions, monday: MON });
    expect(p.units).toBe(2 + 1 + 2); // tennis, gym + rest + two sessions
    expect(p.quietUnits).toBe(2);
  });
  it('without a weekly plan the sessions alone are the plan', () => {
    const p = planWeekNumbers({ sessions, monday: MON });
    expect(p).toMatchObject({ mins: 160, units: 2, own: 0, team: 0 });
  });
  it('sessionsOfWeek leaves out the free days, the team entries and other weeks', () => {
    expect(sessionsOfWeek(sessions, MON).map((s) => s.id)).toEqual(['s1', 's2']);
    expect(sessionsOfWeek(null, MON)).toEqual([]);
  });
  it('Meine Woche counts the same hours and units as the shared place (one count, not two)', () => {
    const stored = null;
    const rawPlan = { sessions: [{ id: 's1', day: '2026-11-11', kind: 'bike', name: 'Ride', mins: 120, zone: 2 }, { id: 's2', day: '2026-11-14', kind: 'run', name: 'Run', mins: 40, zone: 2 }] };
    const m = meinPlan({ stored, rawPlan, today: '2026-11-11' });
    const p = planWeekNumbers({ sessions: rawPlan.sessions, monday: MON });
    expect(m.week.plannedMins).toBe(p.mins);
    expect(m.week.units).toBe(p.units);
  });
});

describe('Geplant of any page: the planner week and the count come from the shared place', () => {
  const TODAY = '2026-11-10'; // a Tuesday of the week of MON
  const planner = { weekplan: {}, weeklog: null, plan: { sessions: [{ id: 's1', day: '2026-11-11', kind: 'bike', mins: 120, src: 'tp' }] }, sp: null };
  it('there is a planner week only for this week and next week, and only once a weekly plan is saved', () => {
    expect(weekPlanOf({ ...planner, weekplan: null }, MON, TODAY)).toBeNull();
    expect(weekPlanOf(planner, '2026-11-02', TODAY)).toBeNull();
    expect(weekPlanOf(planner, '2026-11-23', TODAY)).toBeNull();
    expect(weekPlanOf(planner, MON, TODAY).wk.units.length).toBeGreaterThan(0);
    expect(weekPlanOf(planner, '2026-11-16', TODAY).wk.units.length).toBeGreaterThan(0);
  });
  it('geplantWeek is planWeekNumbers of that planner week plus the sessions of the plan (what Training, Woche and Wochenplan all say)', () => {
    const data = { acts: [], flowActs: FLOW, log: [], sessions: [{ id: 's1', day: '2026-11-11', kind: 'bike', mins: 120, src: 'tp' }], planner };
    const wp = weekPlanOf(planner, MON, TODAY);
    const g = geplantWeek(data, MON, TODAY);
    expect(g).toEqual(planWeekNumbers({ units: wp.wk.units, released: wp.log.released, sessions: data.sessions, team: wp.wk.team, monday: MON }));
    expect(g.sessions).toBe(120);
  });
  it('a week without a planner week holds the sessions alone; without data there is no number', () => {
    const data = { acts: [], flowActs: FLOW, log: [], sessions: [{ id: 's1', day: '2026-11-04', kind: 'bike', mins: 90, src: 'tp' }], planner };
    const g = geplantWeek(data, '2026-11-02', TODAY);
    expect(g.mins).toBe(90);
    expect(g.units).toBe(1);
    expect(geplantWeek(null, MON, TODAY)).toBeNull();
  });
});

describe('the Training numbers take the shared Erledigt', () => {
  it('weekNumbers with doneSecs: the total is the shared number, what the beats do not explain is «unknown»', () => {
    const acts = [{ id: 'a', day: '2026-11-10', movingS: 3600, hist: null }];
    const w = weekNumbers(acts, [], MON, DEFAULT_BOUNDS, 5 * 3600);
    expect(w.secs).toBe(5 * 3600);
    expect(w.zones.reduce((a, x) => a + x, 0) + w.unknown).toBe(5 * 3600);
    expect(weekNumbers(acts, [], MON, DEFAULT_BOUNDS).secs).toBe(3600); // without it: the recordings alone
  });
});

describe('Wächter: the pages read the numbers at the shared place', () => {
  const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
  it.each(['src/pages/flow/TrainingWeek.svelte', 'src/pages/flow/Wochenplan.svelte', 'src/pages/flow/Meinplan.svelte', 'src/lib/ziele/laden.js', 'src/pages/Woche.svelte', 'src/lib/flow/weekunits.js'])('%s imports training/wochenzahlen.js', (p) => {
    expect(src(p)).toMatch(/training\/wochenzahlen\.js/);
  });
});

describe('planShare: «x von y geplanten Einheiten», the rest as «+ n weitere»', () => {
  it('fewer done than planned: all done are in the plan', () => {
    expect(planShare(5, 11)).toEqual({ done: 5, of: 11, extra: 0 });
  });
  it('more done than planned: the plan is full, the rest stands behind it (never «9 von 1»)', () => {
    expect(planShare(9, 1)).toEqual({ done: 1, of: 1, extra: 8 });
  });
  it('no plan: everything done is extra', () => {
    expect(planShare(4, 0)).toEqual({ done: 0, of: 0, extra: 4 });
    expect(planShare(null, undefined)).toEqual({ done: 0, of: 0, extra: 0 });
  });
});

describe('«nur im Plan» ticks count in x von y (the plan says «I did it», no history entry)', () => {
  const TODAY = '2026-11-10';
  const planner = { weekplan: {}, weeklog: null, plan: null, sp: null };
  it('a ticked unit of the plan counts, meditation and stretching (own line) and units let go do not; past weeks have no planner week', () => {
    const wp = weekPlanOf(planner, MON, TODAY);
    const live = wp.wk.units.filter((u) => !['med', 'stretch'].includes(u.type));
    const quiet = wp.wk.units.find((u) => ['med', 'stretch'].includes(u.type));
    const done = { [live[0].id]: TODAY, [live[1].id]: TODAY, ...(quiet ? { [quiet.id]: TODAY } : {}) };
    const withLog = (released = []) => ({ acts: [], flowActs: FLOW, log: [], sessions: [], planner: { ...planner, weeklog: { v: 1, weeks: { [MON]: { done, no: [], pins: {}, mode: {}, released, snap: null } } } } });
    expect(planTicks(withLog(), MON, TODAY)).toBe(2);
    expect(planTicks(withLog([live[1].id]), MON, TODAY)).toBe(1);
    expect(planTicks(withLog(), '2026-11-02', TODAY)).toBe(0);
    expect(weekShareOf(withLog(), MON, TODAY).done).toBe(2);
    expect(weekShareOf(null, MON, TODAY)).toBeNull();
  });
});
