// Bereich: Auswerten und Analyse
// «Tempo» auf dem Laufband (Noah 01.01.2027): the speed a treadmill workout ran at; distance = speed × time. Fictional data only.
import { describe, it, expect } from 'vitest';
import { exKey, cleanSegs, clipSegs, kmOfSegs, tempoWorkout, withSegs, segsOf, withAnswer, withNoTempo, noTempoOf, applyCuts, saneExercises, withCut } from '../src/lib/flow/healthfeel.js';
import { isTreadmill, tempoFromNote, paceOf, setTempo, declineTempo, rowsFor } from '../src/lib/flow/tempo.js';

const DAY = '2027-01-01';
const run = (f = {}) => ({ type: 'TREADMILL', name: 'Laufband, Joggen', start: '12:45', end: '14:22', min: 60, km: 11.49, kcal: 827, steps: 10615, hr: 135, ...f });

describe('cleanSegs', () => {
  it('one speed for the whole time, or sections with minutes', () => {
    expect(cleanSegs([{ v: 10.94 }])).toEqual([{ v: 10.9 }]);
    expect(cleanSegs([{ m: 30, v: 9 }, { m: 30, v: 12 }])).toEqual([{ m: 30, v: 9 }, { m: 30, v: 12 }]);
  });
  it('drops nonsense: no speed, too slow, too fast, a section without minutes among several', () => {
    expect(cleanSegs([])).toBe(null);
    expect(cleanSegs([{ v: 0.2 }])).toBe(null);
    expect(cleanSegs([{ v: 80 }])).toBe(null);
    expect(cleanSegs([{ m: 20, v: 10 }, { v: 12 }])).toEqual([{ m: 20, v: 10 }]);
    expect(cleanSegs(null)).toBe(null);
  });
});

describe('the distance is speed × time', () => {
  it('a whole-time speed over the counted minutes: Noah 10.9 km/h for an hour', () => {
    const w = tempoWorkout(run(), [{ v: 10.9 }]);
    expect(w.km).toBe(10.9);
    expect(w.kmh).toBe(10.9);
    expect(w.tempo).toBe(true);
    expect(w.km0).toBe(11.49);
    expect(w.kcal).toBe(827);
  });
  it('sections add up: 10 min 8, 5 x (2 min 14 + 2 min 8), 10 min 6', () => {
    const segs = [{ m: 10, v: 8 }, ...Array.from({ length: 5 }, () => [{ m: 2, v: 14 }, { m: 2, v: 8 }]).flat(), { m: 10, v: 6 }];
    const parts = clipSegs(segs, 40).parts;
    expect(kmOfSegs(parts)).toBe(Math.round(((10 * 8 + 5 * (2 * 14 + 2 * 8) + 10 * 6) / 60) * 100) / 100);
    const w = tempoWorkout(run({ min: 40 }), segs);
    expect(w.seg.length).toBe(12);
    expect(w.kmh).toBe(Math.round((w.km / (40 / 60)) * 10) / 10);
  });
  it('sections longer than the counted time are cut at the end; shorter ones leave the rest without a speed', () => {
    const long = clipSegs([{ m: 40, v: 10 }, { m: 40, v: 12 }], 60);
    expect(long.parts).toEqual([{ m: 40, v: 10 }, { m: 20, v: 12 }]);
    expect(long.covered).toBe(60);
    const short = clipSegs([{ m: 20, v: 10 }, { m: 10, v: 12 }], 60);
    expect(short.covered).toBe(30);
    const w = tempoWorkout(run(), [{ m: 20, v: 10 }, { m: 10, v: 12 }]);
    expect(w.km).toBe(Math.round((20 * 10 + 10 * 12) / 60 * 100) / 100);
    expect(w.kmh).toBe(Math.round((w.km / 0.5) * 10) / 10);
  });
  it('without usable sections the workout stays as the watch wrote it', () => {
    expect(tempoWorkout(run(), null)).toEqual(run());
  });
});

describe('the speed is kept next to the answers and the cut', () => {
  const key = exKey(DAY, run());
  it('keeps and removes it, the answer stays', () => {
    const v = withSegs(withAnswer(null, key, 'hard'), key, [{ v: 10.9 }]);
    expect(segsOf(v, DAY, run())).toEqual([{ v: 10.9 }]);
    expect(withAnswer(v, key, 'good').map[key].seg).toEqual([{ v: 10.9 }]);
    const none = withSegs(v, key, null);
    expect(segsOf(none, DAY, run())).toBe(null);
    expect(none.map[key].w).toBe('hard');
  });
  it('«Nein danke» is kept and does not touch the speed', () => {
    const v = withNoTempo(withSegs(null, key, [{ v: 9 }]), key);
    expect(noTempoOf(v, DAY, run())).toBe(true);
    expect(segsOf(v, DAY, run())).toEqual([{ v: 9 }]);
    expect(noTempoOf(withNoTempo(v, key, false), DAY, run())).toBe(false);
  });
});

