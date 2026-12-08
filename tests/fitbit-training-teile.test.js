// Bereich: Verbindungen
// «Alle Fitbit-Daten» (Noah 07.12.2026 «2a» «3a»): the splits, the laps and the time in the watch's zones of one workout, and the watch's own pulse zones of a
// day. Fictional values only. The server reads tolerantly and invents nothing; the app keeps only what fits.
import { describe, it, expect } from 'vitest';
import { exerciseOf, zoneMinOf, splitsOf, boundsOfZones, daysFrom } from '../api/_lib/googledays.js';
import { cleanShaped, cleanDay, EXTRA, MORE_SHAPED } from '../src/lib/health.js';
import { joinPieces } from '../src/lib/flow/dieselbe.js';

const km = (n, s, hr) => ({ startTime: `2026-12-07T10:${String(n * 5).padStart(2, '0')}:00Z`, endTime: `2026-12-07T10:${String(n * 5 + 4).padStart(2, '0')}:00Z`, activeDuration: `${s}s`, metricsSummary: { distanceMillimeters: 1_000_000, averageHeartRateBeatsPerMinute: String(hr) } });
const WORKOUT = {
  interval: { startTime: '2026-12-07T10:00:00Z', endTime: '2026-12-07T10:15:00Z', civilStartTime: '2026-12-07T11:00:00', civilEndTime: '2026-12-07T11:15:00' },
  activeDuration: '900s',
  exerciseType: 'RUNNING',
  displayName: 'Laufen',
  metricsSummary: { distanceMillimeters: 3_000_000, averageHeartRateBeatsPerMinute: '150', heartRateZoneDurations: { lightTime: '60s', moderateTime: '540s', vigorousTime: '240s', peakTime: '60s' } },
  splits: [km(2, 310, 148), km(0, 290, 140), km(1, 300, 152)],
  splitSummaries: [km(0, 450, 145), km(1, 450, 155)],
};

describe('Fitbit: the parts of one workout', () => {
  it('the minutes in the watch zones come from an object or from a list, and nothing is invented', () => {
    expect(zoneMinOf(WORKOUT.metricsSummary.heartRateZoneDurations)).toEqual({ light: 1, mod: 9, vig: 4, peak: 1 });
    expect(zoneMinOf([{ heartRateZoneType: 'LIGHT', duration: '120s' }, { heartRateZoneType: 'PEAK', duration: '30s' }])).toEqual({ light: 2, peak: 0.5 });
    expect(zoneMinOf({ timeInHeartRateZones: [{ heartRateZone: 'MODERATE', duration: '600s' }] })).toEqual({ mod: 10 });
    expect(zoneMinOf({ lightTime: 'abc' })).toBeNull();
    expect(zoneMinOf(null)).toBeNull();
  });
  it('the splits come in time order with seconds, metres and pulse; one split alone says nothing', () => {
    expect(splitsOf(WORKOUT.splits)).toEqual([{ s: 290, m: 1000, hr: 140 }, { s: 300, m: 1000, hr: 152 }, { s: 310, m: 1000, hr: 148 }]);
    expect(splitsOf([km(0, 300, 140)])).toBeNull();
    expect(splitsOf(undefined)).toBeNull();
    expect(splitsOf([{ activeDuration: 'x' }, { metricsSummary: {} }])).toBeNull();
    expect(splitsOf(Array.from({ length: 200 }, (_, i) => km(i % 10, 300, 140))).length).toBe(60);
  });
  it('a workout carries zoneMin, splits and laps; the old fields stay the same', () => {
    const e = exerciseOf(WORKOUT);
    expect(e).toMatchObject({ date: '2026-12-07', type: 'RUNNING', min: 15, km: 3, hr: 150, zoneMin: { light: 1, mod: 9, vig: 4, peak: 1 } });
    expect(e.splits).toHaveLength(3);
    expect(e.laps).toEqual([{ s: 450, m: 1000, hr: 145 }, { s: 450, m: 1000, hr: 155 }]);
    const plain = exerciseOf({ ...WORKOUT, splits: undefined, splitSummaries: undefined, metricsSummary: { distanceMillimeters: 3_000_000 } });
    expect(plain.splits).toBeUndefined();
    expect(plain.laps).toBeUndefined();
    expect(plain.zoneMin).toBeUndefined();
  });
  it('the zones of the watch for a day: four ranges, a wrong one stays out', () => {
    const p = { dailyHeartRateZones: { date: { year: 2026, month: 12, day: 7 }, heartRateZones: [
      { heartRateZoneType: 'LIGHT', minBeatsPerMinute: '98', maxBeatsPerMinute: '118' },
      { heartRateZoneType: 'MODERATE', minBeatsPerMinute: '119', maxBeatsPerMinute: '144' },
      { heartRateZoneType: 'VIGOROUS', minBeatsPerMinute: '145', maxBeatsPerMinute: '170' },
      { heartRateZoneType: 'PEAK', minBeatsPerMinute: '171', maxBeatsPerMinute: '900' },
    ] } };
    expect(boundsOfZones(p)).toEqual({ light: [98, 118], mod: [119, 144], vig: [145, 170] });
    const days = daysFrom({ zoneBounds: [p], exercise: [{ exercise: WORKOUT }] }, '2026-12-07', '2026-12-07');
    expect(days[0].hrBounds.mod).toEqual([119, 144]);
    expect(days[0].exercises[0].zoneMin.mod).toBe(9);
  });
});

