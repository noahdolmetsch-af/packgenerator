// Bereich: Training, Woche und Challenge
// «Zähneputzen ist nie Bewegung» (Noah 05.12.2026 «2a»): once, everyday care moves to the ring «Alltag», with Undo; moveLog never counts it.
import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { umzugPlan, ensureAlltagUmzug, undoAlltagUmzug, UMZUG_KEY } from '../src/lib/flow/alltag-umzug.js';
import { moveLog } from '../src/lib/weekcalc.js';

const acts = [
  { id: 'zaehne', name: 'Zähneputzen', ring: 'move', goals: [{ id: 'g', count: 1, days: 1 }] },
  { id: 'floss', name: 'Floss', nameDe: 'Zahnseide', ring: 'rest' },
  { id: 'gym', name: 'Gym', ring: 'move' },
  { id: 'bike', name: 'Cycling outdoors', nameDe: 'Velo draussen', ring: 'move' },
  { id: 'done', name: 'Brush teeth', ring: 'everyday' },
];

describe('Zähneputzen gehört zu Alltag', () => {
  it('plans only everyday care that is not yet in «Alltag»', () => {
    expect(umzugPlan(acts)).toEqual([{ id: 'zaehne', ring: 'move' }, { id: 'floss', ring: 'rest' }]);
  });
  it('also finds a name typed with a combining diaeresis', () => {
    expect(umzugPlan([{ id: 'x', name: 'Za\u0308hneputzen', ring: 'move' }])).toEqual([{ id: 'x', ring: 'move' }]);
  });
  it('moves once, keeps everything else, and Undo puts the old ring back', async () => {
    const db = createDb('umzug-test');
    await db.flowActs.bulkPut(acts);
    const moved = await ensureAlltagUmzug(db);
    expect(moved.map((m) => m.id).sort()).toEqual(['floss', 'zaehne']);
    expect((await db.flowActs.get('zaehne')).ring).toBe('everyday');
    expect((await db.flowActs.get('zaehne')).goals).toEqual(acts[0].goals);
    expect((await db.flowActs.get('gym')).ring).toBe('move');
    expect((await db.settings.get(UMZUG_KEY)).value).toBe(true);
    // a person who puts it back keeps that choice: nothing moves a second time
    await undoAlltagUmzug(db, moved);
    expect((await db.flowActs.get('zaehne')).ring).toBe('move');
    expect(await ensureAlltagUmzug(db)).toEqual([]);
    expect((await db.flowActs.get('zaehne')).ring).toBe('move');
  });
  it('waits while there are no activities yet', async () => {
    const db = createDb('umzug-leer');
    expect(await ensureAlltagUmzug(db)).toEqual([]);
    expect(await db.settings.get(UMZUG_KEY)).toBeUndefined();
  });
  it('moveLog leaves out «Alltag» even without a daily goal', () => {
    const log = [{ id: '1', actId: 'done', day: '2026-12-01' }, { id: '2', actId: 'gym', day: '2026-12-01' }];
    expect(moveLog(log, acts).map((e) => e.id)).toEqual(['2']);
  });
});
