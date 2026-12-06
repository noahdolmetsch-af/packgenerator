// Bereich: Heute
// «Tempo» (Noah «1a-5a» 05.12.2026, Thread «App doppelt so schnell machen»): the big tables are read once for everybody who asks
// within a moment (src/lib/sharedread.js). A save, a delete or a clear ends the sharing at once; each caller gets its own array.
// Fictional data only.
import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { readAll, resetShared, SHARED_TABLES } from '../src/lib/sharedread.js';

let db;
let reads;
beforeEach(async () => {
  db = createDb(`shared-${Math.random()}`);
  reads = 0;
  // counts the whole-table reads of kmBook that reach the database (a limit(1) read is the cheap registration, not a copy)
  db.use({
    stack: 'dbcore',
    name: 'count-reads',
    create: (down) => ({
      ...down,
      table(name) {
        const t = down.table(name);
        if (name !== 'kmBook') return t;
        return {
          ...t,
          query(req) {
            if (!req.limit || req.limit > 1) reads++;
            return t.query(req);
          },
        };
      },
    }),
  });
  await db.open();
});

const entry = (i) => ({ id: `e${i}`, bikeId: 'b1', date: '2026-11-0' + (1 + (i % 9)), km: 10 + i, kind: 'ride' });

describe('readAll: one read for everybody', () => {
  it('only the big tables are shared; the list is part of the module', () => {
    expect(SHARED_TABLES).toEqual(expect.arrayContaining(['kmBook', 'healthDays', 'flowLog', 'trips', 'visits']));
  });

  it('five questions at once read the table once and get the same rows', async () => {
    await db.kmBook.bulkPut([entry(1), entry(2), entry(3)]);
    const all = await Promise.all([1, 2, 3, 4, 5].map(() => readAll(db, 'kmBook')));
    expect(reads).toBe(1);
    for (const rows of all) expect(rows.map((r) => r.id).sort()).toEqual(['e1', 'e2', 'e3']);
  });

  it('each caller gets its own array: a sort or a push stays its own', async () => {
    await db.kmBook.bulkPut([entry(1), entry(2)]);
    const a = await readAll(db, 'kmBook');
    a.reverse();
    a.push({ id: 'zz' });
    const b = await readAll(db, 'kmBook');
    expect(b.map((r) => r.id).sort()).toEqual(['e1', 'e2']);
  });

  it('a save ends the sharing at once: the next question sees it', async () => {
    await db.kmBook.put(entry(1));
    expect((await readAll(db, 'kmBook')).length).toBe(1);
    await db.kmBook.put(entry(2));
    expect((await readAll(db, 'kmBook')).length).toBe(2);
    await db.kmBook.delete('e1');
    expect((await readAll(db, 'kmBook')).map((r) => r.id)).toEqual(['e2']);
    await db.kmBook.clear();
    expect(await readAll(db, 'kmBook')).toEqual([]);
  });

  it('a save during a read: nobody gets the rows from before the save afterwards', async () => {
    await db.kmBook.put(entry(1));
    const early = readAll(db, 'kmBook');
    await db.kmBook.put(entry(2));
    await early;
    expect((await readAll(db, 'kmBook')).length).toBe(2);
  });

  it('after SHARE_MS the next question reads again', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout'] });
    try {
      await db.kmBook.put(entry(1));
      await readAll(db, 'kmBook');
      await readAll(db, 'kmBook');
      expect(reads).toBe(1);
      await vi.advanceTimersByTimeAsync(8100);
      await readAll(db, 'kmBook');
      expect(reads).toBe(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it('a table that is not shared is read on its own', async () => {
    await db.bikes.put({ id: 'b1', name: 'Test bike' });
    expect((await readAll(db, 'bikes')).length).toBe(1);
    await db.bikes.put({ id: 'b2', name: 'Other' });
    expect((await readAll(db, 'bikes')).length).toBe(2);
  });

  it('inside a writing transaction the rows are its own (unsaved ones included)', async () => {
    await db.kmBook.put(entry(1));
    await readAll(db, 'kmBook');
    const seen = await db.transaction('rw', db.kmBook, async () => {
      await db.kmBook.put(entry(2));
      return (await readAll(db, 'kmBook')).length;
    });
    expect(seen).toBe(2);
  });

  it('a liveQuery on it runs again after a save', async () => {
    await db.kmBook.put(entry(1));
    const seen = [];
    const sub = Dexie.liveQuery(() => readAll(db, 'kmBook')).subscribe((rows) => seen.push(rows.length));
    await vi.waitFor(() => expect(seen).toEqual([1]));
    await db.kmBook.put(entry(2));
    await vi.waitFor(() => expect(seen.at(-1)).toBe(2));
    sub.unsubscribe();
  });

  it('a liveQuery on it runs again when a row that is not the first one is changed', async () => {
    await db.kmBook.bulkPut([entry(1), entry(2), entry(3)]);
    await readAll(db, 'kmBook'); // somebody else read it first: the liveQuery gets the shared rows and only its own registration
    const seen = [];
    const sub = Dexie.liveQuery(() => readAll(db, 'kmBook')).subscribe((rows) => seen.push(rows.find((r) => r.id === 'e3')?.km));
    await vi.waitFor(() => expect(seen).toEqual([13]));
    await db.kmBook.update('e3', { km: 99 });
    await vi.waitFor(() => expect(seen.at(-1)).toBe(99));
    sub.unsubscribe();
  });

  it('forgetting a database starts fresh', async () => {
    await db.kmBook.put(entry(1));
    await readAll(db, 'kmBook');
    resetShared(db);
    await readAll(db, 'kmBook');
    expect(reads).toBe(2);
  });
});
