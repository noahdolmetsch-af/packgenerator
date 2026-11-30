// Bereich: Auswerten und Analyse
// Paket «Haken-Verlauf» (Noah 29.11.2026): Liste, «Woher kommt die Zahl?», Selbsttest, «Immer so zählen», Gerät beim Abhaken. Fictional data only.
import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { tick, saveSession, withDevice } from '../src/lib/flowdb.js';
import { sourceOf, timeOf, listOf, weeksOf, monthsOf, recordedOf, rangeOfSpan } from '../src/lib/flow/hakenliste.js';
import { itemsOfUnits, belegeOf, CAP } from '../src/lib/flow/belege.js';
import { selbsttest, dueNow } from '../src/lib/flow/selbsttest.js';
import { rulesOf, withRule, withoutRule, triage, autoZaehlen, AUTO_KEY, AUTO_FROM_KEY, STOPPED } from '../src/lib/flow/fitbitauto.js';
import { HANDLED_KEY } from '../src/lib/flow/fitbittraining.js';

const TODAY = '2026-11-19'; // Thursday
const act = (id, name, extra = {}) => ({ id, name, ring: 'move', icon: 'heart', order: 0, goals: [], ...extra });
const ACTS = [act('gym', 'Gym', { order: 0 }), act('act-own', 'Gym', { order: 1 }), act('yoga', 'Yoga', { order: 2 })];
const e = (id, actId, day, at, extra = {}) => ({ id, actId, day, at: at ?? `${day}T12:00:00.000Z`, n: 1, ...extra });

describe('device written into a tick', () => {
  it('a tick by hand and a timer session carry the kind of device, Strava and the watch do not', async () => {
    const db = createDb('hv-dev');
    await db.flowActs.bulkPut([ACTS[0]]);
    const t1 = await tick(db, ACTS[0], { day: TODAY });
    expect(['phone', 'computer']).toContain(t1.dev);
    expect((await db.flowLog.get(t1.id)).dev).toBe(t1.dev);
    expect(withDevice({ id: 's', via: 'strava' }).dev).toBeUndefined();
    expect(withDevice({ id: 'f', via: 'fitbit' }).dev).toBeUndefined();
    expect(withDevice({ id: 'x', dev: 'phone' }).dev).toBe('phone'); // never overwritten
    await saveSession(db, { entry: e('fl-s-1', 'gym', TODAY, `${TODAY}T08:00:00.000Z`, { via: 'timer', min: 20 }), session: { id: 'fl-s-1', actId: 'gym', day: TODAY, marks: [] } });
    expect(['phone', 'computer']).toContain((await db.flowLog.get('fl-s-1')).dev);
  });
});

describe('the list', () => {
  it('names the source of every kind of tick', () => {
    expect(sourceOf({ via: 'strava' })).toBe('strava');
    expect(sourceOf({ via: 'fitbit' })).toBe('fitbit');
    expect(sourceOf({ via: 'timer' })).toBe('timer');
    expect(sourceOf({ src: 'tp', via: 'strava' })).toBe('tp');
    expect(sourceOf({})).toBe('hand');
    expect(sourceOf({ via: 'something new' })).toBe('hand');
  });
  it('shows the clock time in Europe/Zurich and none for a placeholder', () => {
    expect(timeOf(e('a', 'gym', '2026-11-19', '2026-11-19T07:05:00.000Z'))).toBe('08:05');
    expect(timeOf(e('b', 'gym', '2026-07-19', '2026-07-19T07:05:00.000Z'))).toBe('09:05');
    expect(timeOf(e('c', 'gym', '2026-11-19'))).toBe('');
    expect(timeOf({ id: 'd', day: '2026-11-19' })).toBe('');
  });
  it('lists the days newest first, in a day the newest tick first, with the device and what was logged', () => {
    const log = [
      e('1', 'gym', '2026-11-17', '2026-11-17T06:00:00.000Z', { min: 45, dev: 'phone' }),
      e('2', 'gym', '2026-11-19', '2026-11-19T06:00:00.000Z', { n: 3, dev: 'computer' }),
      e('3', 'yoga', '2026-11-19', '2026-11-19T17:00:00.000Z', { via: 'timer', sub: 'Gong', dev: 'phone' }),
      e('4', 'gone', '2026-11-18', null, { via: 'strava', min: 60 }),
      e('5', 'gym', '2026-10-01', null),
    ];
    const days = listOf({ log, acts: ACTS, ...rangeOfSpan(TODAY, 30) });
    expect(days.map((d) => d.day)).toEqual(['2026-11-19', '2026-11-18', '2026-11-17']);
    expect(days[0].items.map((i) => i.id)).toEqual(['3', '2']);
    expect(days[0].items[0]).toMatchObject({ source: 'timer', dev: 'phone', sub: 'Gong', time: '18:00' });
    expect(days[0].items[1]).toMatchObject({ source: 'hand', dev: 'computer', n: 3, act: expect.objectContaining({ id: 'gym' }) });
    expect(days[1].items[0]).toMatchObject({ source: 'strava', dev: '', act: null, min: 60 });
    expect(days[2].items[0]).toMatchObject({ min: 45, dev: 'phone' });
  });
  it('groups the days in weeks, Monday to Sunday, newest week first', () => {
    const days = listOf({ log: [e('1', 'gym', '2026-11-19'), e('2', 'gym', '2026-11-15'), e('3', 'gym', '2026-11-16'), e('4', 'gym', '2026-11-09')], acts: ACTS, from: '2026-11-01', to: TODAY });
    expect(weeksOf(days).map((w) => [w.monday, w.n])).toEqual([['2026-11-16', 2], ['2026-11-09', 2]]);
  });
});

