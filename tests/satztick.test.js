// Bereich: Suche und Finden
// «Abhaken in einem Satz» (Noah 10.12.2026): ein Satz wird mehrere Haken mit Minuten. Erfundene Aktivitaeten.
import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import { minutesIn, actIn, ticksOf } from '../src/lib/suche/satztick.js';
import { actionOf, actionLabel, runActions } from '../src/lib/suche/act.js';
import { db } from '../src/lib/db.js';

const TODAY = '2026-12-10';
const ACTS = [
  { id: 'a-gym', names: ['Gym'] },
  { id: 'a-sauna', names: ['Sauna'] },
  { id: 'a-cold', names: ['Kaltwasser', 'Cold water'] },
  { id: 'a-kraft', names: ['Kraft und Ausdauer'] },
];

describe('minutes', () => {
  it('the ways people say them', () => {
    expect(minutesIn('30 Min Gym')).toEqual({ min: 30, rest: 'Gym' });
    expect(minutesIn('Gym 45 minuten')).toEqual({ min: 45, rest: 'Gym' });
    expect(minutesIn('1,5 h Gym').min).toBe(90);
    expect(minutesIn('1h30 Gym').min).toBe(90);
    expect(minutesIn('eine halbe Stunde Sauna')).toEqual({ min: 30, rest: 'Sauna' });
    expect(minutesIn('anderthalb Stunden Gym').min).toBe(90);
    expect(minutesIn('Sauna')).toEqual({ min: null, rest: 'Sauna' });
    expect(minutesIn('9999 min Gym').min).toBe(600);
  });
});

describe('which activity', () => {
  it('whole name, a name inside, a start of a name', () => {
    expect(actIn('Gym', ACTS)).toBe('a-gym');
    expect(actIn('im Gym', ACTS)).toBe('a-gym');
    expect(actIn('cold water', ACTS)).toBe('a-cold');
    expect(actIn('Kalt', ACTS)).toBe('a-cold');
    expect(actIn('Kraft', ACTS)).toBe('a-kraft');
    expect(actIn('Yoga', ACTS)).toBeNull();
    expect(actIn('', ACTS)).toBeNull();
  });
});

describe('the sentence', () => {
  it('the sentence of the idea: three ticks, minutes only where said', () => {
    expect(ticksOf('30 Min Gym, danach Sauna und Kaltwasser', ACTS, TODAY)).toEqual({
      kind: 'ticks',
      day: TODAY,
      rows: [{ actId: 'a-gym', min: 30 }, { actId: 'a-sauna', min: null }, { actId: 'a-cold', min: null }],
      unknown: [],
    });
  });
  it('a name with «und» stays one name', () => {
    expect(ticksOf('1h30 Kraft und Ausdauer', ACTS, TODAY).rows).toEqual([{ actId: 'a-kraft', min: 90 }]);
  });
  it('yesterday, and a part that is not an activity is shown, not guessed', () => {
    expect(ticksOf('gestern 20 Min Gym und Yoga', ACTS, TODAY)).toEqual({ kind: 'ticks', day: '2026-12-09', rows: [{ actId: 'a-gym', min: 20 }], unknown: ['Yoga'] });
  });
  it('a plain search word stays a search', () => {
    expect(ticksOf('Sauna', ACTS, TODAY)).toBeNull();
    expect(ticksOf('Sauna und Kaltwasser', ACTS, TODAY)).toBeNull();
    expect(ticksOf('heute Sauna', ACTS, TODAY)).not.toBeNull();
    expect(ticksOf('Plane 3 Tage Gravel', ACTS, TODAY)).toBeNull();
    expect(ticksOf('30 Min Yoga', ACTS, TODAY)).toBeNull(); // nothing of the person's
    expect(ticksOf('30 Min Gym', [], TODAY)).toBeNull();
  });
});

describe('in the search: preview, write, one Undo', () => {
  const acts = [
    { id: 'a-gym', name: 'Gym', ring: 'move', goals: [], perTap: 1 },
    { id: 'a-sauna', name: 'Sauna', ring: 'rest', goals: [], perTap: 1 },
    { id: 'a-paused', name: 'Yoga', paused: true },
  ];
  it('the action names the activities and the minutes', () => {
    const a = actionOf('30 Min Gym und Sauna', { today: TODAY, acts });
    expect(a).toMatchObject({ kind: 'ticks', writes: true, rows: [{ actId: 'a-gym', min: 30, name: 'Gym' }, { actId: 'a-sauna', min: null, name: 'Sauna' }] });
    expect(actionLabel(a, TODAY)).toBe('Tick today: Gym 30 min · Sauna');
    expect(actionOf('30 Min Yoga', { today: TODAY, acts })).toBeNull(); // a paused activity is not offered
    expect(actionOf('Gewicht 72', { today: TODAY, acts })).toMatchObject({ kind: 'value' });
  });
  it('writes one tick each (the minutes where said) and Undo takes them all back', async () => {
    const a = actionOf('30 Min Gym und Sauna', { today: TODAY, acts });
    const r = await runActions([a], { today: TODAY, acts, bikes: [], trips: [] });
    const rows = await db.flowLog.toArray();
    expect(rows.map((e) => [e.actId, e.day, e.min ?? null]).sort()).toEqual([['a-gym', TODAY, 30], ['a-sauna', TODAY, null]]);
    expect(r.lines).toEqual(['Tick today: Gym 30 min · Sauna']);
    await r.undo();
    expect(await db.flowLog.count()).toBe(0);
  });
});
