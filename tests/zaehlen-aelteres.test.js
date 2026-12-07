// Bereich: Auswerten und Analyse
// «Ältere eindeutige Trainings einmalig zählen» (Noah 06.12.2026, Karte «a: einmalig selbst zählen»): the clear workouts of the days before the first day
// count once by themselves; doubts stay asked about; it runs once; Undo and the later «Take them back» work. Fictional workouts only.
import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { readZaehlen } from '../src/lib/flow/zaehlenlese.js';
import { pending, countOlder, undoOlder, autoZaehlen, OLDER_KEY } from '../src/lib/flow/fitbitauto.js';
import { HANDLED_KEY } from '../src/lib/flow/fitbittraining.js';

const TODAY = '2026-11-30';
const ACTS = [
  { id: 'gym', name: 'Gym', icon: 'pushup', ring: 'move', order: 0, goals: [] },
  { id: 'tennis', name: 'Tennis', icon: 'tennis', ring: 'move', order: 1, goals: [] },
];
const sport = (date, min, start = '18:00', name = 'Sport') => ({ date, exercises: [{ type: 'OTHER', name, start, end: '19:00', min }] });

async function seed(name, health) {
  const db = createDb(name);
  await db.flowActs.bulkPut(ACTS);
  await db.healthDays.bulkPut(health);
  return db;
}

describe('countOlder', () => {
  it('counts the clear older workouts once, by sport; a doubt and the newer ones stay out', async () => {
    const db = await seed('ao-1', [sport('2026-11-05', 50), sport('2026-11-10', 60, '18:00', 'Tennis'), sport('2026-11-12', 6), sport('2026-11-29', 45)]);
    await autoZaehlen(db, TODAY); // the first day: 23 November; the 29th counts by itself
    const d = await readZaehlen(db, TODAY);
    expect(pending(d, TODAY).older.length).toBe(2);
    const r = await countOlder(db, TODAY, d);
    expect(r.n).toBe(2);
    expect(r.groups.map((g) => `${g.actId}:${g.n}`).sort()).toEqual(['gym:1', 'tennis:1']);
    const log = await db.flowLog.toArray();
    expect(log.map((e) => e.day).sort()).toEqual(['2026-11-05', '2026-11-10', '2026-11-29']);
    expect(log.every((e) => e.auto === true && e.via === 'fitbit')).toBe(true);
    // only the doubt (6 minutes) is asked about now
    const p = pending(await readZaehlen(db, TODAY), TODAY);
    expect(p.older.length).toBe(0);
    expect(p.doubts.map((s) => s.day)).toEqual(['2026-11-12']);
    expect((await db.settings.get(OLDER_KEY)).value).toMatchObject({ day: TODAY, n: 2 });
  });
  it('runs once: a second call, also at the same moment, writes nothing', async () => {
    const db = await seed('ao-2', [sport('2026-11-05', 50), sport('2026-11-29', 45)]);
    await autoZaehlen(db, TODAY);
    const d = await readZaehlen(db, TODAY);
    const [a, b] = await Promise.all([countOlder(db, TODAY, d), countOlder(db, TODAY, d)]);
    expect([a, b].filter(Boolean).length).toBe(1);
    expect(await countOlder(db, TODAY, await readZaehlen(db, TODAY))).toBe(null);
    expect(await db.flowLog.count()).toBe(2);
  });
  it('needs the first day (the counting by itself has not started without it) and does nothing without workouts', async () => {
    const db = await seed('ao-3', [sport('2026-11-05', 50)]);
    expect(await countOlder(db, TODAY, await readZaehlen(db, TODAY))).toBe(null); // no first day yet
    expect(await db.settings.get(OLDER_KEY)).toBeUndefined();
    await autoZaehlen(db, TODAY);
    const none = await seed('ao-4', [sport('2026-11-29', 45)]);
    await autoZaehlen(none, TODAY);
    expect(await countOlder(none, TODAY, await readZaehlen(none, TODAY))).toBe(null);
    expect((await none.settings.get(OLDER_KEY)).value.n).toBe(0); // decided: nothing was older, it does not run again
  });
  it('Undo gives the ids back to the card; «Take them back» later leaves them out', async () => {
    const db = await seed('ao-5', [sport('2026-11-05', 50), sport('2026-11-06', 50, '09:00')]);
    await autoZaehlen(db, TODAY);
    const r = await countOlder(db, TODAY, await readZaehlen(db, TODAY));
    await undoOlder(db, r.entries.map((e) => e.id), r.before);
    expect(await db.flowLog.count()).toBe(0);
    expect(pending(await readZaehlen(db, TODAY), TODAY).older.length).toBe(2); // asked about again, once only the card
    expect(await countOlder(db, TODAY, await readZaehlen(db, TODAY))).toBe(null); // not counted again by itself
    // the later take-back: ticks go, the ids stay handled (not asked again)
    const db2 = await seed('ao-6', [sport('2026-11-05', 50)]);
    await autoZaehlen(db2, TODAY);
    const r2 = await countOlder(db2, TODAY, await readZaehlen(db2, TODAY));
    await undoOlder(db2, r2.entries.map((e) => e.id));
    expect(await db2.flowLog.count()).toBe(0);
    expect(pending(await readZaehlen(db2, TODAY), TODAY).older.length).toBe(0);
    expect((await db2.settings.get(HANDLED_KEY)).value.length).toBe(1);
  });
});

describe('autoCounted', () => {
  const e = (id, actId, day, extra = {}) => ({ id, actId, day, at: `${day}T18:00:00+02:00`, n: 1, via: 'fitbit', auto: true, ...extra });
  it('takes only the ticks the watch counted by itself, in the span, grouped by sport with the most first', async () => {
    const { autoCounted } = await import('../src/lib/flow/fitbitauto.js');
    const log = [e('a', 'gym', '2026-11-30'), e('b', 'gym', '2026-12-02'), e('c', 'tennis', '2026-12-01'), e('d', 'gym', '2026-11-29'), e('f', 'gym', '2026-12-03', { auto: false }), e('g', 'gym', '2026-12-04', { via: 'strava' }), e('h', 'gym', '2026-12-07')];
    const r = autoCounted(log, '2026-11-30', '2026-12-06');
    expect(r.n).toBe(3);
    expect(r.rows.map((x) => x.id)).toEqual(['b', 'c', 'a']);
    expect(r.groups).toEqual([{ actId: 'gym', n: 2 }, { actId: 'tennis', n: 1 }]);
    expect(autoCounted([], '2026-11-30', '2026-12-06').n).toBe(0);
  });
});
