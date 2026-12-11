// «Zählen?» for Fitbit workouts (Noah 21.11.2026, K4): fictional days only.
import { describe, it, expect } from 'vitest';
import { suggestions, actFor, entryOf, idOf, zurichAt, withHandled, withoutHandled, grouped, watchMinutesFor } from '../src/lib/flow/fitbittraining.js';

const TODAY = '2026-10-09';
const act = (id, name, extra = {}) => ({ id, name, ring: 'move', icon: 'heart', order: 0, goals: [], ...extra });
const ACTS = [act('tennis', 'Tennis'), act('hockey', 'Eishockey'), act('run', 'Laufen'), act('walk', 'Gehen'), act('gym', 'Gym')];
const ex = (name, start, min, extra = {}) => ({ type: 'OTHER', name, start, end: '19:00', min, ...extra });
const day = (date, ...exercises) => ({ date, exercises });
const run = (over = {}) => suggestions({ health: [], acts: ACTS, log: [], activities: [], handled: [], today: TODAY, ...over });

describe('zurichAt', () => {
  it('summer and winter time in Europe/Zurich', () => {
    expect(zurichAt('2026-07-01', '18:30')).toBe('2026-07-01T16:30:00.000Z');
    expect(zurichAt('2026-12-01', '18:30')).toBe('2026-12-01T17:30:00.000Z');
  });
});

describe('suggestions', () => {
  it('a known workout without a tick is a suggestion with its minutes', () => {
    const r = run({ health: [day('2026-10-05', ex('Tennis', '18:00', 60, { hr: 128 }))] });
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ day: '2026-10-05', start: '18:00', min: 60, actId: 'tennis', key: 'tennis', hr: 128 });
    expect(r[0].id).toBe(idOf('2026-10-05', { start: '18:00' }));
  });
  it('«Walk» stays out; an unknown type and a short workout too', () => {
    expect(run({ health: [day('2026-10-05', ex('Walk', '12:00', 40), ex('Curling', '12:00', 40), ex('Tennis', '09:00', 3))] })).toEqual([]);
  });
  it('the type words help when the name is empty', () => {
    expect(run({ health: [day('2026-10-05', ex('', '19:00', 90, { type: 'ICE_HOCKEY' }))] })[0]?.actId).toBe('hockey');
  });
  it('no activity of that kind, or paused: no suggestion', () => {
    expect(run({ health: [day('2026-10-05', ex('Yoga', '07:00', 30))] })).toEqual([]);
    expect(run({ acts: [act('tennis', 'Tennis', { paused: true })], health: [day('2026-10-05', ex('Tennis', '18:00', 60))] })).toEqual([]);
  });
  it('the same activity already ticked that day: no suggestion', () => {
    const log = [{ id: 'x', actId: 'tennis', day: '2026-10-05', at: '2026-10-05T16:00:00.000Z', n: 1 }];
    expect(run({ log, health: [day('2026-10-05', ex('Tennis', '18:00', 60))] })).toEqual([]);
    expect(run({ log, health: [day('2026-10-06', ex('Tennis', '18:00', 60))] })).toHaveLength(1);
  });
  it('a Strava activity of that time is the same session; one far away is not', () => {
    const strava = (time, extra = {}) => ({ id: 's1', day: '2026-10-05', time, movingS: 3300, elapsedS: 3600, ...extra });
    const health = [day('2026-10-05', ex('Tennis', '18:00', 60))];
    expect(run({ health, activities: [strava('18:10')] })).toEqual([]);
    expect(run({ health, activities: [strava('19:20')] })).toEqual([]); // starts 20 min after the workout ends: near
    expect(run({ health, activities: [strava('07:00')] })).toHaveLength(1);
    expect(run({ health, activities: [strava('')] })).toEqual([]); // no time: the same
  });
  it('a Fitbit tick of the file import within 2 minutes: no suggestion', () => {
    const log = [{ id: 'fl-fb-e-1', actId: 'run', day: '2026-10-05', at: zurichAt('2026-10-05', '18:01'), n: 1, via: 'fitbit' }];
    expect(run({ log, health: [day('2026-10-05', ex('Tennis', '18:00', 60))] })).toEqual([]);
  });
  it('done ids, old days and future days are left out', () => {
    const health = [day('2026-10-05', ex('Tennis', '18:00', 60)), day('2026-01-01', ex('Tennis', '18:00', 60)), day('2026-10-10', ex('Tennis', '18:00', 60))];
    expect(run({ health }).map((s) => s.day)).toEqual(['2026-10-05']);
    expect(run({ health, handled: [idOf('2026-10-05', { start: '18:00' })] })).toEqual([]);
  });
  it('newest first, grouped by activity', () => {
    const r = run({ health: [day('2026-10-02', ex('Tennis', '18:00', 60)), day('2026-10-05', ex('Tennis', '18:00', 90), ex('Hockey', '20:00', 120))] });
    expect(r.map((s) => `${s.day} ${s.actId}`)).toEqual(['2026-10-05 hockey', '2026-10-05 tennis', '2026-10-02 tennis']);
    const g = grouped(r);
    expect(g[0]).toMatchObject({ actId: 'tennis', min: 150 });
    expect(g[0].rows).toHaveLength(2);
  });
});

