// Bereich: Training, Woche und Challenge
// Kilometer-Stein, Höhenmeter-Jahr und Stunden-Stein (Noah «18» «20» «22» 09.12.2026): three data milestones over all history, and the day
// «at your pace» for the next star (flow/msprognose.js). Fictional data only; days are calendar days (addDays on a date string).
import { describe, it, expect } from 'vitest';
import { seedActs, addDays } from '../src/lib/flow.js';
import { msContext, dataMilestones, crossMilestones, allMilestones, evaluate, KM_STEPS, CLIMB_STEPS, HOUR_STEPS, EVEREST_M } from '../src/lib/flowms.js';
import { msExtra, rideHmByDay } from '../src/lib/flow/msdata.js';
import { paceForecast, PACE_MIN_DAYS } from '../src/lib/flow/msprognose.js';
import DE from '../src/lib/i18n/de/sterne-g.js';

const T = '2026-12-09';
const Y = T.slice(0, 4);
const acts = seedActs();
const ctxOf = (extra, today = T) => msContext({ acts, log: [], today, extra });
/** a day map: `n` days back from T, every `every` days `v` */
const mapOf = (n, every, v, to = T) => new Map(Array.from({ length: Math.floor(n / every) }, (_, i) => [addDays(to, -i * every), v]));
const dm = (ctx, id) => dataMilestones(ctx).find((m) => m.id === id);
const cm = (ctx, id) => crossMilestones(ctx).find((m) => m.id === id);

describe('Kilometer-Stein: all km by bike, a star every 5 000 km', () => {
  it('adds up every ride since the first one and keeps the day of every star', () => {
    // 600 rides of 50 km, one every 2 days: 30 000 km in total (the 5th star); the 10 000 star on the 200th ride
    const rideKm = new Map(Array.from({ length: 600 }, (_, i) => [addDays(T, -2 * (599 - i)), 50]));
    const ctx = ctxOf({ rideKm });
    const r = evaluate(dm(ctx, 'd.kmTotal'), ctx);
    expect(r.value).toBe(30000);
    expect(r.steps).toEqual(KM_STEPS);
    expect(r.reached.map((x) => x.star)).toEqual([1, 2, 3, 4, 5]);
    expect(r.reached[0].day).toBe(addDays(T, -2 * (599 - 199))); // the 200th ride
    expect(r.next).toBe(6);
    expect(r.target).toBe(35000);
  });
  it('is not limited to this year (the year milestone is)', () => {
    const ctx = ctxOf({ rideKm: new Map([[addDays(T, -400), 1000], [T, 20]]) });
    expect(evaluate(dm(ctx, 'd.kmTotal'), ctx).value).toBe(1020);
    expect(evaluate(dm(ctx, `d.bikeKm.${Y}`), ctx).value).toBe(20);
  });
  it('gives the day at the pace of the last 12 months for the next star', () => {
    // 365 days of 20 km a day = 7 300 km a year; 9 000 km before: the value is 16 300, the next star 20 000, 3 700 km to go = 185 days
    const rideKm = mapOf(365, 1, 20);
    rideKm.set(addDays(T, -500), 9000);
    const ctx = ctxOf({ rideKm });
    const r = evaluate(dm(ctx, 'd.kmTotal'), ctx);
    expect(r.value).toBe(16300);
    expect(r.forecast).toEqual({ day: addDays(T, 185), perWeek: 140 });
  });
  it('shows no day when the last 12 months are empty or too young', () => {
    const old = ctxOf({ rideKm: new Map([[addDays(T, -800), 9000]]) });
    expect(evaluate(dm(old, 'd.kmTotal'), old).forecast).toBeNull();
    const young = ctxOf({ rideKm: mapOf(PACE_MIN_DAYS - 10, 1, 30) });
    expect(evaluate(dm(young, 'd.kmTotal'), young).forecast).toBeNull();
  });
});

describe('Höhenmeter-Jahr: the metres climbed this year, the Everest as stages', () => {
  it('sums the climb of the bike rides, once per ride, ignored bikes left out', () => {
    const acts2 = [
      { id: 'a1', day: '2026-03-01', kind: 'bike', hm: 1200, gearId: 'g1' },
      { id: 'a2', day: '2026-03-01', kind: 'bike', hm: 300, gearId: 'g1' },
      { id: 'a3', day: '2026-03-02', kind: 'bike', hm: 900, gearId: 'g9' },
      { id: 'a4', day: '2026-03-02', kind: 'hike', hm: 700 },
      { id: 'a5', day: '2026-03-03', kind: 'bike', hm: 0 },
    ];
    expect([...rideHmByDay(acts2, ['g9']).entries()]).toEqual([['2026-03-01', 1500]]);
    expect(msExtra({ acts: acts2, ignore: ['g9'] }).rideHm.get('2026-03-01')).toBe(1500);
  });
  it('has the Everest as star 1 and 12 Everests as star 7', () => {
    expect(EVEREST_M).toBe(8849);
    expect(CLIMB_STEPS[0]).toBe(8849);
    expect(CLIMB_STEPS).toHaveLength(7);
    expect(CLIMB_STEPS.at(-1)).toBe(12 * 8849);
  });
  it('counts from 1 January and reaches the first Everest on the right day', () => {
    const rideHm = new Map([[`${Y}-01-01`, 3000], [`${Y}-02-10`, 3000], [`${Y}-03-05`, 3000], [`${Y}-12-01`, 2000], [`${Number(Y) - 1}-12-31`, 9000]]);
    const ctx = ctxOf({ rideHm });
    const r = evaluate(dm(ctx, `d.climb.${Y}`), ctx);
    expect(r.value).toBe(11000);
    expect(r.reached).toEqual([{ star: 1, day: `${Y}-03-05`, id: `d.climb.${Y}:1` }]);
    expect(r.m.key).toBe('d.climb'); // the same thresholds every year (flow.msTune)
  });
  it('is missing without climb data', () => {
    expect(dm(ctxOf({ rideKm: new Map([[T, 1]]) }), `d.climb.${Y}`)).toBeUndefined();
  });
});