describe('every page sees the speed through saneExercises, after a cut', () => {
  const key = exKey(DAY, run({ min: 97 }));
  it('without a cut', () => {
    const v = withSegs(null, key, [{ v: 10.9 }]);
    const [w] = saneExercises(DAY, [run({ min: 97 })], v);
    expect(w.km).toBe(Math.round(10.9 * (97 / 60) * 100) / 100);
    expect(w.kcal).toBe(827);
  });
  it('with a cut the speed counts for the minutes that stay (Noah: 1 h 37 on the watch, about 58 real)', () => {
    const v = withSegs(withCut(null, key, { a: 0, b: 58 }), key, [{ v: 10.9 }]);
    const [w] = applyCuts(DAY, [run({ min: 97 })], v);
    expect(w.min).toBe(58);
    expect(w.km).toBe(Math.round(10.9 * (58 / 60) * 100) / 100);
    expect(w.approx).toBe(true);
    expect(w.tempo).toBe(true);
  });
  it('a workout without a speed is returned untouched', () => {
    const list = [run()];
    expect(applyCuts(DAY, list, withSegs(null, 'other|1|X', [{ v: 9 }]))).toBe(list);
  });
});

describe('small helpers', () => {
  it('knows a treadmill by the type or the name', () => {
    expect(isTreadmill({ type: 'TREADMILL', name: '' })).toBe(true);
    expect(isTreadmill({ type: 'RUNNING', name: 'Laufband' })).toBe(true);
    expect(isTreadmill({ type: 'RUNNING', name: 'Rennen indoor' })).toBe(true);
    expect(isTreadmill({ type: 'RUNNING', name: 'Morgenrunde' })).toBe(false);
    expect(isTreadmill({ type: 'BIKING', name: 'Spinning' })).toBe(false);
    expect(isTreadmill(null)).toBe(false);
  });
  it('reads a speed out of a note', () => {
    expect(tempoFromNote('Tempo: 10.9 km/h // Hammer. 1h Laufband')).toBe(10.9);
    expect(tempoFromNote('lief 11,5 km/h')).toBe(11.5);
    expect(tempoFromNote('Tempo 9 kmh')).toBe(9);
    expect(tempoFromNote('Schöner Lauf, 10 km')).toBe(null);
    expect(tempoFromNote('120 km/h')).toBe(null);
  });
  it('pace per km', () => {
    expect(paceOf(10.9)).toBe("5′30″");
    expect(paceOf(12)).toBe("5′00″");
    expect(paceOf(0)).toBe('');
  });
  it('the editor starts with the sections or one row with the whole time', () => {
    expect(rowsFor(null, 58)).toEqual([{ m: 58, v: '' }]);
    expect(rowsFor([{ v: 10.9 }], 58)).toEqual([{ m: 58, v: 10.9 }]);
  });
});

function fakeDb() {
  const settings = new Map();
  return { settings: { get: async (k) => settings.get(k) ?? undefined, put: async (r) => settings.set(r.key, r) }, _settings: settings };
}
describe('setTempo writes the speed and takes it back', () => {
  it('keeps the speed, Undo puts the old state back', async () => {
    const db = fakeDb();
    const undo = await setTempo(db, DAY, run(), [{ v: 10.9 }]);
    expect(segsOf(db._settings.get('training.healthfeel').value, DAY, run())).toEqual([{ v: 10.9 }]);
    await undo();
    expect(segsOf(db._settings.get('training.healthfeel')?.value ?? null, DAY, run())).toBe(null);
  });
  it('nothing usable writes nothing; null takes the speed back', async () => {
    const db = fakeDb();
    expect(await setTempo(db, DAY, run(), [{ v: 0 }])).toBe(null);
    await setTempo(db, DAY, run(), [{ v: 9 }]);
    await setTempo(db, DAY, run(), null);
    expect(segsOf(db._settings.get('training.healthfeel').value, DAY, run())).toBe(null);
  });
  it('declining is kept and undone', async () => {
    const db = fakeDb();
    const undo = await declineTempo(db, DAY, run());
    expect(noTempoOf(db._settings.get('training.healthfeel').value, DAY, run())).toBe(true);
    await undo();
    expect(noTempoOf(db._settings.get('training.healthfeel')?.value ?? null, DAY, run())).toBe(false);
  });
});
