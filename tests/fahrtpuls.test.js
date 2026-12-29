import { describe, it, expect } from 'vitest';
import { rideCompare, isGarmin, compareWatch, runsOf, sameTimeAvg } from '../src/lib/flow/fahrtpuls.js';

// «Garmin gegen Fitbit» auf der Fahrt (Noah 27.11.2026): fictional data only
const day = '2026-11-18';
const act = (over = {}) => ({ id: '1', day, time: '07:00', elapsedS: 3900, movingS: 3700, type: 'Ride', device: 'Garmin Edge 1040', hrAvg: 148, ...over });
const ride = { type: 'OUTDOOR_BIKE', name: 'Radfahren', start: '07:06', end: '08:00', min: 54, hr: 141 };
const row = (...exercises) => ({ date: day, exercises });

describe('the watch next to the Garmin ride', () => {
  it('pulse, later start and shorter recording of the same ride', () => {
    expect(rideCompare(act(), row(ride))).toEqual({ garmin: 148, fitbit: 141, diff: -7, startDiff: 6, minDiff: -11, name: 'Radfahren' });
  });
  it('only a ride of a Garmin; other devices and rides without a watch workout show nothing', () => {
    expect(isGarmin(act())).toBe(true);
    expect(rideCompare(act({ device: 'Strava App' }), row(ride))).toBeNull();
    expect(rideCompare(act({ device: '' }), row(ride))).toBeNull();
    expect(rideCompare(act(), null)).toBeNull();
    expect(rideCompare(act(), row())).toBeNull();
    expect(rideCompare(act(), row({ ...ride, start: '12:00' }))).toBeNull(); // another time of the day
    expect(rideCompare(act(), row({ type: 'RUNNING', name: 'Laufen', start: '07:06', min: 30, hr: 150 }))).toBeNull(); // another sport
  });
  it('joins the pieces of the watch and takes the longest; a missing pulse leaves only the times', () => {
    const a = { ...ride, start: '07:06', end: '07:30', min: 24, hr: 140 };
    const b = { ...ride, start: '07:35', end: '08:05', min: 30, hr: 150 };
    expect(rideCompare(act(), row(a, b))).toMatchObject({ fitbit: 146, startDiff: 6, minDiff: -11 });
    expect(rideCompare(act(), row({ ...ride, hr: undefined }))).toMatchObject({ garmin: 148, fitbit: null, diff: null, startDiff: 6 });
    expect(rideCompare(act({ hrAvg: null }), row({ ...ride, hr: 141 }))).toMatchObject({ garmin: null, fitbit: 141, diff: null });
  });
});

// 29.12.2026 (Noah «1a 2a»): compare with the watch's OWN recording, and the pulse only for the minutes the Garmin ran. Fictional values.
describe('the own recording of the watch and the minutes the Garmin ran', () => {
  const a = act({ time: '09:20', elapsedS: 4780, movingS: 3480, hrAvg: 101 });
  const own = { type: 'OUTDOOR_BIKE', name: 'Radfahren im Freien', start: '09:15', end: '10:07', min: 52, hr: 111 };
  const mirror = { type: 'BIKING', name: 'Radfahren', start: '09:20', end: '10:18', min: 57, hr: 94 };
  const r = { date: day, exercises: [mirror, own] };
  const a2 = { ...a, day };
  it('the card compares with the own recording (111), not with the mirrored ride (94)', () => {
    expect(compareWatch(a2, r)).toMatchObject({ type: 'OUTDOOR_BIKE' });
    expect(rideCompare(a2, r)).toMatchObject({ garmin: 101, fitbit: 111, diff: 10, startDiff: -5, minDiff: -28 });
  });
  it('the mirrored row alone is still compared (nothing else exists)', () => {
    expect(rideCompare(a2, { date: day, exercises: [mirror] })).toMatchObject({ fitbit: 94, startDiff: 0 });
  });
  // the Garmin ran minutes 0–43 and 65–79 (a stop of 21 minutes), points every 0.5 minute
  const rideCurve = Array.from({ length: 160 }, (_, i) => [i * 0.5, 95]).filter((p) => p[0] <= 43.5 || p[0] >= 65);
  it('the runs of the ride are the stretches between the holes', () => {
    expect(runsOf(rideCurve)).toEqual([[0, 43.5], [65, 79.5]]);
    expect(runsOf([])).toEqual([]);
    expect(runsOf([[0, 100], [1, 100]])).toEqual([]);
  });
  // the watch started 5 minutes earlier than the ride; its curve: minutes after ITS start, 110 while the Garmin ran, 70 at the stop (minutes 50–58 after its start)
  const watchCurve = Array.from({ length: 140 }, (_, i) => [i * 0.4, i * 0.4 + 0.0 < 49 ? 110 : 70]);
  it('the pulse of the watch counts only for the minutes the Garmin ran and the watch recorded', () => {
    const res = sameTimeAvg({ curve: watchCurve, endMin: 52 }, -5, runsOf(rideCurve));
    expect(res.avg).toBe(110); // the stop (70) and the minutes before the start are out
    expect(res.of).toBe(58);
    expect(res.covered).toBeGreaterThanOrEqual(42);
    expect(res.covered).toBeLessThanOrEqual(45);
  });
  it('no overlap or no curve: nothing, the card keeps the average of the workout', () => {
    expect(sameTimeAvg({ curve: watchCurve, endMin: 52 }, 500, runsOf(rideCurve))).toBeNull();
    expect(sameTimeAvg({ curve: [] }, 0, runsOf(rideCurve))).toBeNull();
    expect(sameTimeAvg({ curve: watchCurve }, 0, [])).toBeNull();
  });
});
