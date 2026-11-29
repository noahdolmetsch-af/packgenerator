import { describe, it, expect } from 'vitest';
import { rideCompare, isGarmin } from '../src/lib/flow/fahrtpuls.js';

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
