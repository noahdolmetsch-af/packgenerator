// Bereich: Training, Woche und Challenge
// «Eine Pulsquelle pro Training» (Noah 08.12.2026): the check of a pulse curve, the choice between Strava and the watch, and the pairing. Fictional values.
import { describe, it, expect } from 'vitest';
import { checkCurve, checkHist, ceilingOf, chooseSource, pairedWatch, stravaKind, pauseMinOf, endsWithRide } from '../src/lib/flow/pulsquelle.js';
import { mirrorsStrava, ownPieces } from '../src/lib/flow/dieselbe.js';

const good = Array.from({ length: 60 }, (_, i) => [i * 0.5, 110 + Math.round(30 * Math.sin(i / 6))]);

describe('does a pulse curve make sense', () => {
  it('a normal curve does', () => expect(checkCurve(good, { ceiling: 186 })).toEqual({ ok: true, why: null }));
  it('nothing or a few points: no', () => {
    expect(checkCurve([], {}).why).toBe('none');
    expect(checkCurve(null, {}).why).toBe('none');
    expect(checkCurve(good.slice(0, 5), {}).why).toBe('few');
  });
  it('long holes: no (a strap that dropped out for a third of the ride)', () => {
    const holes = good.filter((p) => p[0] < 8 || p[0] > 20);
    expect(checkCurve(holes, {}).why).toBe('gaps');
    expect(checkCurve(good.filter((p) => p[0] < 10 || p[0] > 12), {}).ok).toBe(true); // a short hole is fine
  });
  it('a flat line: no (a stuck sensor)', () => expect(checkCurve(good.map((p) => [p[0], 128]), {}).why).toBe('flat'));
  it('values far above the zones, many of them: no; one spike: yes', () => {
    expect(checkCurve(good.map((p, i) => (i % 8 === 0 ? [p[0], 230] : p)), { ceiling: 186 }).why).toBe('high');
    expect(checkCurve(good.map((p, i) => (i === 7 ? [p[0], 230] : p)), { ceiling: 186 }).ok).toBe(true);
  });
  it('dropouts to nearly zero: no', () => expect(checkCurve(good.map((p, i) => (i % 8 === 0 ? [p[0], 12] : p)), {}).why).toBe('low'));
  it('the recovery after the end is not checked', () => {
    const withTail = [...good, [31, 20], [31.5, 22], [32, 25]];
    expect(checkCurve(withTail, { endMin: 29.5 }).ok).toBe(true);
  });
  it('the ceiling is the start of zone 5 plus 15, or 190 without zones', () => {
    expect(ceilingOf([114, 133, 152, 171])).toBe(186);
    expect(ceilingOf(null)).toBe(190);
  });
});

describe('the seconds per pulse value of a Strava activity', () => {
  it('normal: yes; many seconds far above: no; empty: none', () => {
    expect(checkHist({ 120: 600, 140: 900, 160: 300 }, { ceiling: 186 }).ok).toBe(true);
    expect(checkHist({ 120: 600, 210: 200 }, { ceiling: 186 }).why).toBe('high');
    expect(checkHist({}, {}).why).toBe('none');
    expect(checkHist(null, {}).why).toBe('none');
  });
});

describe('the choice of the source', () => {
  const ok = { ok: true, why: null };
  const no = (why) => ({ ok: false, why });
  it('Strava with a good pulse wins, the watch is not looked at', () => expect(chooseSource(ok, ok)).toEqual({ source: 'strava', fell: false }));
  it('Strava has no pulse: the watch', () => expect(chooseSource(null, ok)).toEqual({ source: 'watch', fell: 'none' }));
  it('Strava has a bad pulse: the watch, with the reason', () => expect(chooseSource(no('gaps'), ok)).toEqual({ source: 'watch', fell: 'gaps' }));
  it('both bad or no watch: Strava stays, nothing is mixed or invented', () => {
    expect(chooseSource(no('gaps'), no('flat'))).toEqual({ source: 'strava', fell: false });
    expect(chooseSource(no('gaps'), null)).toEqual({ source: 'strava', fell: false });
  });
});

