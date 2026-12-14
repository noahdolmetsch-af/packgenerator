// «Ziele im Blick» (Noah 05.12.2026): the sources read the data of the app and make items. Invented data only.
// Bereich: Training, Woche und Challenge
import { describe, it, expect } from 'vitest';
import { QUELLEN, itemsOf } from '../src/lib/ziele/quellen.js';
import { HORIZONS, STATES, headline, segments, calmCounts, gasOffers, sections } from '../src/lib/ziele/modell.js';
import { startOutdoor } from '../src/lib/outdoor.js';
import { newZiel } from '../src/lib/tagesziel.js';
import { flowStates, normAct, addDays } from '../src/lib/flow.js';
import { goalsOf as yearGoalsOf } from '../src/lib/flow/yeargoals.js';
import { wegOf } from '../src/lib/weg/weg.js';

const today = '2026-12-05'; // a Saturday
const outdoor = { rec: startOutdoor({ today: '2026-11-22', until: '2026-12-31', goalMin: 90 }), acts: [] };
const bike = normAct({ id: 'bike', name: 'Velo', ring: 'move', goals: [{ count: 3, days: 7 }] });
const yoga = normAct({ id: 'yoga', name: 'Yoga', ring: 'rest', goals: [{ count: 1, days: 7 }] });
const med = normAct({ id: 'med', name: 'Meditation', ring: 'mind', goals: [{ count: 1, days: 1 }] });
const log = [{ id: 'l1', actId: 'bike', day: '2026-12-03', n: 1 }, { id: 'l2', actId: 'bike', day: '2026-12-04', n: 1 }, { id: 'l3', actId: 'bike', day: '2026-12-05', n: 1 }];
const full = {
  today,
  nowMin: 20 * 60,
  outdoor,
  challenges: [newZiel({ today: '2026-12-01', name: 'Dehnen', unit: 'min', goal: 10, until: '2026-12-31', id: 'tz-1' })],
  week: { goalMins: 900, doneMins: 382, planLeftMins: 345 },
  plan: { hasPlan: true, week: { plannedMins: 800, doneMins: 300, units: 8, doneUnits: 3 }, upTo: { plannedMins: 500 }, soFar: 60 },
  weekGoals: [{ goal: { id: 'km', kind: 'km', of: 150 }, have: 150, of: 150, met: true, left: 2, missing: false }, { goal: { id: 'a', kind: 'act', actId: 'yoga', of: 2 }, have: 0, of: 2, met: false, left: 2, missing: false }],
  year: { goals: yearGoalsOf({}), sums: { km: 5401, hm: 20000 }, azm: { sum: 3000, days: 335 } },
  states: flowStates([bike, yoga, med], log, today, []),
  weg: wegOf({ goals: [{ id: 'g1', title: 'Alpenpass', kind: 'trip', start: '2027-03-01', steps: [{ id: 's1', title: 'Pass planen', due: '2026-11-20', done: false }, { id: 's2', title: 'Velo bereit', due: '2027-02-01', done: false }] }] }).goals,
  race: { key: 'r1', kind: 'app', name: 'Testrennen', date: '2027-06-12', prep: { sum: { done: 2, of: 5, late: 0 } } },
  milestones: [{ id: 'm1', m: { id: 'm1', unit: 'km' }, value: 480, target: 500, next: 2, progress: 0.96 }],
  gemeinden: { total: 2100, been: 410, left: 1690, pct: 20, newYear: 31 },
};