describe('the list with «All» and the device of a Strava tick (Noah 30.11.2026 «1a 2a 3a»)', () => {
  it('names the device that recorded a Strava activity, where Strava knows it; a hand tick stays «not known»', () => {
    const recorded = recordedOf([{ id: 11, device: 'Garmin Edge 1040' }, { id: '12', device: 'Strava App' }, { id: 13, device: '' }, { id: 14 }, { id: 15, device: 'Zwift' }]);
    expect([...recorded]).toEqual([['11', 'Garmin Edge 1040'], ['15', 'Zwift']]);
    const log = [e('1', 'gym', '2026-11-18', '2026-11-18T06:00:00.000Z', { via: 'strava', stravaId: 11 }), e('2', 'gym', '2026-11-18', '2026-11-18T07:00:00.000Z', { via: 'strava', stravaId: 12 }), e('3', 'gym', '2026-11-18', '2026-11-18T08:00:00.000Z')];
    const items = listOf({ log, acts: ACTS, recorded, ...rangeOfSpan(TODAY, 10) })[0].items;
    expect(items.map((i) => [i.id, i.source, i.rec])).toEqual([['3', 'hand', ''], ['2', 'strava', ''], ['1', 'strava', 'Garmin Edge 1040']]);
    expect(listOf({ log, acts: ACTS, ...rangeOfSpan(TODAY, 10) })[0].items.every((i) => i.rec === '')).toBe(true); // without the activities nothing is invented
  });
  it('lists everything before the period too, and groups the old days by month, newest first', () => {
    const log = [e('1', 'gym', '2026-11-19'), e('2', 'gym', '2026-08-03'), e('3', 'gym', '2026-08-30'), e('4', 'gym', '2023-05-17'), e('5', 'gym', '2023-05-17')];
    const inPeriod = listOf({ log, acts: ACTS, ...rangeOfSpan(TODAY, 10) });
    expect(inPeriod.flatMap((d) => d.items)).toHaveLength(1);
    const older = listOf({ log, acts: ACTS, to: '2026-11-09' });
    expect(monthsOf(older).map((m) => [m.month, m.n, m.days.length])).toEqual([['2026-08', 2, 2], ['2023-05', 2, 1]]);
    expect(older.at(-1).day).toBe('2023-05-17'); // the earliest tick names «since …»
  });
});