describe('the pairing and the name of the source', () => {
  const act = { day: '2026-12-01', time: '18:00', elapsedS: 3600, type: 'Ride', device: 'Garmin Edge 1040' };
  it('the longest piece of the watch of the same session; a walk and another sport do not count', () => {
    const row = { date: '2026-12-01', exercises: [{ type: 'OUTDOOR_BIKE', start: '18:05', end: '18:55', min: 50 }, { type: 'WALKING', start: '18:10', end: '18:20', min: 10 }, { type: 'RUNNING', start: '07:00', end: '07:30', min: 30 }] };
    expect(pairedWatch(act, row)).toMatchObject({ start: '18:05', min: 50 });
    expect(pairedWatch(act, { date: '2026-12-01', exercises: [{ type: 'RUNNING', start: '07:00', end: '07:30', min: 30 }] })).toBeNull();
    expect(pairedWatch(null, row)).toBeNull();
  });
  it('a Garmin Edge has the strap, another Garmin is «garmin», the rest Strava', () => {
    expect(stravaKind(act)).toBe('strap');
    expect(stravaKind({ device: 'Garmin Forerunner 955' })).toBe('garmin');
    expect(stravaKind({ device: 'Zwift' })).toBe('strava');
    expect(stravaKind({})).toBe('strava');
  });
});

// 29.12.2026 (Noah «1a 2a»): a stop of the timer is no hole of the sensor; the watch's own workout, not the Strava ride seen again
describe('a stop of the timer is no hole of the strap', () => {
  // a 79-minute ride whose recorder stood still from minute 45 to 65 (21 minutes), fictional
  const withStop = Array.from({ length: 160 }, (_, i) => [i * 0.5, 100 + Math.round(20 * Math.sin(i / 5))]).filter((p) => p[0] <= 44.5 || p[0] >= 65);
  it('without the stop known: holes, the strap is dropped', () => expect(checkCurve(withStop, { ceiling: 186 }).why).toBe('gaps'));
  it('with the stop known (Strava pauses.secs): the strap stays', () => {
    expect(checkCurve(withStop, { ceiling: 186, pauseMin: 21 })).toEqual({ ok: true, why: null });
    expect(pauseMinOf({ pauses: { secs: 1260 } })).toBe(21);
    expect(pauseMinOf({})).toBe(0);
    expect(pauseMinOf(null)).toBe(0);
  });
  it('a real dropout on top of the stop still counts', () => {
    const more = withStop.filter((p) => p[0] < 10 || p[0] > 30); // another 20 minutes without any value
    expect(checkCurve(more, { ceiling: 186, pauseMin: 21 }).why).toBe('gaps');
  });
  it('a stop that is longer than the holes (the timer ran, nobody moved) takes nothing more away', () => {
    expect(checkCurve(good, { ceiling: 186, pauseMin: 40 }).ok).toBe(true);
  });
});

describe('the watch of the same session is its own recording, not the ride seen again', () => {
  const act = { day: '2026-12-01', time: '09:20', elapsedS: 4780, movingS: 3480, type: 'EMountainBikeRide', device: 'Garmin Edge 540' };
  const own = { type: 'OUTDOOR_BIKE', name: 'Radfahren im Freien', start: '09:15', end: '10:07', min: 52, hr: 111 };
  const mirror = { type: 'BIKING', name: 'Radfahren', start: '09:20', end: '10:18', min: 57, hr: 94 };
  it('same start minute and the moving time: that is the ride itself', () => {
    expect(mirrorsStrava(mirror, act)).toBe(true);
    expect(mirrorsStrava(own, act)).toBe(false);
    expect(mirrorsStrava({ ...mirror, min: 40 }, act)).toBe(false);
    expect(mirrorsStrava({ ...mirror, start: '09:21' }, act)).toBe(false);
    expect(mirrorsStrava(mirror, { ...act, movingS: 0 })).toBe(false);
  });
  it('the own recording is taken although the mirrored row is longer', () => {
    expect(pairedWatch(act, { date: '2026-12-01', exercises: [mirror, own] })).toMatchObject({ type: 'OUTDOOR_BIKE', min: 52 });
    expect(ownPieces([mirror, own], act)).toEqual([own]);
  });
  it('without another row the mirrored one stays (nothing else exists); two that both look mirrored stay too', () => {
    expect(pairedWatch(act, { date: '2026-12-01', exercises: [mirror] })).toMatchObject({ type: 'BIKING' });
    expect(ownPieces([mirror, { ...mirror, type: 'OUTDOOR_BIKE' }], act)).toHaveLength(2);
  });
});

describe('the pulse drop after a workout is the recovery of THIS ride only when it ended with the ride', () => {
  const act = { time: '09:20', elapsedS: 4780, movingS: 3480 }; // ends 10:40
  it('ended in the middle of a stop of the ride: no', () => expect(endsWithRide(act, { start: '09:20', end: '10:18', min: 57 })).toBe(false));
  it('ended about with the ride: yes', () => {
    expect(endsWithRide(act, { start: '09:15', end: '10:38', min: 81 })).toBe(true);
    expect(endsWithRide(act, { start: '09:15', min: 84 })).toBe(true); // no end given: start + minutes
  });
  it('times missing: nothing to judge, yes', () => expect(endsWithRide({ time: '09:20' }, { start: '09:25', min: 30 })).toBe(true));
});
