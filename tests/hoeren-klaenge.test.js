// Bereich: Kochen und Alltag
// Hören › Übungen: Ruhe-Klänge (klaenge.js) und eigene Atemübung (atem.js), Noah 20.12.2026 «5a».
import { describe, it, expect } from 'vitest';
import { SOUNDS, CALM_MINUTES, CALM_DEFAULT, calmMinutes, soundItem, isCalm, soundOf } from '../src/lib/hoeren/klaenge.js';
import { breathsOf, withBreath, withoutBreath, copyOf, asExercise, ownOf, rhythmOf, minutesOf, roundOf, patternOf, newId, BREATHS_MAX, OWN_PREFIX } from '../src/lib/hoeren/atem.js';
import { stateOf } from '../src/lib/hoeren/hoeren.js';
import { stepsOf, secondsOf } from '../src/lib/hoeren/uebungen.js';
import { lastFrom } from '../src/lib/hoeren/player.js';

describe('Ruhe-Klaenge', () => {
  it('jeder Klang hat eine https-Adresse beim Internet Archive und eine eigene Kennung', () => {
    expect(SOUNDS.length).toBeGreaterThanOrEqual(3);
    expect(new Set(SOUNDS.map((s) => s.id)).size).toBe(SOUNDS.length);
    for (const s of SOUNDS) expect(s.audio).toMatch(/^https:\/\/archive\.org\/download\/[\w-]+\/\S+\.mp3$/);
  });
  it('ein Klang wird zu einem endlosen Player-Eintrag', () => {
    const e = soundItem(soundOf('regen'), (x) => `de:${x}`);
    expect(e).toMatchObject({ id: 'klang-regen', loop: true, title: 'de:Rain on the tent', show: 'de:Calm sound' });
    expect(e.link).toBe('https://archive.org/details/relaxingrainsounds');
    expect(isCalm(e)).toBe(true);
    expect(isCalm({ id: 'klang-x' })).toBe(false);
    expect(isCalm({ id: '123', loop: true })).toBe(false);
  });
  it('die Laenge kommt nur aus der Liste, sonst 30 min', () => {
    expect(CALM_MINUTES).toContain(0);
    expect(calmMinutes(60)).toBe(60);
    expect(calmMinutes('15')).toBe(15);
    expect(calmMinutes(0)).toBe(0);
    expect(calmMinutes(7)).toBe(CALM_DEFAULT);
    expect(calmMinutes(undefined)).toBe(CALM_DEFAULT);
  });
  it('ein Klang merkt sich keine Stelle', () => {
    const x = lastFrom(soundItem(SOUNDS[0]), 1000, 120, 600);
    expect(x.e.loop).toBe(true);
    expect(x.t).toBeUndefined();
  });
});

describe('Eigene Atemuebung', () => {
  it('Rhythmus und Minuten bleiben in den Grenzen', () => {
    expect(rhythmOf([1, -3, 40, 'x'])).toEqual([2, 0, 12, 0]);
    expect(rhythmOf(null)).toEqual([4, 2, 6, 0]);
    expect(minutesOf(0)).toBe(1);
    expect(minutesOf(99)).toBe(30);
    expect(roundOf([4, 2, 6, 0])).toBe(12);
    expect(patternOf([5, 0, 7, 0])).toBe('5 · 0 · 7 · 0');
  });
  it('breathsOf laesst nur gueltige Zeilen durch und kommt in den Zustand von Hoeren', () => {
    const raw = { breaths: [{ id: 'eigen-a1', name: '  Vor dem Rennen ', breath: [5, 0, 7, 0], min: 5 }, { id: 'eigen-a1', name: 'Doppel' }, { id: 'box', name: 'fremd' }, { id: 'eigen-b2', name: '' }] };
    expect(breathsOf(raw).breaths).toEqual([{ id: 'eigen-a1', name: 'Vor dem Rennen', breath: [5, 0, 7, 0], min: 5 }]);
    expect(stateOf(raw).breaths).toHaveLength(1);
    expect(stateOf(null).breaths).toEqual([]);
  });
  it('hinzufuegen, aendern, kopieren, loeschen', () => {
    let st = stateOf({});
    st = withBreath(st, { name: 'Ruhig', breath: [4, 4, 8, 0], min: 10 });
    expect(st.breaths).toHaveLength(1);
    const id = st.breaths[0].id;
    expect(id.startsWith(OWN_PREFIX)).toBe(true);
    st = withBreath(st, { id, name: 'Ganz ruhig', breath: [4, 4, 8, 2], min: 5 });
    expect(st.breaths).toEqual([{ id, name: 'Ganz ruhig', breath: [4, 4, 8, 2], min: 5 }]);
    expect(withBreath(st, { name: '   ' })).toBe(st);
    const c = copyOf(st.breaths[0], st.breaths, () => '(Kopie)');
    expect(c.id).not.toBe(id);
    expect(c.name).toBe('Ganz ruhig (Kopie)');
    st = withBreath(st, c);
    expect(st.breaths).toHaveLength(2);
    st = withoutBreath(st, id);
    expect(st.breaths.map((x) => x.name)).toEqual(['Ganz ruhig (Kopie)']);
  });
  it('hoechstens BREATHS_MAX, ids eindeutig', () => {
    let st = stateOf({});
    for (let i = 0; i < BREATHS_MAX + 3; i++) st = withBreath(st, { name: `U${i}`, breath: [4, 0, 4, 0], min: 3 });
    expect(st.breaths).toHaveLength(BREATHS_MAX);
    expect(new Set(st.breaths.map((x) => x.id)).size).toBe(BREATHS_MAX);
    expect(newId([{ id: 'eigen-0' }], 0)).toBe('eigen-1');
  });
  it('als Uebung laeuft sie wie eine Atemuebung des Geraets', () => {
    const b = { id: 'eigen-x1', name: 'Vor dem Rennen', breath: [5, 0, 7, 0], min: 2 };
    const ex = asExercise(b);
    expect(ex).toMatchObject({ kind: 'breath', own: true, name: 'Vor dem Rennen', for: '5 · 0 · 7 · 0', min: 2 });
    const steps = stepsOf(ex);
    expect(steps.filter((s) => s.phase === 'hold')).toHaveLength(0);
    expect(steps.filter((s) => s.phase === 'in').every((s) => s.sec === 5)).toBe(true);
    expect(secondsOf(ex)).toBeLessThanOrEqual(2 * 60 + 12 + 8);
    expect(ownOf({ breaths: [b] }, 'eigen-x1')?.name).toBe('Vor dem Rennen');
    expect(ownOf({ breaths: [b] }, 'box')).toBeNull();
  });
});
