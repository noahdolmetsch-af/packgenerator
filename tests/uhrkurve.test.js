// Bereich: Training, Woche und Challenge
// «Fitbit-Einheiten mit Pulsverlauf» (Noah 01.12.2026): the page of one workout of the watch, its pulse curve and the cache. Fictional data only.
import 'fake-indexeddb/auto';
import { describe, it, expect, vi } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { curveOf, curveFilter } from '../api/_lib/googledays.js';
import { parseId, workoutOf, windowOf, cleanCurve, curveZones, loadCurve, similarBefore, hrefOfActId, watchHref, KEEP_CURVES, CURVE_PREFIX } from '../src/lib/flow/uhrkurve.js';

const DAY = '2026-12-01';
const gym = { type: 'WEIGHTS', name: 'Gym', start: '18:05', end: '19:00', min: 55, hr: 112, kcal: 310 };
const row = { date: DAY, exercises: [gym] };
const sample = (iso, bpm) => ({ heartRate: { sampleTime: { physicalTime: iso }, beatsPerMinute: String(bpm) } });

describe('the curve the server makes from raw pulse samples', () => {
  const start = '2026-12-01T17:05:00Z';
  const end = '2026-12-01T18:00:00Z';
  it('averages equal stretches, drops wrong readings, keeps the order', () => {
    const pts = [];
    for (let s = 0; s < 55 * 60; s += 5) pts.push(sample(new Date(Date.parse(start) + s * 1000).toISOString(), 100 + (s > 1800 ? 40 : 0)));
    pts.push(sample('2026-12-01T17:10:00Z', 999), sample('2026-12-01T16:00:00Z', 90)); // too high; before the start
    const got = curveOf(pts, start, end, 100);
    expect(got.curve.length).toBeLessThanOrEqual(100);
    expect(got.curve.length).toBeGreaterThan(50);
    expect(got.curve[0][1]).toBe(100);
    expect(got.curve.at(-1)[1]).toBe(140);
    expect(got.max).toBe(140);
    expect(got.n).toBe(55 * 12);
    expect(got.curve.map((p) => p[0])).toEqual([...got.curve.map((p) => p[0])].sort((a, b) => a - b));
    expect(got.stepS).toBeGreaterThanOrEqual(10);
  });
  it('without a sample there is no curve, and a bad window gives none', () => {
    expect(curveOf([], start, end)).toBeNull();
    expect(curveOf([sample('2026-12-01T17:10:00Z', 90)], end, start)).toBeNull();
  });
  it('the filter asks for the sample time in the window', () => {
    expect(curveFilter(start, end)).toBe('heart_rate.sample_time.physical_time >= "2026-12-01T17:05:00Z" AND heart_rate.sample_time.physical_time < "2026-12-01T18:00:00Z"');
  });
});

describe('a workout of the watch in the app', () => {
  it('the id is day, start and type; the page finds the workout from the day row', () => {
    expect(parseId('2026-12-01|18:05|WEIGHTS')).toEqual({ date: DAY, start: '18:05', type: 'WEIGHTS' });
    expect(parseId('nonsense')).toBeNull();
    expect(workoutOf('2026-12-01|18:05|WEIGHTS', row)).toMatchObject({ name: 'Gym', min: 55 });
    expect(workoutOf('2026-12-01|18:06|WEIGHTS', row)).toBeNull();
    expect(workoutOf('2026-11-30|18:05|WEIGHTS', row)).toBeNull();
  });
  it('the addresses: from a workout and from the id the lists use', () => {
    expect(watchHref(DAY, gym)).toBe('#/flow/training/w/2026-12-01%7C18%3A05%7CWEIGHTS');
    expect(hrefOfActId('watch|2026-12-01|18:05|WEIGHTS')).toBe(watchHref(DAY, gym));
    expect(hrefOfActId('12345')).toBeNull();
  });
  it('the time window runs from the start to the end, over midnight too, else start plus minutes', () => {
    expect(windowOf(DAY, gym)).toEqual({ start: '2026-12-01T17:05:00.000Z', end: '2026-12-01T18:00:00.000Z' }); // Zurich is UTC+1 in winter
    expect(windowOf(DAY, { start: '23:30', end: '00:20', min: 50 })).toEqual({ start: '2026-12-01T22:30:00.000Z', end: '2026-12-01T23:20:00.000Z' });
    expect(windowOf(DAY, { start: '18:05', end: null, min: 30 })).toEqual({ start: '2026-12-01T17:05:00.000Z', end: '2026-12-01T17:35:00.000Z' });
    expect(windowOf(DAY, { min: 30 })).toBeNull();
    // a recording longer than 12 hours is cut to 12 hours, never refused by the server
    expect(windowOf(DAY, { start: '06:00', end: null, min: 900 })).toEqual({ start: '2026-12-01T05:00:00.000Z', end: '2026-12-01T17:00:00.000Z' });
  });
});