describe('the registry', () => {
  it('names every source once with a time frame', () => {
    const ids = QUELLEN.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const q of QUELLEN) {
      expect(HORIZONS).toContain(q.horizon);
      expect(typeof q.build).toBe('function');
    }
  });
  it('gives well-formed items from every source', () => {
    const items = itemsOf(full);
    const sources = new Set(items.map((i) => i.source));
    for (const q of QUELLEN) expect(sources.has(q.id), `source ${q.id} gave no item`).toBe(true);
    const ids = items.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const i of items) {
      expect(HORIZONS).toContain(i.horizon);
      expect(STATES).toContain(i.state);
      expect(i.fill).toBeGreaterThanOrEqual(0);
      expect(i.fill).toBeLessThanOrEqual(1);
      expect(i.href.startsWith('#/')).toBe(true);
    }
  });
  it('gives nothing, and never breaks, without data', () => {
    expect(itemsOf({ today, nowMin: 600 })).toEqual([]);
    expect(itemsOf({ today, nowMin: 600, week: { goalMins: 0 }, weg: [{ steps: null }] })).toEqual([]);
  });
});

describe('the items', () => {
  const items = itemsOf(full);
  const by = (id) => items.find((i) => i.id === id);
  // every day of the challenge before today reached by hand: the forecast reaches all days
  const everyDay = { ...outdoor, rec: { ...outdoor.rec, hand: Object.fromEntries(Array.from({ length: 13 }, (_, n) => [addDays('2026-11-22', n), [90]])) } };
  it('Draussen: on course only when the pace reaches all days, then a little behind when today no longer fits into the day', () => {
    const ok = itemsOf({ ...full, outdoor: everyDay }).find((i) => i.id === 'outdoor');
    expect(ok).toMatchObject({ horizon: 'today', state: 'ok', have: 0, of: 90 });
    const late = itemsOf({ ...full, outdoor: everyDay, nowMin: 23 * 60 + 30 }).find((i) => i.id === 'outdoor');
    expect(late.state).toBe('behind');
    expect(late.gas.kind).toBe('outdoor');
  });
  it('Draussen: 13 decided days without one reached say a little behind even early in the day, never more than that', () => {
    expect(by('outdoor')).toMatchObject({ horizon: 'today', state: 'behind', have: 0, of: 90 });
    expect(by('outdoor').forecast).toMatchObject({ kind: 'days', projected: 0, reach: 'far' });
  });
  it('the week hours go by the plan that is left', () => {
    expect(by('weekhours')).toMatchObject({ state: 'behind', have: 382, of: 900 });
    expect(by('weekhours').gas.vars.gap).toBe(173);
  });
  it('the units line of the plan carries the shared «x of y planned sessions» of the week (Noah «a» 14.12.2026), not its own count', () => {
    const share = { done: 5, of: 11, extra: 4 };
    const item = itemsOf({ ...full, plan: { ...full.plan, week: { ...full.plan.week, share } } }).find((i) => i.id === 'plan');
    expect(item.line.vars.share).toEqual(share);
  });
  it('the plan of the week is a little behind below 85 % of what it held until today', () => {
    expect(by('plan').state).toBe('behind'); // 300 of 500
    expect(itemsOf({ ...full, plan: { ...full.plan, week: { ...full.plan.week, doneMins: 460 } } }).find((i) => i.id === 'plan').state).toBe('ok');
  });
  it('a reached weekly goal is done, an open one has its own pace', () => {
    expect(by('weekgoal:km').state).toBe('done');
    expect(by('weekgoal:a').state).toBe('behind'); // 0 of 2 with 5 days gone
  });
  it('a year goal over its goal is done and offers a new one; the zone minutes with gaps have no verdict', () => {
    expect(by('year:km')).toMatchObject({ state: 'done', extra: { raise: true } });
    expect(by('year:hm').state).toBe('behind'); // 20 000 of 50 000, 93 % of the year gone
    expect(by('year:azm').state).toBe('behind'); // 3000 of 7800 with 335 days stored
    const gaps = itemsOf({ ...full, year: { ...full.year, azm: { sum: 800, days: 40 } } }).find((i) => i.id === 'year:azm');
    expect(gaps.state).toBe('plain');
    expect(gaps.count).toBe(false);
  });
  it('a year goal with nothing counted yet has no verdict (a new device is not «behind»)', () => {
    const none = itemsOf({ ...full, year: { ...full.year, sums: { km: 0, hm: 0 } } }).find((i) => i.id === 'year:km');
    expect(none).toMatchObject({ state: 'plain', count: false });
  });
  it('every activity counts, the quiet ones fold', () => {
    const acts = items.filter((i) => i.source === 'activities');
    expect(acts.length).toBe(2); // Yoga has a goal of the week of its own and speaks there (one sport, one verdict)
    expect(acts.every((i) => i.count && i.fold)).toBe(true);
    expect(by('act:bike')).toMatchObject({ state: 'ok', need: false });
    expect(by('act:med')).toMatchObject({ state: 'ok', need: true }); // daily, open today
  });
  it('one sport, one verdict: a sport with a goal of the week is listed once, as that goal (Gesamtklicktest B5, 07.12.2026)', () => {
    expect(by('act:yoga')).toBeUndefined();
    expect(by('weekgoal:a')).toMatchObject({ state: 'behind' });
    // without the goal of the week the sport speaks for itself again
    const without = itemsOf({ ...full, weekGoals: full.weekGoals.slice(0, 1) });
    expect(without.find((i) => i.id === 'act:yoga')).toMatchObject({ state: 'behind', need: true });
    // a goal of the week whose sport is gone does not hide anything
    const gone = itemsOf({ ...full, weekGoals: [{ ...full.weekGoals[1], missing: true }] });
    expect(gone.find((i) => i.id === 'act:yoga')).toBeDefined();
    // a Monday: the sport said «a little behind» (nothing in 7 days) while its goal of the week said «on course» (no day gone): only the week goal is shown
    const monday = itemsOf({ ...full, today: '2026-12-07', weekGoals: [{ goal: { id: 'a', kind: 'act', actId: 'yoga', of: 2 }, have: 0, of: 2, met: false, left: 7, missing: false }] });
    expect(monday.filter((i) => i.id === 'act:yoga' || i.id === 'weekgoal:a').map((i) => `${i.id}=${i.state}`)).toEqual(['weekgoal:a=ok']);
  });
  it('the way to a goal is behind with a late step, a race without steps has no verdict', () => {
    expect(by('weg:g1')).toMatchObject({ state: 'behind', horizon: 'until', have: 0, of: 2 });
    expect(by('race:r1')).toMatchObject({ state: 'ok', have: 2, of: 5 });
    const plain = itemsOf({ ...full, race: { key: 'r2', kind: 'list', name: 'Ohne', date: '2027-07-01', prep: null } }).find((i) => i.id === 'race:r2');
    expect(plain).toMatchObject({ state: 'plain', count: false });
  });
  it('milestones and municipalities are never counted and never behind', () => {
    for (const id of ['ms:m1', 'gemeinden']) expect(by(id)).toMatchObject({ count: false, state: 'plain', need: false });
  });
});