describe('the tick', () => {
  it('has the minutes and the source «fitbit», the id of the workout', () => {
    const [s] = run({ health: [day('2026-10-05', ex('Tennis', '18:00', 60))] });
    const e = entryOf(s, ACTS[0]);
    expect(e).toMatchObject({ id: s.id, actId: 'tennis', day: '2026-10-05', min: 60, via: 'fitbit', n: 1 });
    expect(e.at).toBe('2026-10-05T16:00:00.000Z');
  });
  it('handled ids: add and take away', () => {
    expect(withHandled(['a'], ['b', 'a'])).toEqual(['a', 'b']);
    expect(withoutHandled(['a', 'b'], ['a'])).toEqual(['b']);
  });
});

describe('watchMinutesFor: the length of the watch as a tip for a tick without minutes (Noah 22.11.2026 «3», G)', () => {
  const rows = [{ id: 'k1', day: '2026-10-05', actId: 'tennis' }, { id: 'k2', day: '2026-10-06', actId: 'tennis' }, { id: 'k3', day: '2026-10-07', actId: 'gym' }];
  const health = [
    day('2026-10-05', ex('Tennis', '18:00', 68)),
    day('2026-10-06', ex('Tennis', '10:00', 40), ex('Tennis', '18:00', 50)), // two: ambiguous
    day('2026-10-07', ex('Tennis', '18:00', 60)), // another sport
  ];
  it('exactly one workout of the same sport that day gives its minutes', () => {
    const m = watchMinutesFor({ rows, health, acts: ACTS });
    expect(m.get('k1')).toEqual({ min: 68, name: 'Tennis' });
  });
  it('two workouts that day, or another sport, give no tip', () => {
    const m = watchMinutesFor({ rows, health, acts: ACTS });
    expect(m.has('k2')).toBe(false);
    expect(m.has('k3')).toBe(false);
  });
  it('a workout shorter than the noise limit, or no health day, gives no tip', () => {
    expect(watchMinutesFor({ rows: [rows[0]], health: [day('2026-10-05', ex('Tennis', '18:00', 3))], acts: ACTS }).size).toBe(0);
    expect(watchMinutesFor({ rows, health: [], acts: ACTS }).size).toBe(0);
  });
});

describe('«Sport» and «Aerobic Workout» of the watch count as Gym (Noah 27.11.2026 «1a»)', () => {
  it('both are suggested for the gym, with their minutes', () => {
    const r = run({ health: [day('2026-10-05', ex('Sport', '10:00', 60, { type: 'SPORT' })), day('2026-10-06', ex('Aerobic Workout', '12:00', 61))] });
    expect(r.map((s) => `${s.day} ${s.actId} ${s.min} ${s.key}`)).toEqual(['2026-10-06 gym 61 aerobic', '2026-10-05 gym 60 sport']);
  });
  it('without a gym there is no suggestion, and a gym ticked that day is not asked twice', () => {
    expect(run({ acts: [act('tennis', 'Tennis')], health: [day('2026-10-05', ex('Sport', '10:00', 60))] })).toEqual([]);
    const log = [{ id: 'x', actId: 'gym', day: '2026-10-05', at: '2026-10-05T08:00:00.000Z', n: 1 }];
    expect(run({ log, health: [day('2026-10-05', ex('Sport', '10:00', 60))] })).toEqual([]);
  });
  it('a short or walking workout stays out as before', () => {
    expect(run({ health: [day('2026-10-05', ex('Sport', '10:00', 3))] })).toEqual([]);
  });
});