describe('where a number comes from', () => {
  const log = [e('a', 'gym', '2026-11-19', '2026-11-19T07:00:00.000Z', { dev: 'phone' }), e('b', 'act-own', '2026-11-09', '2026-11-09T07:00:00.000Z', { dev: 'computer' }), e('c', 'yoga', '2026-11-18')];
  const units = [
    { id: 'a', day: '2026-11-19', at: '2026-11-19T07:00:00.000Z', actId: 'gym', min: 30, minQuelle: 'gemessen', quelle: 'hand' },
    { id: 's1', day: '2026-11-18', at: '2026-11-18T12:00:00.000Z', actId: null, name: 'Evening Run', min: 40, minQuelle: 'gemessen', quelle: 'strava' },
    { id: 'c', day: '2026-11-18', at: '2026-11-18T12:00:00.000Z', actId: 'yoga', min: 60, minQuelle: 'ca.', quelle: 'hand' },
  ];
  it('turns units into lines: the device from the tick, estimated minutes left out, a loose Strava session by its name', () => {
    const items = itemsOfUnits(units, { acts: ACTS, log });
    expect(items.map((i) => i.id)).toEqual(['a', 'c', 's1']); // the same moment: by id
    expect(items[0]).toMatchObject({ dev: 'phone', min: 30, time: '08:00', source: 'hand' });
    expect(items[2]).toMatchObject({ name: 'Evening Run', act: null, source: 'strava', min: 40 });
    expect(items[1].min).toBe(null);
  });
  it('the day and the week show the units they counted, the weeks before too', () => {
    const d = belegeOf('day', { units, log, acts: ACTS, today: TODAY, ctx: { when: 'today' } });
    expect(d.groups[0].items.map((i) => i.id)).toEqual(['a']);
    const y = belegeOf('day', { units, log, acts: ACTS, today: TODAY, ctx: { when: 'yesterday' } });
    expect(y.groups[0].items.map((i) => i.id)).toEqual(['c', 's1']);
    const w = belegeOf('week', { units, log, acts: ACTS, today: TODAY });
    expect(w.groups).toHaveLength(5);
    expect(w.groups[0]).toMatchObject({ key: 'week', from: '2026-11-16', n: 3 });
    expect(w.groups[1]).toMatchObject({ key: 'weekBefore', from: '2026-11-09', to: '2026-11-12' });
  });
  it('«Rests longest» shows the ticks of both activities of the same name', () => {
    const p = belegeOf('pause', { units, log, acts: ACTS, today: TODAY, ctx: { act: ACTS[1] } });
    expect(p.groups[0].items.map((i) => i.id)).toEqual(['a', 'b']);
    expect(p.groups[0].lastDay).toBe('2026-11-19');
  });
  it('the free days are named, a long group is cut and counted', () => {
    const f = belegeOf('free', { units, log, acts: ACTS, today: TODAY });
    expect(f.freeDays).toEqual(['2026-11-12', '2026-11-13', '2026-11-14', '2026-11-15', '2026-11-16', '2026-11-17']);
    const many = Array.from({ length: CAP + 5 }, (_, i) => ({ id: `m${i}`, day: '2026-11-18', at: `2026-11-18T${String(8 + (i % 10)).padStart(2, '0')}:00:00.000Z`, actId: 'gym', min: 10, minQuelle: 'gemessen', quelle: 'hand' }));
    const g = belegeOf('mix', { units: many, log: [], acts: ACTS, today: TODAY }).groups[0];
    expect(g.items).toHaveLength(CAP);
    expect(g).toMatchObject({ more: 5, n: CAP + 5 });
  });
});

