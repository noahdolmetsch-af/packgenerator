// Bereich: Training, Woche und Challenge
// «Kürzen» für Strava-Aktivitäten (Noah 01.01.2027 «2a», «4a»): the part of an activity that really was the activity. Fictional data only.
import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { actRecord } from '../src/lib/training.js';
import { cutAct, wholeOf, recutRow, isCut, cutOfRow, wholeMin, recordedMin, setActCut } from '../src/lib/strava/kuerzen.js';
import { keepActivities, loadDetail } from '../src/lib/strava/client.svelte.js';

/** A run of 97 minutes whose timer kept running: 58 minutes hard, then easy walking. */
const curve = () => {
  const out = [];
  for (let m = 0; m <= 96; m += 1) out.push([m, m < 3 ? 100 + m * 20 : m < 58 ? 158 + ((m * 7) % 9) : 95 + ((m * 5) % 8)]);
  return out;
};
const base = (over = {}) => ({
  id: 'run-1', day: '2027-01-01', time: '12:45', start: '2027-01-01T11:45:00Z', name: 'Morgenlauf', type: 'Run', kind: 'run',
  km: 11.5, hm: 100, movingS: 5820, elapsedS: 5820, hrAvg: 135, hrMax: 172, kj: 0, kcal: 830, spdAvg: 7.1,
  hist: { 100: 600, 130: 1200, 160: 4020 }, curve: curve(), note: 'Gut', ...over,
});

describe('cutAct', () => {
  it('shortens the time, scales distance, climbing and energy by the share and marks the cut', () => {
    const out = cutAct(base(), { a: 0, b: 58 });
    expect(out.movingS).toBe(58 * 60);
    expect(out.elapsedS).toBe(58 * 60);
    expect(out.km).toBe(6.88); // 11.5 × 58/97 = 6.876
    expect(out.hm).toBe(60);
    expect(out.kcal).toBe(496);
    expect(out.cut).toMatchObject({ a: 0, b: 58, min0: 97 });
    expect(out.cut.orig.movingS).toBe(5820);
    expect(out.note).toBe('Gut');
  });
  it('makes the pulse new from the measuring points inside the cut: the easy walking does not count', () => {
    const whole = base();
    const out = cutAct(whole, { a: 0, b: 58 });
    expect(out.hrAvg).toBeGreaterThan(150);
    expect(out.hrAvg).toBeLessThan(165);
    expect(out.hrMax).toBeLessThanOrEqual(166);
    expect(Object.keys(out.hist).every((k) => Number(k) >= 95)).toBe(true);
    expect(Object.values(out.hist).reduce((x, y) => x + y, 0)).toBe(out.movingS); // the zones add up to the moving time
    expect(out.hrAvg).not.toBe(whole.hrAvg);
  });
  it('an activity without a curve keeps its pulse and scales the time per beat', () => {
    const out = cutAct(base({ curve: [] }), { a: 0, b: 58 });
    expect(out.hrAvg).toBe(135);
    expect(Object.values(out.hist).reduce((x, y) => x + y, 0)).toBeGreaterThan(3400);
    expect(Object.values(out.hist).reduce((x, y) => x + y, 0)).toBeLessThanOrEqual(3490);
  });
  it('speed follows distance and time, a cut in the middle is allowed', () => {
    const out = cutAct(base(), { a: 10, b: 50 });
    expect(out.movingS).toBe(2400);
    expect(out.spdAvg).toBeCloseTo((out.km / (2400 / 3600)), 1);
  });
  it('a cut that is no cut, or covers everything, changes nothing', () => {
    expect(cutAct(base(), { a: 10, b: 10 }).cut).toBeUndefined();
    expect(cutAct(base(), { a: 0, b: 97 }).cut).toBeUndefined();
    expect(cutAct(base(), null).movingS).toBe(5820);
    expect(cutAct(base({ movingS: 0, elapsedS: 0 }), { a: 0, b: 20 }).cut).toBeUndefined();
  });
  it('changing the cut starts again from the whole recording, never from the cut numbers', () => {
    const once = cutAct(base(), { a: 0, b: 58 });
    const twice = cutAct(once, { a: 0, b: 70 });
    expect(twice.cut.orig.movingS).toBe(5820);
    expect(twice.movingS).toBe(Math.round((5820 * 70) / 97));
    expect(wholeOf(twice)).toEqual(base());
  });
  it('wholeOf puts every number back and the row is the same as before', () => {
    const cut = cutAct(base(), { a: 3, b: 60 });
    expect(isCut(cut)).toBe(true);
    expect(cutOfRow(cut)).toEqual({ a: 3, b: 60 });
    expect(wholeMin(cut)).toBe(97);
    expect(wholeOf(cut)).toEqual(base());
    expect(isCut(base())).toBe(false);
    expect(recordedMin(cut)).toBe(97);
  });
  it('the typed pulse numbers of the person win', () => {
    const out = cutAct(base(), { a: 0, b: 58, hr: 150, mx: 170 });
    expect(out.hrAvg).toBe(150);
    expect(out.hrMax).toBe(170);
  });
});

