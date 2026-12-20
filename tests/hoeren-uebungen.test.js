// Bereich: Kochen und Alltag
// «Hören» › Übungen (Noah 19.12.2026 «4a»): geführte Übungen (Atmen, Meditation, Dehnen), gesprochen von der Stimme des Geräts.
import { describe, it, expect } from 'vitest';
import DE from '../src/lib/i18n/de/index.js';
import { EXERCISES, KINDS, KIND_NAMES, PHASE_SAY, GUIDED, breathSteps, stepsOf, secondsOf, atTime, speakStep, countsAsMeditation, hrefOf, exerciseOf } from '../src/lib/hoeren/uebungen.js';
import { medRecords, MED_ACT } from '../src/lib/hoeren/uebung-med.js';

describe('the exercises', () => {
  it('each has a kind, German words and a length near its minutes', () => {
    const ids = EXERCISES.map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const k of KINDS) expect(EXERCISES.some((x) => x.kind === k), k).toBe(true);
    const keys = [...Object.values(KIND_NAMES), ...Object.values(PHASE_SAY)];
    for (const x of EXERCISES) {
      keys.push(x.name, x.for, ...stepsOf(x).map((s) => s.say));
      const sec = secondsOf(x);
      expect(Math.abs(sec - x.min * 60), x.id).toBeLessThanOrEqual(60);
      for (const s of stepsOf(x)) expect(s.sec, x.id).toBeGreaterThan(0);
    }
    for (const k of new Set(keys)) expect(k in DE, k).toBe(true);
  });
  it('builds a breathing exercise from its rhythm, skipping holds of zero', () => {
    const calm = breathSteps(exerciseOf('ruhig'));
    expect(calm[0].sec).toBe(12);
    expect(calm.slice(1, 3).map((s) => [s.phase, s.sec])).toEqual([['in', 4], ['out', 6]]);
    expect(calm.at(-1).say).toBe('Breathe normally again. Well done.');
    const box = breathSteps(exerciseOf('box'));
    expect(box.slice(1, 5).map((s) => s.phase)).toEqual(['in', 'hold', 'out', 'hold']);
  });
});

describe('the runner rules', () => {
  const steps = [{ say: 'a', sec: 10 }, { say: 'b', sec: 5 }];
  it('knows the step and the seconds left', () => {
    expect(atTime(steps, 0)).toEqual({ i: 0, left: 10, done: false });
    expect(atTime(steps, 9.2)).toEqual({ i: 0, left: 1, done: false });
    expect(atTime(steps, 12)).toEqual({ i: 1, left: 3, done: false });
    expect(atTime(steps, 15)).toEqual({ i: 1, left: 0, done: true });
  });
  it('speaks the breathing words only in the first rounds, then every fifth', () => {
    const b = breathSteps(exerciseOf('ruhig'));
    expect(speakStep(b, 0)).toBe(true);
    const ins = b.map((s, i) => (s.phase === 'in' ? i : -1)).filter((i) => i >= 0);
    expect(speakStep(b, ins[0])).toBe(true);
    expect(speakStep(b, ins[2])).toBe(true);
    expect(speakStep(b, ins[3])).toBe(false);
    expect(speakStep(b, ins[5])).toBe(true);
    expect(speakStep(b, ins[3] + 1)).toBe(false);
  });
  it('a breathing or meditation exercise of a minute or more counts as meditation, stretching does not', () => {
    expect(countsAsMeditation(exerciseOf('ankommen'), 300)).toBe(true);
    expect(countsAsMeditation(exerciseOf('box'), 59)).toBe(false);
    expect(countsAsMeditation(exerciseOf('velo'), 480)).toBe(false);
  });
});

describe('for the meditation page', () => {
  it('lists every exercise with its address on Hören', () => {
    expect(GUIDED.map((g) => g.id)).toEqual(EXERCISES.map((x) => x.id));
    expect(hrefOf('box')).toBe('#/hoeren?tab=uebungen&play=box');
    expect(GUIDED[0]).toMatchObject({ kind: 'breath', href: '#/hoeren?tab=uebungen&play=ruhig' });
  });
  it('enters a finished exercise as a guided meditation of the timer', () => {
    const at = Date.parse('2026-12-16T18:00:00Z');
    const rec = medRecords(at, 300, at + 300e3);
    expect(rec.entry).toMatchObject({ actId: MED_ACT, day: '2026-12-16', min: 5, via: 'timer' });
    expect(rec.session).toMatchObject({ art: 'guided', min: 5, sec: 300, target: 5 });
    expect(medRecords(at, 30)).toBe(null);
    // «Meditation merkt, wann Ruhe guttut», Schritt 3: the session keeps which exercise it was
    expect(rec.session.guided).toBeUndefined();
    expect(medRecords(at, 300, at + 300e3, 'box').session).toMatchObject({ art: 'guided', guided: 'box' });
  });
});