describe('the curve on the device', () => {
  const curve = Array.from({ length: 30 }, (_, i) => [i * 0.5, 90 + (i % 10) * 6]);
  it('a curve with too few points is none', () => {
    expect(cleanCurve({ curve: [[0, 90], [1, 95]] })).toBeNull();
    expect(cleanCurve(null)).toBeNull();
    expect(cleanCurve({ curve, avg: 120, max: 144, n: 900, stepS: 30 })).toMatchObject({ avg: 120, max: 144, stepS: 30 });
  });
  it('the time in the zones comes from the points and their step', () => {
    const c = cleanCurve({ curve: [[0, 100], [1, 100], [2, 150], [3, 150], [4, 175]], stepS: 60 });
    expect(curveZones(c, [114, 133, 152, 171])).toEqual([120, 0, 120, 0, 60]);
    expect(curveZones(null, [114, 133, 152, 171])).toBeNull();
  });
  it('is fetched once, kept, and the second open asks nobody', async () => {
    const db = createDb(`curve-${Math.random()}`);
    const call = vi.fn(async () => ({ ok: true, curve, avg: 120, max: 144, n: 900, stepS: 30 }));
    const a = await loadCurve(db, DAY, gym, { call });
    expect(a).toMatchObject({ state: 'ok', kept: false, avg: 120 });
    expect(call).toHaveBeenCalledWith('hr-curve', { params: { start: '2026-12-01T17:05:00.000Z', end: '2026-12-01T18:00:00.000Z', tail: 180 } });
    const b = await loadCurve(db, DAY, gym, { call });
    expect(b).toMatchObject({ state: 'ok', kept: true });
    expect(call).toHaveBeenCalledTimes(1);
    await loadCurve(db, DAY, gym, { call, force: true });
    expect(call).toHaveBeenCalledTimes(2);
  });
  it('a curve kept before the recovery came is asked once more; when that fails it stays as it is (Noah 08.12.2026)', async () => {
    const db = createDb(`curve-${Math.random()}`);
    await db.meta.put({ key: CURVE_PREFIX + `${DAY}|18:05|WEIGHTS`, curve, avg: 120, max: 144, n: 900, stepS: 30, at: '2026-12-01T20:00:00.000Z' });
    const down = vi.fn(async () => Promise.reject(Object.assign(new Error('network'), { code: 'network' })));
    expect(await loadCurve(db, DAY, gym, { call: down })).toMatchObject({ state: 'ok', kept: true, avg: 120 });
    expect(down).toHaveBeenCalledTimes(1);
    const call = vi.fn(async () => ({ ok: true, curve, avg: 121, max: 150, n: 900, stepS: 30, tailS: 180, endMin: 55 }));
    expect(await loadCurve(db, DAY, gym, { call })).toMatchObject({ state: 'ok', kept: false, avg: 121, endMin: 55, tailS: 180 });
    expect(await loadCurve(db, DAY, gym, { call })).toMatchObject({ kept: true, endMin: 55 });
    expect(call).toHaveBeenCalledTimes(1);
  });
  it('the minutes after the end are no zone time', () => {
    const c = cleanCurve({ curve: [[0, 100], [1, 100], [2, 150], [3, 150], [4, 175], [5, 120], [6, 110]], stepS: 60, tailS: 180, endMin: 4 });
    expect(curveZones(c, [114, 133, 152, 171])).toEqual([120, 0, 120, 0, 60]);
  });
  it('the last similar workout: same kind, from half to double the length, the newest before this one', () => {
    const e = (start, type, min) => ({ type, name: type, start, end: null, min, hr: 130 });
    const rows = [
      { date: '2026-11-20', exercises: [e('18:00', 'RUN', 30)] },
      { date: '2026-11-27', exercises: [e('18:00', 'RUN', 10), e('19:00', 'BIKING', 30)] }, // too short; other kind
      { date: '2026-12-01', exercises: [e('07:00', 'RUN', 28), e('18:05', 'RUN', 31)] },
      { date: '2026-12-03', exercises: [e('18:00', 'RUN', 30)] }, // after
    ];
    const w = e('18:05', 'RUN', 32);
    expect(similarBefore(rows, '2026-12-02', w)).toMatchObject({ date: '2026-12-01', e: { start: '18:05' } });
    expect(similarBefore(rows, '2026-12-01', e('18:05', 'RUN', 32))).toMatchObject({ date: '2026-12-01', e: { start: '07:00' } });
    expect(similarBefore(rows, '2026-12-02', e('18:05', 'SWIM', 30))).toBeNull();
    expect(similarBefore([], '2026-12-02', w)).toBeNull();
  });
  it('no samples: «none», nothing kept; a failure: «error» with the code, never a throw', async () => {
    const db = createDb(`curve-${Math.random()}`);
    expect(await loadCurve(db, DAY, gym, { call: async () => ({ ok: true, curve: [], n: 0 }) })).toEqual({ state: 'none' });
    expect((await db.meta.toArray()).length).toBe(0);
    const err = Object.assign(new Error('network'), { code: 'network' });
    expect(await loadCurve(db, DAY, gym, { call: async () => Promise.reject(err) })).toEqual({ state: 'error', code: 'network' });
  });
  it('keeps only the newest curves', async () => {
    const db = createDb(`curve-${Math.random()}`);
    const call = async () => ({ ok: true, curve, avg: 120, max: 144 });
    for (let i = 0; i < KEEP_CURVES + 3; i++) await loadCurve(db, DAY, { ...gym, start: `${String(8 + Math.floor(i / 60)).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}` }, { call, now: new Date(Date.UTC(2026, 11, 1, 12, 0, i)) });
    const kept = (await db.meta.toArray()).filter((r) => r.key.startsWith(CURVE_PREFIX));
    expect(kept.length).toBe(KEEP_CURVES);
  });
});
