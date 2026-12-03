// Bereich: Training, Woche und Challenge
// «Indoor-Velo» (Noah 01.12.2026 «zwift und spinning aus health sollen beide zu indoor-velo», «a», «einverstanden» zum Namen): a «Bike» ride of the watch
// without a distance counts for Indoor-Velo, and a workout of the watch is called like the activity it counts for. Fictional data only.
import { describe, it, expect } from 'vitest';
import { typeOf, suggestions } from '../src/lib/flow/fitbittraining.js';
import { triage, withBuiltin } from '../src/lib/flow/fitbitauto.js';
import { watchTitle } from '../src/lib/flow/uhrkurve.js';

const de = (a) => a.nameDe || a.name;
const act = (id, name, nameDe) => ({ id, name, nameDe, icon: 'heart', ring: 'move', order: 0 });
const mine = [act('spin', 'Indoor cycling', 'Indoor-Velo'), act('bike', 'Bike', 'Velo'), act('gym', 'Gym', 'Gym'), act('tennis', 'Tennis', 'Tennis')];

describe('a ride of the watch without a distance is a ride indoors', () => {
  it('«Radfahren» without km → indoor bike; with km → bike; «im Freien» stays outdoors', () => {
    expect(typeOf({ name: 'Radfahren' }).key).toBe('indoorbike');
    expect(typeOf({ name: 'Radfahren', km: 0 }).key).toBe('indoorbike');
    expect(typeOf({ name: 'Radfahren', km: 0.02 }).key).toBe('indoorbike'); // rounds to 0.0 km
    expect(typeOf({ name: 'Radfahren', km: 16.39 }).key).toBe('bike');
    expect(typeOf({ name: 'Radfahren im Freien' }).key).toBe('outdoorbike');
    expect(typeOf({ name: 'Spinning' }).key).toBe('spinning');
    expect(typeOf({ type: 'BIKING', name: '' }).key).toBe('indoorbike');
  });
  it('it counts by itself for Indoor-Velo, a ride with a distance for Velo', () => {
    const health = [{ date: '2026-12-01', exercises: [
      { type: 'BIKING', name: 'Radfahren', start: '08:00', end: '09:00', min: 60 },
      { type: 'BIKING', name: 'Radfahren', start: '12:00', end: '14:00', min: 120, km: 40 },
    ] }];
    const list = suggestions({ health, acts: mine, today: '2026-12-01' });
    const { auto } = triage(list, withBuiltin({}), mine, { saved: {}, from: null });
    expect(auto.map((s) => [s.start, s.actId])).toEqual(expect.arrayContaining([['08:00', 'spin'], ['12:00', 'bike']]));
  });
});

describe('a workout of the watch is called like the activity it counts for', () => {
  it('Spinning and Zwift-like rides → «Indoor-Velo», the word of the watch stays small', () => {
    expect(watchTitle({ name: 'Spinning' }, mine, de)).toEqual({ title: 'Indoor-Velo', sub: 'Spinning' });
    expect(watchTitle({ name: 'Radfahren', type: 'BIKING' }, mine, de)).toEqual({ title: 'Indoor-Velo', sub: 'Radfahren' });
  });
  it('«Sport» of the watch is the gym; the same word needs no second line', () => {
    expect(watchTitle({ name: 'Sport' }, mine, de)).toEqual({ title: 'Gym', sub: 'Sport' });
    expect(watchTitle({ name: 'Tennis' }, mine, de)).toEqual({ title: 'Tennis', sub: '' });
  });
  it('without an activity the word of the watch is the title; without any word the type', () => {
    expect(watchTitle({ name: 'Pilates' }, mine, de)).toEqual({ title: 'Pilates', sub: '' });
    expect(watchTitle({ name: '', type: 'ICE_HOCKEY' }, [], de, 'Workout')).toEqual({ title: 'Ice hockey', sub: '' });
    expect(watchTitle({}, [], de, 'Workout')).toEqual({ title: 'Workout', sub: '' });
  });
});