describe('the self-test', () => {
  const dayN = (n) => {
    const d = new Date(`${TODAY}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  };
  const ticks = (actId, offs) => offs.map((n, i) => e(`${actId}-${i}`, actId, dayN(n)));
  it('finds nothing wrong in clean data and counts what it compared', () => {
    const r = selbsttest({ log: [...ticks('gym', [-1, -3, -6]), ...ticks('yoga', [-2])], acts: [ACTS[0], ACTS[2]], today: TODAY });
    expect(r).toMatchObject({ day: TODAY, issues: [] });
    expect(r.checks).toBeGreaterThanOrEqual(5);
  });
  it('names an activity that stands twice under one name', () => {
    const r = selbsttest({ log: ticks('gym', [-1]), acts: ACTS, today: TODAY });
    expect(r.issues).toContainEqual({ kind: 'doppelt', name: 'Gym', actIds: ['gym', 'act-own'] });
  });
  it('«Rests longest» agrees with the raw ticks when two Gym count as one (the old mistake of 29.11.)', () => {
    // the last tick (today) lies on the first Gym, the second Gym last ticked 10 days ago: both count, so nothing rests and nothing differs
    const log = [...ticks('act-own', [-10, -12, -14, -16, -18, -20]), ...ticks('gym', [0])];
    expect(selbsttest({ log, acts: ACTS, today: TODAY }).issues.some((i) => i.kind === 'pause')).toBe(false);
    // a real pause: no tick for 9 days on either Gym, usual distance 2 days
    const paused = [...ticks('act-own', [-9, -11, -13, -15, -17, -19]), ...ticks('gym', [-21])];
    expect(selbsttest({ log: paused, acts: ACTS, today: TODAY }).issues.some((i) => i.kind === 'pause')).toBe(false); // the line and the raw tick agree (9 days)
  });
  it('a tick without activity, one in the future, an activity kept on purpose; a watch workout waiting for weeks is only a note', () => {
    const log = [e('o1', 'weg', dayN(-3)), e('o2', 'kept', dayN(-3)), e('f1', 'gym', dayN(2))];
    const r = selbsttest({ log, acts: [ACTS[0]], goneIds: ['kept'], waiting: [{ day: dayN(-20) }, { day: dayN(-2) }], today: TODAY });
    expect(r.issues).toEqual([{ kind: 'verwaist', n: 1 }, { kind: 'zukunft', n: 1 }]);
    expect(r.notes).toEqual([{ kind: 'uhr', n: 1, oldest: dayN(-20) }]);
  });
  it('runs by itself when the last run is a week old or missing', () => {
    expect(dueNow(null, TODAY)).toBe(true);
    expect(dueNow({ day: '2026-11-13' }, TODAY)).toBe(false);
    expect(dueNow({ day: '2026-11-12' }, TODAY)).toBe(true);
  });
});

describe('always like this', () => {
  const rows = [{ key: 'sport', actId: 'gym' }, { key: 'aerobic', actId: 'gym' }, { key: 'sport', actId: 'gym' }];
  it('rules are made for the types of some workouts; stopping a type writes STOPPED, so it is asked about again', () => {
    expect(withRule({}, rows, 'gym')).toEqual({ sport: 'gym', aerobic: 'gym' });
    expect(withoutRule({ sport: 'gym', aerobic: 'gym', tennis: 'tennis' }, ['sport', 'aerobic'])).toEqual({ sport: STOPPED, aerobic: STOPPED, tennis: 'tennis' });
    expect(rulesOf({ a: 'x', b: 3, c: '', d: null })).toEqual({ a: 'x' });
    expect(rulesOf(['x'])).toEqual({});
  });
  it('sorts the suggestions: a rule counts, a stopped type and a doubt are asked about, a gone activity falls back to the own one', () => {
    const list = [
      { id: 'w1', key: 'sport', actId: 'gym', day: '2026-11-18', min: 50 },
      { id: 'w2', key: 'tennis', actId: 'tennis', day: '2026-11-18', min: 50 },
      { id: 'w3', key: 'aerobic', actId: 'gym', day: '2026-11-18', min: 50 },
      { id: 'w4', key: 'sport', actId: 'gym', day: '2026-11-18', min: 5 },
    ];
    const s = triage(list, { sport: 'act-own', aerobic: 'gone' }, ACTS);
    expect(s.auto.map((x) => `${x.id}:${x.actId}`)).toEqual(['w1:act-own', 'w3:gym']);
    expect(s.doubts.map((x) => x.id)).toEqual(['w2', 'w4']); // tennis has no activity here; 5 minutes is a doubt
    expect(triage(list, { sport: STOPPED }, ACTS).doubts.map((x) => x.id)).toEqual(['w1', 'w2', 'w4']);
    expect(triage(list, { sport: 'yoga' }, [act('yoga', 'Yoga', { paused: true }), ACTS[0]]).auto.map((x) => x.id)).toEqual(['w3']); // a rule to a paused activity is asked about
  });
  it('a clear workout counts by itself from the first day on, the older ones wait for one button, a doubt is always asked', async () => {
    const db = createDb('hv-auto');
    await db.flowActs.bulkPut([ACTS[0]]);
    await db.healthDays.bulkPut([
      { date: '2026-11-17', exercises: [{ type: 'OTHER', name: 'Sport', start: '18:00', end: '18:50', min: 50 }] }, // clear, from the last 7 days
      { date: '2026-11-05', exercises: [{ type: 'OTHER', name: 'Sport', start: '18:00', end: '18:50', min: 50 }] }, // clear, but older
      { date: '2026-11-18', exercises: [{ type: 'OTHER', name: 'Sport', start: '07:00', end: '07:06', min: 6 }] }, // doubt: short
    ]);
    expect(await autoZaehlen(db, TODAY)).toBe(1);
    const rows = await db.flowLog.toArray();
    expect(rows.map((r) => `${r.day} ${r.min}`)).toEqual(['2026-11-17 50']);
    expect(rows[0]).toMatchObject({ actId: 'gym', via: 'fitbit', auto: true, fbKey: 'sport' });
    expect((await db.settings.get(AUTO_FROM_KEY)).value).toBe('2026-11-12');
    expect((await db.settings.get(HANDLED_KEY)).value).toContain(rows[0].id);
    expect(await autoZaehlen(db, TODAY)).toBe(0); // never twice
    expect(await db.flowLog.count()).toBe(1);
    await db.settings.put({ key: AUTO_KEY, value: { sport: STOPPED } });
    await db.healthDays.put({ date: '2026-11-18', exercises: [{ type: 'OTHER', name: 'Sport', start: '19:00', end: '19:50', min: 50 }] });
    expect(await autoZaehlen(db, TODAY)).toBe(0); // a stopped type counts nothing by itself
  });
});