describe('Stunden-Stein: all hours of movement, a star every 500 hours', () => {
  it('counts the minutes of every unit as hours and keeps the day of every star', () => {
    // 1 200 units of 60 minutes, one every day: 1 200 hours, stars 500 and 1 000
    const unitMin = new Map(Array.from({ length: 1200 }, (_, i) => [addDays(T, -i), 60]));
    const ctx = ctxOf({ unitMin });
    const r = evaluate(cm(ctx, 'x.hoursTotal'), ctx);
    expect(r.value).toBe(1200);
    expect(r.steps).toEqual(HOUR_STEPS);
    expect(r.reached.map((x) => x.star)).toEqual([1, 2]);
    expect(r.reached[0].day).toBe(addDays(T, -(1199 - 499)));
    // 1 500 is 300 hours away at 365 hours a year: 300 / (365/365) = 300 days
    expect(r.forecast).toEqual({ day: addDays(T, 300), perWeek: 7 });
  });
  it('stays away without the units of Auswerten, so the other callers see the old nine', () => {
    expect(crossMilestones(ctxOf(null))).toHaveLength(9);
    expect(crossMilestones(ctxOf({ rideKm: new Map([[T, 1]]) }))).toHaveLength(9);
    expect(crossMilestones(ctxOf({ unitMin: new Map([[T, 60]]) }))).toHaveLength(10);
  });
});

describe('the day at your pace', () => {
  it('is the day the next star is reached if the last 12 months go on', () => {
    expect(paceForecast(mapOf(365, 1, 10), T, 100)).toEqual({ day: addDays(T, 10), perWeek: 70 });
    expect(paceForecast(mapOf(365, 1, 600), T, 60, 1 / 60)).toEqual({ day: addDays(T, 6), perWeek: 70 });
  });
  it('uses the days since the first value when the history is younger than a year', () => {
    const m = mapOf(100, 1, 10); // 100 days of 10, the average is 10 a day, not 10 × 100 / 365
    expect(paceForecast(m, T, 100)).toEqual({ day: addDays(T, 10), perWeek: 70 });
  });
  it('guesses nothing from nothing, from days after today, from a star that is already there or from ten years away', () => {
    expect(paceForecast(null, T, 10)).toBeNull();
    expect(paceForecast(new Map(), T, 10)).toBeNull();
    expect(paceForecast(mapOf(365, 1, 10), T, 0)).toBeNull();
    expect(paceForecast(new Map([[addDays(T, 3), 500]]), T, 10)).toBeNull();
    expect(paceForecast(mapOf(365, 30, 1), T, 100000)).toBeNull();
  });
});

describe('where they show', () => {
  it('the km stone and the climb are data milestones (never on Heute), the hours stone is a milestone over all sports', () => {
    const ctx = ctxOf({ rideKm: new Map([[T, 5]]), rideHm: new Map([[T, 50]]), unitMin: new Map([[T, 60]]) });
    const list = allMilestones(ctx);
    expect(list.find((r) => r.id === 'd.kmTotal').m.group).toBe('data');
    expect(list.find((r) => r.id === `d.climb.${Y}`).m.group).toBe('data');
    expect(list.find((r) => r.id === 'x.hoursTotal').m.group).toBeUndefined();
  });
  it('every new name and description has a German text', () => {
    const ctx = ctxOf({ rideKm: new Map([[T, 5]]), rideHm: new Map([[T, 50]]), unitMin: new Map([[T, 60]]) });
    for (const m of [dm(ctx, 'd.kmTotal'), dm(ctx, `d.climb.${Y}`), cm(ctx, 'x.hoursTotal')]) {
      expect(DE[m.name], m.name).toBeTruthy();
      expect(DE[m.what], m.what).toBeTruthy();
      if (m.counts !== 'every ride' && !m.counts.startsWith('Strava')) expect(DE[m.counts], m.counts).toBeTruthy();
      expect(m.steps.length).toBeLessThanOrEqual(7);
    }
    expect(DE['At your pace of the last 12 months: about {day}']).toBeTruthy();
  });
});
