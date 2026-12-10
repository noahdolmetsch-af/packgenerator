// Bereich: Training, Woche und Challenge
// «Wohin gehen die Haken?» (Noah «2a» 10.12.2026): the ticks of a sport under «Deleted, history kept» move to a sport that
// exists, with a full Undo. Fictional data only.
import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { mergeGone, undoMergeGone, goneTicks, sameNameTarget } from '../src/lib/flow/zusammen.js';
import { GONE_KEY } from '../src/lib/flowdb.js';
import { USUAL_KEY } from '../src/lib/flow/usualmin.js';

async function seed(name) {
  const db = createDb(name);
  await db.flowActs.bulkPut([
    { id: 'gym', name: 'Gym', order: 0, goals: [{ n: 2, days: 7 }] },
    { id: 'yoga', name: 'Yoga', order: 1 },
  ]);
  await db.settings.put({ key: GONE_KEY, value: [{ id: 'old', name: 'Krafttraining', ring: 'move', goneAt: '2026-11-01T10:00:00.000Z' }, { id: 'none', name: 'Leer', ring: 'move', goneAt: '2026-11-02T10:00:00.000Z' }] });
  await db.flowLog.bulkPut([
    { id: 'l1', actId: 'old', day: '2026-11-28', at: '2026-11-28T07:00:00.000Z', n: 1 },
    { id: 'l2', actId: 'old', day: '2026-11-30', at: '2026-11-30T07:00:00.000Z', n: 1, min: 40 },
    { id: 'l3', actId: 'gym', day: '2026-11-30', at: '2026-11-30T18:00:00.000Z', n: 1 },
  ]);
  await db.flowSessions.put({ id: 'l2', actId: 'old', day: '2026-11-30', min: 40, marks: [] });
  await db.settings.put({ key: USUAL_KEY, value: { old: 45 } });
  return db;
}

describe('moving the ticks of a deleted sport', () => {
  it('counts the ticks each deleted sport still has', async () => {
    const db = await seed('hv-1');
    expect(await goneTicks(db, ['old', 'none'])).toEqual({ old: 2, none: 0 });
  });

  it('moves ticks and details to the chosen sport and takes the sport out of «Deleted»', async () => {
    const db = await seed('hv-2');
    const saved = await mergeGone(db, 'old', 'gym');
    expect(saved).toBeTruthy();
    const log = await db.flowLog.toArray();
    expect(log.map((e) => e.actId).sort()).toEqual(['gym', 'gym', 'gym']);
    expect((await db.flowSessions.get('l2')).actId).toBe('gym');
    expect((await db.settings.get(GONE_KEY)).value.map((x) => x.id)).toEqual(['none']);
    expect(await db.flowActs.get('old')).toBeUndefined();
    expect((await db.flowActs.get('gym')).goals).toEqual([{ n: 2, days: 7 }]);
    expect((await db.settings.get(USUAL_KEY)).value).toEqual({ gym: 45 });
  });

  it('Undo puts every row back exactly as it was', async () => {
    const db = await seed('hv-3');
    const before = { log: await db.flowLog.toArray(), gone: (await db.settings.get(GONE_KEY)).value, usual: (await db.settings.get(USUAL_KEY)).value };
    const saved = await mergeGone(db, 'old', 'gym');
    await undoMergeGone(db, saved);
    expect((await db.flowLog.toArray()).sort((a, b) => a.id.localeCompare(b.id))).toEqual(before.log.sort((a, b) => a.id.localeCompare(b.id)));
    expect((await db.settings.get(GONE_KEY)).value).toEqual(before.gone);
    expect((await db.settings.get(USUAL_KEY)).value).toEqual(before.usual);
    expect(await db.flowActs.get('old')).toBeUndefined();
    expect((await db.flowSessions.get('l2')).actId).toBe('old');
  });

  it('does nothing for an unknown sport, a missing target or the same id', async () => {
    const db = await seed('hv-4');
    expect(await mergeGone(db, 'nope', 'gym')).toBeNull();
    expect(await mergeGone(db, 'old', 'nope')).toBeNull();
    expect(await mergeGone(db, 'old', 'old')).toBeNull();
    expect((await db.flowLog.toArray()).filter((e) => e.actId === 'old')).toHaveLength(2);
    expect((await db.settings.get(GONE_KEY)).value).toHaveLength(2);
    expect(await db.flowActs.get('old')).toBeUndefined();
  });

  it('suggests the sport with the same name', () => {
    expect(sameNameTarget({ id: 'x', name: 'Zähne putzen' }, [{ id: 'a', name: 'Yoga' }, { id: 'b', name: 'Zähneputzen' }])).toBe('b');
    expect(sameNameTarget({ id: 'x', name: 'Früh aufstehen 2' }, [{ id: 'a', name: 'Yoga' }])).toBe('');
  });
});
