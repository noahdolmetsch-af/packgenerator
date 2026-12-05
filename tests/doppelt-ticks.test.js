// Bereich: Auswerten und Analyse
// «Doppelte zusammenfassen» (Noah 05.12.2026 «2a»): the same sport ticked twice within a few minutes is ONE unit; «Trennen» undoes it.
// Fictional data; the times are in the style of the real double taps (seconds apart, a minute apart).
import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { einheiten } from '../src/lib/flow/einheiten.js';
import { fasseZusammen, zusIds } from '../src/lib/flow/doppelt-ticks.js';
import { trenneTicks } from '../src/lib/flow/trennen.js';
import { normAct } from '../src/lib/flow.js';

const acts = [
  { id: 'tennis', name: 'Tennis', ring: 'move' },
  { id: 'spin', name: 'Indoor cycling', ring: 'move' },
  { id: 'teeth', name: 'Teeth', ring: 'everyday' },
  { id: 'push', name: 'Push-ups', ring: 'move', perTap: 10 },
  { id: 'med', name: 'Meditation', ring: 'mind' },
];
const actOf = new Map(acts.map((a) => [a.id, normAct(a)]));
const tick = (id, actId, at, extra = {}) => ({ id, actId, day: at.slice(0, 10), at, ...extra });

describe('doppelt-ticks: same sport within a few minutes is one unit', () => {
  it('two taps seconds apart are one tick', () => {
    const out = fasseZusammen([tick('a', 'tennis', '2026-11-10T13:35:36.655Z'), tick('b', 'tennis', '2026-11-10T13:35:40.581Z')], actOf);
    expect(out).toHaveLength(1);
    expect(out[0].id).toBe('a');
    expect(zusIds(out[0])).toEqual(['a', 'b']);
  });
  it('a tick without time takes the time of the other', () => {
    const out = fasseZusammen([tick('a', 'spin', '2026-12-01T12:32:52.979Z'), tick('b', 'spin', '2026-12-01T12:33:06.754Z', { min: 30 })], actOf);
    expect(out).toHaveLength(1);
    expect(out[0].min).toBe(30);
  });
  it('two measured pieces that follow each other add up; the same time twice, seconds apart, counts once', () => {
    const pieces = fasseZusammen([tick('a', 'spin', '2026-12-01T10:00:00Z', { min: 20 }), tick('b', 'spin', '2026-12-01T10:30:00Z', { min: 15 })], actOf);
    expect(pieces).toHaveLength(1);
    expect(pieces[0].min).toBe(35);
    const twin = fasseZusammen([tick('a', 'spin', '2026-12-01T10:00:00Z', { min: 30 }), tick('b', 'spin', '2026-12-01T10:00:20Z', { min: 30 })], actOf);
    expect(twin[0].min).toBe(30);
  });
  it('a gap over 15 minutes stays two sessions, another sport or another day too', () => {
    expect(fasseZusammen([tick('a', 'tennis', '2026-11-19T13:00:00Z', { min: 30 }), tick('b', 'tennis', '2026-11-19T14:00:00Z', { min: 30 })], actOf)).toHaveLength(2);
    expect(fasseZusammen([tick('a', 'tennis', '2026-11-19T13:00:00Z'), tick('b', 'spin', '2026-11-19T13:00:10Z')], actOf)).toHaveLength(2);
    expect(fasseZusammen([tick('a', 'tennis', '2026-11-19T13:00:00Z'), tick('b', 'tennis', '2026-11-20T13:00:10Z')], actOf)).toHaveLength(2);
  });
  it('counted amounts, «Alltag», timer sessions, Strava ticks and separated ticks are never merged', () => {
    const two = (actId, extra = {}, extra2 = extra) => fasseZusammen([tick('a', actId, '2026-11-10T13:00:00Z', extra), tick('b', actId, '2026-11-10T13:01:00Z', extra2)], actOf);
    expect(two('push')).toHaveLength(2);
    expect(two('teeth')).toHaveLength(2);
    expect(two('med', { via: 'timer', min: 10 })).toHaveLength(2);
    expect(two('tennis', { via: 'strava', stravaId: '1' }, { via: 'strava', stravaId: '2' })).toHaveLength(2);
    expect(two('tennis', {}, { apart: true })).toHaveLength(2);
  });
  it('einheiten() counts the merged ticks once and carries the ids for «Trennen»', () => {
    const log = [tick('a', 'tennis', '2026-11-10T13:35:36.655Z'), tick('b', 'tennis', '2026-11-10T13:35:40.581Z'), tick('c', 'tennis', '2026-11-12T13:00:00Z')];
    const units = einheiten({ log, acts, activities: [] });
    expect(units).toHaveLength(2);
    expect(units.find((u) => u.id === 'a').zus).toEqual(['b']);
  });
  it('«Trennen» marks every tick; the units are two again; Undo merges them again', async () => {
    const db = createDb('doppelt-test');
    const log = [tick('a', 'tennis', '2026-11-10T13:35:36.655Z'), tick('b', 'tennis', '2026-11-10T13:35:40.581Z')];
    await db.flowLog.bulkPut(log);
    const undo = await trenneTicks(db, ['a', 'b']);
    const apart = await db.flowLog.toArray();
    expect(apart.every((e) => e.apart)).toBe(true);
    expect(einheiten({ log: apart, acts, activities: [] })).toHaveLength(2);
    await undo();
    const back = await db.flowLog.toArray();
    expect(back.some((e) => 'apart' in e)).toBe(false);
    expect(einheiten({ log: back, acts, activities: [] })).toHaveLength(1);
  });
});
