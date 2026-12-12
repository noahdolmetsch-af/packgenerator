// Bereich: Training, Woche und Challenge
// «Uhr länger als dein Haken», «Nicht gezählt», «Erholung» (Noah «1a», «D2», «D5» 10.12.2026, Datenprüfung mit seinem Backup).
// Invented data only (test_data_gtp_); calendar days, never «now + n × 24 h».
import { describe, it, expect } from 'vitest';
import { watchUnits, watchSkipped, clearlyLonger, doubtful } from '../src/lib/flow/uhreinheiten.js';
import { einheiten, summe } from '../src/lib/flow/einheiten.js';
import { training } from '../src/lib/flow/sportjahr.js';
import { weekCalc } from '../src/lib/weekcalc.js';
import { withStrava } from '../src/lib/analyse/alle.js';

const P = 'test_data_gtp_';
const MON = '2026-11-16';
const TUE = '2026-11-17';
const acts = [
  { id: 'spin', name: 'Indoor cycling', ring: 'move', goals: [{ days: 7, n: 3 }] },
  { id: 'sauna', name: 'Sauna', ring: 'rest', goals: [{ days: 7, n: 1 }] },
];
const spin = (start, end, min) => ({ type: 'SPINNING', name: 'Spinning', start, end, min });
const tick = (id, day, f = {}) => ({ id: `${P}${id}`, day, actId: 'spin', n: 1, ...f });

describe('the watch measured clearly longer than the tick', () => {
  it('the rule: more than 15 min and more than a quarter; far longer is a doubt', () => {
    expect(clearlyLonger(129, 30)).toBe(true);
    expect(clearlyLonger(44, 30)).toBe(false); // only 14 min more
    expect(clearlyLonger(140, 120)).toBe(false); // 20 min more, but less than a quarter
    expect(doubtful(252, 60)).toBe(true);
    expect(doubtful(129, 30)).toBe(false);
  });
  it('one workout, one hand tick: the watch gives its minutes, still one session', () => {
    const rows = [{ date: MON, exercises: [spin('18:00', '20:09', 129)] }];
    const log = [tick('a', MON, { min: 30 })];
    const units = training(einheiten({ acts, log, watch: watchUnits({ rows, acts, log }) }));
    expect(units).toHaveLength(1);
    expect(units[0]).toMatchObject({ min: 129, minQuelle: 'gemessen', quelle: 'hand', uhr: true, uhrStatt: { min: 30, minQuelle: 'gemessen' } });
  });
  it('not clearly longer, two workouts that day, or a tick with Strava: the tick counts as it is', () => {
    const short = [{ date: MON, exercises: [spin('18:00', '18:40', 40)] }];
    const log = [tick('b', MON, { min: 30 })];
    expect(summe(training(einheiten({ acts, log, watch: watchUnits({ rows: short, acts, log }) })))).toMatchObject({ gemessen: 30, n: 1 });
    const two = [{ date: MON, exercises: [spin('07:00', '08:30', 90), spin('18:00', '19:30', 90)] }];
    expect(summe(training(einheiten({ acts, log, watch: watchUnits({ rows: two, acts, log }) })))).toMatchObject({ gemessen: 30, n: 1 });
    const far = [{ date: MON, exercises: [spin('18:00', '22:12', 252)] }];
    const log60 = [tick('c', MON, { min: 60 })];
    expect(summe(training(einheiten({ acts, log: log60, watch: watchUnits({ rows: far, acts, log: log60 }) })))).toMatchObject({ gemessen: 60, n: 1 });
  });
});

describe('weekCalc tells what is not counted and the recovery', () => {
  const rows = [
    { date: MON, exercises: [spin('07:00', '08:30', 90), spin('18:00', '19:30', 90), { type: 'WALKING', name: 'Gehen', start: '12:00', end: '12:40', min: 40 }] },
    { date: TUE, exercises: [spin('18:00', '20:00', 120)] },
  ];
  const log = [tick('d', MON, { min: 30 }), tick('e', TUE, { min: 45 }), { id: `${P}f`, day: TUE, actId: 'sauna', n: 1, min: 40 }, { id: `${P}g`, day: TUE, actId: `${P}gone`, n: 1 }];
  const c = weekCalc({ acts: [], log, flowActs: acts, health: rows }, MON);
  it('the longer watch counts on Tuesday, the two workouts on Monday are not clear', () => {
    expect(c.uhr).toEqual({ n: 1, min: 75 });
    expect(c.secs).toBe((30 + 120) * 60);
    expect(c.watch).toEqual({ n: 0, min: 0 }); // the workouts that go with a tick are the tick, not workouts of their own
  });
  it('«Not counted» names the walk, the unclear workouts and the tick of a deleted sport', () => {
    const why = c.dropped.map((d) => `${d.day}:${d.why}:${d.min}`);
    expect(why).toEqual(expect.arrayContaining([`${MON}:walk:40`, `${MON}:unclear:90`, `${TUE}:nosport:0`]));
    expect(c.dropped.filter((d) => d.why === 'unclear')).toHaveLength(2);
    expect(c.dropped.find((d) => d.why === 'unclear').tick).toBe(30);
  });
  it('recovery is told, never in the hours', () => {
    expect(c.rest).toEqual({ min: 40, n: 1, names: ['Sauna'] });
  });
  it('watchSkipped: a walk that Strava has counts there and is not listed', () => {
    const strava = [{ id: `${P}s`, day: MON, time: '12:02', type: 'Walk', kind: 'walk', movingS: 2400, elapsedS: 2400 }];
    expect(watchSkipped(rows, strava).filter((x) => x.why === 'walk')).toEqual([]);
    expect(watchSkipped(rows, []).filter((x) => x.why === 'walk')).toHaveLength(1);
  });
});

describe('Alle Auswertungen never count a workout of a ticked sport twice', () => {
  it('withStrava leaves out the workouts the tick already is', () => {
    const rows = [{ date: MON, exercises: [spin('18:00', '20:09', 129)] }];
    const log = [tick('w1', MON, { min: 30 })];
    const watch = watchUnits({ rows, acts, log });
    expect(watch).toHaveLength(1);
    const out = withStrava({ acts, log, activities: [], watch });
    expect(out.log).toHaveLength(1);
  });
});