describe('a time corrected by hand on the tour («Korrigieren») and a cut', () => {
  it('the cut replaces the hand-made time and the whole recording brings it back', () => {
    const row = base({ own: { movingS: 5400, name: 'Mein Lauf' } });
    const cut = cutAct(row, { a: 0, b: 58 });
    expect(cut.own?.movingS).toBeUndefined();
    expect(cut.own.name).toBe('Mein Lauf');
    expect(cut.cut.ownMovingS).toBe(5400);
    expect(cut.movingS).toBeLessThan(3600);
    const back = wholeOf(cut);
    expect(back.own).toEqual({ movingS: 5400, name: 'Mein Lauf' });
    expect(back.movingS).toBe(5820);
    expect(back.cut).toBeUndefined();
  });
  it('a row whose only own value was the time has no own left during the cut', () => {
    const cut = cutAct(base({ own: { movingS: 5400 } }), { a: 0, b: 58 });
    expect(cut.own).toBeUndefined();
    expect(wholeOf(cut).own).toEqual({ movingS: 5400 });
  });
  it('changing the cut keeps the hand-made time, and a time typed after the cut stays', () => {
    const cut = cutAct(base({ own: { movingS: 5400 } }), { a: 0, b: 58 });
    const again = cutAct(cut, { a: 5, b: 50 });
    expect(again.cut.ownMovingS).toBe(5400);
    expect(wholeOf({ ...cut, own: { movingS: 4000 } }).own.movingS).toBe(4000);
  });
  it('a new fetch from Strava keeps both', () => {
    const cut = cutAct(base({ own: { movingS: 5400 } }), { a: 0, b: 58 });
    const out = recutRow(base({ km: 12, own: { movingS: 5400 } }), cut.cut);
    expect(out.cut.ownMovingS).toBe(5400);
    expect(out.own).toBeUndefined();
  });
});

describe('recutRow: a new fetch from Strava cuts the fresh numbers again', () => {
  it('uses the fresh numbers and the same cut', () => {
    const cut = cutAct(base(), { a: 0, b: 58 });
    const fresh = base({ km: 12, movingS: 5880, elapsedS: 5880 });
    const out = recutRow(fresh, cut.cut);
    expect(out.cut.b).toBe(58);
    expect(out.km).toBe(Math.round(12 * (58 / 98) * 100) / 100);
  });
});

