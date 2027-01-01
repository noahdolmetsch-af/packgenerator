// Bereich: Auswerten und Analyse
// «Kürzen» (Noah 01.01.2027): the part of a workout of the watch that really was the workout. Fictional data only.
import { describe, it, expect } from 'vitest';
import { exKey, withCut, cutOf, cleanCut, cutWorkout, applyCuts, saneExercises, uncut, shownStart, withAnswer, withNoCut, noCutOf } from '../src/lib/flow/healthfeel.js';
import { trimCurve, suggestEnd } from '../src/lib/flow/uhrkurve.js';
import { setCut } from '../src/lib/flow/kuerzen.js';
import { sameSession } from '../src/lib/flow/dieselbe.js';

const DAY = '2027-01-01';
const run = (f = {}) => ({ type: 'TREADMILL', name: 'Laufband', start: '12:45', end: '14:22', min: 97, km: 11.49, kcal: 827, steps: 10615, hm: 0, hr: 135, azm: 131, zoneMin: { light: 24 }, ...f });

/** A pulse curve like a run whose stop was forgotten: 58 minutes hard, then 39 minutes easy walking. */
const curve = () => {
  const out = [];
  for (let m = 0; m <= 100; m += 1) out.push([m, m < 3 ? 100 + m * 20 : m < 58 ? 158 + ((m * 7) % 9) : m < 60 ? 120 : 95 + ((m * 5) % 8)]);
  return out;
};

describe('cleanCut', () => {
  it('takes whole minutes, a before b, at most a day', () => {
    expect(cleanCut({ a: 0, b: 58.4 })).toEqual({ a: 0, b: 58 });
    expect(cleanCut({ a: 10, b: 10 })).toBe(null);
    expect(cleanCut({ a: -1, b: 10 })).toBe(null);
    expect(cleanCut({ a: 0, b: 2000 })).toBe(null);
    expect(cleanCut({ a: 0, b: 60, hr: 146, mx: 173 })).toEqual({ a: 0, b: 60, hr: 146, mx: 173 });
    expect(cleanCut({ a: 0, b: 60, hr: 5 })).toEqual({ a: 0, b: 60 });
  });
});

describe('a cut is kept next to the answers and taken back again', () => {
  const key = exKey(DAY, run());
  it('keeps and removes it, the note stays', () => {
    const v = withCut(null, key, { a: 0, b: 60 });
    expect(cutOf(v, DAY, run())).toEqual({ a: 0, b: 60 });
    expect(cutOf(withCut(v, key, null), DAY, run())).toBe(null);
  });
  it('a word given later does not lose the cut', () => {
    const v = withAnswer(withCut(null, key, { a: 0, b: 60 }), key, 'hard');
    expect(cutOf(v, DAY, run())).toEqual({ a: 0, b: 60 });
  });
  it('«No, thanks» is kept, and takes back', () => {
    const v = withNoCut(null, key, true);
    expect(noCutOf(v, DAY, run())).toBe(true);
    expect(noCutOf(withNoCut(v, key, false), DAY, run())).toBe(false);
  });
});

describe('a workout with a cut', () => {
  it('counts with the part: minutes, shares of the numbers marked «ca.», no zone minutes of the watch', () => {
    const w = cutWorkout(run(), { a: 0, b: 60, hr: 150 });
    expect(w.min).toBe(60);
    expect(w.off).toBe(0);
    expect(w.approx).toBe(true);
    expect(w.km).toBeCloseTo(7.11, 2);
    expect(w.kcal).toBe(512);
    expect(w.steps).toBe(6566);
    expect(w.hr).toBe(150);
    expect(w.azm).toBeUndefined();
    expect(w.zoneMin).toBeUndefined();
    expect(w.cut).toEqual({ a: 0, b: 60, min0: 97, end0: '14:22' });
    expect(w.start).toBe('12:45'); // the key of the workout never moves
  });
  it('a cut at the front shows the later start', () => {
    const w = cutWorkout(run(), { a: 10, b: 70 });
    expect(w.min).toBe(60);
    expect(shownStart(w)).toBe('12:55');
    expect(w.start).toBe('12:45');
  });
  it('a cut that does not fit the recording any more leaves it as it is', () => {
    expect(cutWorkout(run({ min: 40 }), { a: 50, b: 60 })).toEqual(run({ min: 40 }));
    expect(cutWorkout(run(), { a: 0, b: 97 })).toEqual(run());
  });
  it('uncut gives the recording back', () => {
    const w = cutWorkout(run(), { a: 0, b: 60 });
    expect(uncut(w).min).toBe(97);
    expect(uncut(w).end).toBe('14:22');
    expect(uncut(w).cut).toBeUndefined();
  });
});