describe('actFor: the same sport twice, the used one wins', () => {
  const live = [act('act-own', 'Gym', { order: 0 }), act('gym', 'Gym', { order: 9 })].map((a) => ({ ...a }));
  const tick = (actId) => ({ id: `t-${actId}-${Math.random()}`, actId, day: '2026-10-05', at: '2026-10-05T08:00:00.000Z', n: 1 });
  it('without ticks the default stays', () => {
    expect(actFor('weights', live, [])).toBe('gym');
  });
  it('the twin with the most ticks wins', () => {
    expect(actFor('sport', live, [tick('act-own'), tick('act-own'), tick('gym')])).toBe('act-own');
    expect(actFor('weights', live, [tick('gym'), tick('gym'), tick('act-own')])).toBe('gym');
  });
  it('a paused twin gives way to an active one, a single sport is unchanged', () => {
    expect(actFor('weights', [act('gym', 'Gym', { paused: true }), act('act-own', 'Gym')], [tick('gym')])).toBe('act-own');
    expect(actFor('run', [act('run', 'Laufen')], [])).toBe('run');
    expect(actFor('x:curling', live, [])).toBe(null);
  });
  it('the tip for a tick without minutes finds the own gym as well', () => {
    const rows = [{ id: 'k9', day: '2026-10-05', actId: 'act-own' }];
    const m = watchMinutesFor({ rows, health: [day('2026-10-05', ex('Sport', '10:00', 55))], acts: live, log: [tick('act-own')] });
    expect(m.get('k9')).toEqual({ min: 55, name: 'Sport' });
  });
});

describe('«Muster lernen» for a workout the watch cannot name (Noah 07.12.2026, 4.2)', () => {
  const past = (d, actId, over = {}) => ({ id: `fl-fbl-${d}-1800`, actId, day: d, at: zurichAt(d, '18:00'), n: 1, min: 55, via: 'fitbit', fbType: 'Sport', ...over });
  // 2026-10-05 is a Monday; the Mondays before: 28.09., 21.09., 14.09.
  const MONDAYS = ['2026-09-14', '2026-09-21', '2026-09-28'];
  const health = [day('2026-10-05', ex('Sport', '18:10', 50))];
  it('without a pattern the generic workout is suggested for Gym', () => {
    expect(run({ health })[0]).toMatchObject({ actId: 'gym' });
    expect(run({ health })[0].muster).toBeUndefined();
  });
  it('counted for tennis on the same weekday and hour at least twice, it is suggested for tennis with «n of m»', () => {
    const log = MONDAYS.map((d) => past(d, 'tennis'));
    const r = run({ health, log });
    expect(r[0]).toMatchObject({ actId: 'tennis', muster: { n: 3, of: 3 } });
  });
  it('one earlier match is not a pattern; mixed choices without a clear winner give none; another weekday or hour does not match', () => {
    expect(run({ health, log: [past(MONDAYS[0], 'tennis')] })[0].actId).toBe('gym');
    expect(run({ health, log: [past(MONDAYS[0], 'tennis'), past(MONDAYS[1], 'gym'), past(MONDAYS[2], 'run')] })[0].actId).toBe('gym');
    expect(run({ health, log: [past('2026-09-15', 'tennis'), past('2026-09-22', 'tennis')] })[0].actId).toBe('gym'); // Tuesdays
    expect(run({ health, log: MONDAYS.map((d) => past(d, 'tennis', { at: zurichAt(d, '09:00') })) })[0].actId).toBe('gym');
    expect(run({ health, log: MONDAYS.map((d) => past(d, 'tennis', { min: 120 })) })[0].actId).toBe('gym');
  });
  it('only workouts of the watch with a generic type teach; a paused or missing sport is never suggested; a known type is never changed', () => {
    const log = MONDAYS.map((d) => past(d, 'tennis'));
    expect(run({ health, log: log.map((e) => ({ ...e, via: 'manual' })) })[0].actId).toBe('gym');
    expect(run({ health, log: log.map((e) => ({ ...e, fbType: 'Tennis' })) })[0].actId).toBe('gym');
    expect(run({ health, log, acts: ACTS.map((a) => (a.id === 'tennis' ? { ...a, paused: true } : a)) })[0].actId).toBe('gym');
    expect(run({ health, log, acts: ACTS.filter((a) => a.id !== 'tennis') })[0].actId).toBe('gym');
    expect(run({ health: [day('2026-10-05', ex('Tennis', '18:10', 50))], log: MONDAYS.map((d) => past(d, 'hockey')) })[0].actId).toBe('tennis');
  });
});