describe('Fitbit: what the app keeps of it', () => {
  it('the new fields are kept and listed, wrong ones are dropped', () => {
    expect(MORE_SHAPED).toContain('hrBounds');
    expect(EXTRA).toContain('hrBounds');
    expect(cleanShaped('hrBounds', { light: [98, 118], mod: [5], peak: 'x' })).toEqual({ light: [98, 118] });
    expect(cleanShaped('hrBounds', [])).toBeUndefined();
    const kept = cleanShaped('exercises', [{ type: 'RUNNING', min: 15, zoneMin: { light: 1, mod: 'x', bogus: 3 }, splits: [{ s: 290, m: 1000, hr: 140, junk: 1 }, { s: 300 }], laps: [{ s: 1 }] }]);
    expect(kept[0].zoneMin).toEqual({ light: 1 });
    expect(kept[0].splits).toEqual([{ s: 290, m: 1000, hr: 140 }, { s: 300 }]);
    expect(kept[0].laps).toBeUndefined(); // one lap alone
    expect(cleanDay({ date: '2026-12-07', hrBounds: { light: [98, 118] }, exercises: [{ type: 'RUNNING', min: 15, zoneMin: { mod: 9 } }] }).hrBounds).toEqual({ light: [98, 118] });
  });
  it('a day of the old shape stays as it was', () => {
    const old = { date: '2026-12-01', exercises: [{ type: 'WEIGHTS', name: 'Sport', start: '18:00', end: '18:45', min: 45, hr: 112 }] };
    expect(cleanDay(old).exercises).toEqual(old.exercises);
    expect(cleanDay(old).hrBounds).toBeUndefined();
  });
});

describe('Fitbit: a workout in two pieces', () => {
  it('the zone minutes add up and the splits follow each other', () => {
    const a = { type: 'RUNNING', name: 'Laufen', start: '10:00', end: '10:30', min: 30, km: 5, zoneMin: { light: 2, mod: 20 }, splits: [{ s: 300 }, { s: 310 }] };
    const b = { type: 'RUNNING', name: 'Laufen', start: '10:35', end: '11:00', min: 25, km: 4, zoneMin: { mod: 10, vig: 5.5 }, splits: [{ s: 290 }, { s: 295 }] };
    const [j] = joinPieces([a, b]);
    expect(j.zoneMin).toEqual({ light: 2, mod: 30, vig: 5.5 });
    expect(j.splits.map((x) => x.s)).toEqual([300, 310, 290, 295]);
    const [k] = joinPieces([{ ...a, zoneMin: undefined, splits: undefined }, { ...b, zoneMin: undefined, splits: undefined }]);
    expect(k.zoneMin).toBeUndefined();
    expect(k.splits).toBeUndefined();
  });
});