describe('the day', () => {
  const v = () => withCut(null, exKey(DAY, run()), { a: 0, b: 60 });
  it('applyCuts cuts the workout, other workouts stay', () => {
    const other = run({ type: 'RUN', name: 'Lauf', start: '07:00', end: '07:30', min: 30 });
    const list = applyCuts(DAY, [run(), other], v());
    expect(list.find((e) => e.type === 'TREADMILL').min).toBe(60);
    expect(list.find((e) => e.type === 'RUN').min).toBe(30);
  });
  it('a workout the watch cut into pieces is cut as one', () => {
    const pieces = [run({ name: 'Laufband, Joggen', min: 50, end: '13:35', km: 6, kcal: 400, steps: 5000 }), run({ name: 'Laufband, Joggen', start: '13:40', end: '14:27', min: 47, km: 5.49, kcal: 427, steps: 5615 })];
    const list = saneExercises(DAY, pieces, v());
    const t = list.filter((e) => e.type === 'TREADMILL');
    expect(t).toHaveLength(1);
    expect(t[0].min).toBe(60);
  });
  it('without a cut nothing changes', () => {
    expect(saneExercises(DAY, [run()], null)).toEqual([run()]);
  });
  it('a workout shortened at the front no longer touches a Strava activity that only overlapped the cut-off part', () => {
    const w = cutWorkout(run(), { a: 30, b: 60 }); // now 13:15 to 13:45
    const early = { day: DAY, time: '12:30', elapsedS: 20 * 60, type: 'Run' }; // 12:30 to 12:50
    expect(sameSession(DAY, run(), early)).toBe(true);
    expect(sameSession(DAY, w, early)).toBe(false);
  });
});

describe('the pulse curve', () => {
  it('trimCurve keeps the part, counts from the new start and keeps three minutes of recovery', () => {
    const part = trimCurve({ curve: curve(), endMin: 100, stepS: 60 }, { a: 5, b: 58 });
    expect(part.curve[0][0]).toBe(0);
    expect(part.endMin).toBe(53);
    expect(part.curve.at(-1)[0]).toBe(56);
    expect(part.max).toBeLessThanOrEqual(166);
    expect(part.avg).toBeGreaterThan(150);
  });
  it('a part without points gives nothing', () => {
    expect(trimCurve({ curve: curve() }, { a: 200, b: 210 })).toBe(null);
  });
});

describe('suggestEnd', () => {
  it('finds the forgotten stop', () => {
    const m = suggestEnd({ curve: curve(), endMin: 100 });
    expect(m).toBeGreaterThanOrEqual(57);
    expect(m).toBeLessThanOrEqual(60);
  });
  it('a workout with a short pause in between is no forgotten stop', () => {
    const c = curve().map((p) => (p[0] > 30 && p[0] < 37 ? [p[0], 100] : p[0] >= 58 ? [p[0], 160] : p));
    expect(suggestEnd({ curve: c, endMin: 100 })).toBe(null);
  });
  it('an even workout has nothing to shorten', () => {
    const flat = Array.from({ length: 60 }, (_, m) => [m, 140 + (m % 3)]);
    expect(suggestEnd({ curve: flat, endMin: 59 })).toBe(null);
  });
});

/** A tiny database: the two tables setCut writes. */
function fakeDb(tick = null) {
  const settings = new Map();
  const log = new Map(tick ? [[tick.id, tick]] : []);
  return {
    settings: { get: async (k) => settings.get(k) ?? undefined, put: async (r) => settings.set(r.key, r) },
    flowLog: { get: async (id) => log.get(id), put: async (r) => log.set(r.id, r) },
    transaction: async (_m, _a, _b, fn) => fn(),
    _log: log,
    _settings: settings,
  };
}

describe('setCut writes the cut and the tick, and takes both back', () => {
  const tick = { id: 'fl-fbl-2027-01-01-1245', actId: 'lauf', day: DAY, at: '2027-01-01T11:45:00.000Z', n: 1, min: 97, via: 'fitbit' };
  it('the tick made from the workout follows, Undo puts it back', async () => {
    const db = fakeDb(tick);
    const undo = await setCut(db, DAY, run(), { a: 0, b: 60 });
    expect(db._log.get(tick.id).min).toBe(60);
    expect(cutOf(db._settings.get('training.healthfeel').value, DAY, run()).b).toBe(60);
    await undo();
    expect(db._log.get(tick.id).min).toBe(97);
    expect(cutOf(db._settings.get('training.healthfeel')?.value ?? null, DAY, run())).toBe(null);
  });
  it('a tick with minutes the person typed stays', async () => {
    const db = fakeDb({ ...tick, min: 75 });
    await setCut(db, DAY, run(), { a: 0, b: 60 });
    expect(db._log.get(tick.id).min).toBe(75);
  });
  it('taking the cut back brings the minutes of the recording back to the tick', async () => {
    const db = fakeDb(tick);
    await setCut(db, DAY, run(), { a: 0, b: 60 });
    const w = cutWorkout(run(), { a: 0, b: 60 });
    await setCut(db, DAY, w, null);
    expect(db._log.get(tick.id).min).toBe(97);
  });
  it('nothing to write for a cut that is none', async () => {
    const db = fakeDb(tick);
    expect(await setCut(db, DAY, run(), { a: 5, b: 5 })).toBe(null);
  });
});