describe('the fetch of Strava and the detail keep the cut', () => {
  const list = () => [{ id: 'run-1', name: 'Morgenlauf', type: 'Run', startLocal: '2027-01-01T12:45:00', km: 11.5, hm: 100, movingS: 5820, elapsedS: 5820, trainer: false }];
  it('keepActivities cuts the new numbers again and the note stays', async () => {
    const db = createDb(`kz-${Math.random()}`);
    await db.activities.put(cutAct({ ...actRecord(list()[0]), note: 'Gut', curve: curve(), hist: { 160: 5820 }, kcal: 830 }, { a: 0, b: 58 }));
    await keepActivities(db, [{ ...list()[0], km: 12, movingS: 5880, elapsedS: 5880 }]);
    const row = await db.activities.get('run-1');
    expect(row.cut.b).toBe(58);
    expect(row.movingS).toBe(Math.round((5880 * 58) / 98));
    expect(row.note).toBe('Gut');
    expect(row.cut.orig.movingS).toBe(5880);
  });
  it('a row without a cut is written as before', async () => {
    const db = createDb(`kz-${Math.random()}`);
    await keepActivities(db, list());
    expect((await db.activities.get('run-1')).cut).toBeUndefined();
    expect((await db.activities.get('run-1')).movingS).toBe(5820);
  });
  it('loadDetail with a cut: the fresh curve and zones are cut too', async () => {
    const db = createDb(`kz-${Math.random()}`);
    await keepActivities(db, list());
    await setActCut(db, 'run-1', { a: 0, b: 58 });
    const d = { ok: true, kcal: 900, hist: { 150: 5820 }, curve: curve(), dv: 7 };
    await loadDetail(db, 'run-1', { call: async () => d, now: new Date('2027-01-01T20:00:00Z') });
    const row = await db.activities.get('run-1');
    expect(row.cut.b).toBe(58);
    expect(row.movingS).toBe(58 * 60);
    expect(row.curve.length).toBeGreaterThan(50);
    expect(Object.values(row.hist).reduce((x, y) => x + y, 0)).toBe(58 * 60);
    expect(row.cut.orig.kcal).toBe(900);
  });
});

describe('setActCut writes the row and the tick, and Undo takes both back', () => {
  const put = async (db, tick) => {
    await db.activities.put({ ...base(), id: 'run-1' });
    if (tick) await db.flowLog.put(tick);
  };
  const tick = { id: 'fl-strava-run-1', actId: 'lauf', day: '2027-01-01', at: '2027-01-01T11:45:00.000Z', n: 1, min: 97, via: 'strava', stravaId: 'run-1' };
  it('the tick made from the activity follows and Undo puts it back', async () => {
    const db = createDb(`kz-${Math.random()}`);
    await put(db, tick);
    const undo = await setActCut(db, 'run-1', { a: 0, b: 58 });
    expect((await db.activities.get('run-1')).movingS).toBe(58 * 60);
    expect((await db.flowLog.get(tick.id)).min).toBe(58);
    await undo();
    expect((await db.activities.get('run-1')).cut).toBeUndefined();
    expect((await db.flowLog.get(tick.id)).min).toBe(97);
  });
  it('taking the cut back brings the whole recording again', async () => {
    const db = createDb(`kz-${Math.random()}`);
    await put(db, tick);
    await setActCut(db, 'run-1', { a: 0, b: 58 });
    await setActCut(db, 'run-1', null);
    const row = await db.activities.get('run-1');
    expect(row.cut).toBeUndefined();
    expect(row.movingS).toBe(5820);
    expect((await db.flowLog.get(tick.id)).min).toBe(97);
  });
  it('a tick with minutes the person typed stays', async () => {
    const db = createDb(`kz-${Math.random()}`);
    await put(db, { ...tick, min: 75 });
    await setActCut(db, 'run-1', { a: 0, b: 58 });
    expect((await db.flowLog.get(tick.id)).min).toBe(75);
  });
  it('an unknown activity or a cut that is no cut writes nothing', async () => {
    const db = createDb(`kz-${Math.random()}`);
    await put(db, null);
    expect(await setActCut(db, 'nope', { a: 0, b: 58 })).toBe(null);
    expect(await setActCut(db, 'run-1', { a: 5, b: 5 })).toBe(null);
  });
});
