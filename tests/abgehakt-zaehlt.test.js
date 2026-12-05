// Bereich: Training, Woche und Challenge
import { describe, it, expect } from 'vitest';
import { handTicks } from '../src/lib/training/abgehakt.js';
import { weekNumbers } from '../src/lib/training.js';

// «Abgehakt zählt mit» (Noah 05.12.2026 «1a 2b 3a»): fictional data only
const MON = '2026-11-30';
const units = [
  { id: 'tennis@1', type: 'tennis', d: 1, t: '18:00', mins: 60 },
  { id: 'gym@2', type: 'gym', d: 2, t: '08:00', mins: 50 },
  { id: 'med@1', type: 'med', d: 1, t: '06:45', mins: 10 },
  { id: 'bikeOut#1', type: 'bikeOut', d: 4, t: '10:00', mins: 100 },
];
const entry = (unit, day, min, at = `${day}T10:00:00.000Z`) => ({ id: `fl-${unit}-${at}`, actId: 'a1', day, at, n: 1, via: 'plan', unit, ...(min ? { min } : {}) });
const act = (id, day, type, extra = {}) => ({ id, day, kind: type === 'Ride' ? 'bike' : 'other', type, movingS: 3600, ...extra });
const run = (o) => handTicks({ units, monday: MON, done: {}, released: [], entries: [], acts: [], ...o });

describe('abgehakt zählt mit', () => {
  it('a tick with a duration and no recording counts the duration', () => {
    const r = run({ done: { 'tennis@1': '2026-12-01' }, entries: [entry('tennis@1', '2026-12-01', 80)] });
    expect(r.secs).toBe(80 * 60);
    expect(r.items.map((x) => x.id)).toEqual(['tennis@1']);
  });
  it('a recording of the same sport on the same day takes the place of the tick', () => {
    const r = run({ done: { 'tennis@1': '2026-12-01' }, entries: [entry('tennis@1', '2026-12-01', 80)], acts: [act('s1', '2026-12-01', 'Tennis')] });
    expect(r.secs).toBe(0);
  });
  it('a recording that comes later replaces the tick, and a missing one brings it back', () => {
    const base = { done: { 'tennis@1': '2026-12-01' }, entries: [entry('tennis@1', '2026-12-01', 80)] };
    expect(run(base).secs).toBe(4800);
    expect(run({ ...base, acts: [act('s1', '2026-12-01', 'Tennis')] }).secs).toBe(0);
    expect(run({ ...base, acts: [] }).secs).toBe(4800);
  });
  it('a recording of another sport or another day does not take the place', () => {
    const base = { done: { 'tennis@1': '2026-12-01' }, entries: [entry('tennis@1', '2026-12-01', 80)] };
    expect(run({ ...base, acts: [act('s1', '2026-12-01', 'Yoga')] }).secs).toBe(4800);
    expect(run({ ...base, acts: [act('s2', '2026-12-02', 'Tennis')] }).secs).toBe(4800);
  });
  it('a commute of the same kind does not take the place', () => {
    const base = { done: { 'bikeOut#1': '2026-12-04' }, entries: [entry('bikeOut#1', '2026-12-04', 90)] };
    expect(run({ ...base, acts: [act('r1', '2026-12-04', 'Ride', { commute: true })] }).secs).toBe(5400);
    expect(run({ ...base, acts: [act('r2', '2026-12-04', 'Ride')] }).secs).toBe(0);
  });
  it('a tick without a duration, without an entry, a small habit or a unit let go counts nothing', () => {
    expect(run({ done: { 'tennis@1': '2026-12-01' }, entries: [entry('tennis@1', '2026-12-01', null)] }).secs).toBe(0);
    expect(run({ done: { 'tennis@1': '2026-12-01' } }).secs).toBe(0);
    expect(run({ done: { 'med@1': '2026-12-01' }, entries: [entry('med@1', '2026-12-01', 10)] }).secs).toBe(0);
    expect(run({ done: { 'tennis@1': '2026-12-01' }, released: ['tennis@1'], entries: [entry('tennis@1', '2026-12-01', 80)] }).secs).toBe(0);
  });
  it('an entry of another week does not count, and the newest entry of a unit wins', () => {
    expect(run({ done: { 'gym@2': '2026-12-02' }, entries: [entry('gym@2', '2026-11-25', 50)] }).secs).toBe(0);
    const two = [entry('gym@2', '2026-12-02', 30, '2026-12-02T08:00:00.000Z'), entry('gym@2', '2026-12-02', 45, '2026-12-02T09:00:00.000Z')];
    expect(run({ done: { 'gym@2': '2026-12-02' }, entries: two }).secs).toBe(45 * 60);
  });
  it('the ticks of several units add up', () => {
    const r = run({ done: { 'tennis@1': '2026-12-01', 'gym@2': '2026-12-02' }, entries: [entry('tennis@1', '2026-12-01', 80), entry('gym@2', '2026-12-02', 40)] });
    expect(r.secs).toBe(120 * 60);
  });
});

describe('weekNumbers with ticks', () => {
  const acts = [{ id: 'x', day: '2026-12-03', movingS: 3600, hist: null }];
  it('adds the ticked seconds to the done seconds and says how much of it', () => {
    const w = weekNumbers(acts, [], MON, undefined, 4800);
    expect(w.secs).toBe(3600 + 4800);
    expect(w.hand).toBe(4800);
  });
  it('without ticks nothing changes', () => {
    const w = weekNumbers(acts, [], MON, undefined);
    expect(w.secs).toBe(3600);
    expect(w.hand ?? 0).toBe(0);
    expect(Object.keys(w)).toEqual(['zones', 'unknown', 'secs', 'planned']);
  });
});