describe('the whole picture', () => {
  const items = itemsOf(full);
  it('adds up: every goal of the headline stands once on the page, in the list or in the closed line', () => {
    const h = headline(items);
    const secs = sections(items);
    const listed = secs.flatMap((s) => [...s.shown, ...s.calm]);
    expect(new Set(listed.map((i) => i.id)).size).toBe(listed.length);
    expect(listed.filter((i) => i.count).length).toBe(h.m);
    expect(segments(items).length).toBe(h.m);
    // the closed line counts only what is behind it
    for (const s of secs) expect(calmCounts(s).ok).toBe(s.calm.length);
  });
  it('has a headline over the goals with a time frame only', () => {
    const h = headline(items);
    expect(h.m).toBe(items.filter((i) => i.count).length);
    expect(h.n + h.behind).toBe(h.m);
    expect(h.behind).toBeGreaterThan(0);
  });
  it('offers at most three ways to step on the gas, none at rest', () => {
    expect(gasOffers(items).offers.length).toBe(3);
    expect(gasOffers(items, { level: 'rest' }).offers).toEqual([]);
  });
  it('orders the page by time frame', () => {
    const order = sections(items).map((s) => s.horizon);
    expect(order).toEqual(HORIZONS.filter((h) => order.includes(h)));
    expect(order[0]).toBe('today');
  });
});
