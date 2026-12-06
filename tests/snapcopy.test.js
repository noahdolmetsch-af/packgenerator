// Bereich: Ich, Daten und Sicherung
// «Tempo» (Noah «1a-5a» 05.12.2026, Thread «App doppelt so schnell machen»): the copy before an update is made by a worker
// (src/lib/maintenance/snapcopy.js) and is the SAME record the main thread makes. Here the worker's functions run against
// fake-indexeddb; where the browser has no worker, the copy is made as before. Fictional data only.
import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import { createDb, DATA_TABLES, DEVICE_SETTINGS } from '../src/lib/db.js';
import { buildBackup, backupHeader, countRows } from '../src/lib/backup.js';
import { createSnapDb, takeSnapshot, listSnapshots, restoreSnapshot, snapshotOnStart } from '../src/lib/maintenance/snapshots.js';
import { copyAll } from '../src/lib/maintenance/snapcopy.js';

let db;
let sdb;
beforeEach(async () => {
  db = createDb(`snapcopy-${Math.random()}`);
  await db.open();
  sdb = createSnapDb(`snapcopy-snaps-${Math.random()}`);
  await db.items.bulkPut([{ id: 'EL01', name: 'Jacket', ownership: 'own' }, { id: 'EL02', name: 'Stove', ownership: 'own' }]);
  await db.kmBook.bulkPut([{ id: 'k1', bikeId: 'b1', date: '2026-11-01', km: 20, kind: 'ride' }]);
  await db.settings.bulkPut([{ key: 'userName', value: 'Test' }, { key: DEVICE_SETTINGS[0], value: 'stays on this device' }]);
  await db.activities.put({ id: 'a1', day: '2026-11-02', kind: 'bike', km: 40, ser: { t: [1, 2, 3] } });
});

const job = () => ({ dbName: db.name, snapName: sdb.name, tables: DATA_TABLES, deviceSettings: DEVICE_SETTINGS, entry: { at: '2026-12-05T10:00:00.000Z', version: '0.1.0', to: '0.2.0', kind: 'update' } });

describe('the worker copy', () => {
  it('writes the same data as the main thread would (without the device-only settings)', async () => {
    await sdb.open();
    const { id, rows } = await copyAll(job(), () => backupHeader(db));
    const rec = await sdb.snaps.get(id);
    const mine = await buildBackup(db);
    expect(rec.data.tables).toEqual(mine.tables);
    expect(rec.data).toMatchObject({ app: mine.app, schemaVersion: mine.schemaVersion });
    expect(rec.data.tables.settings.map((r) => r.key)).toEqual(['userName']); // the device-only row is not in a copy
    expect(rec).toMatchObject({ at: '2026-12-05T10:00:00.000Z', version: '0.1.0', to: '0.2.0', kind: 'update', rows });
    expect(rows).toBe(Object.values(countRows(mine)).reduce((n, x) => n + x, 0));
    expect(rec.data.tables.activities[0].ser).toEqual({ t: [1, 2, 3] }); // the raw curves are in the copy
  });

  it('asks for the header only after the tables were read', async () => {
    await sdb.open();
    const order = [];
    await copyAll(job(), async () => (order.push('header'), await backupHeader(db)));
    expect(order).toEqual(['header']);
    // a table that is missing stops the copy and writes nothing
    await expect(copyAll({ ...job(), tables: [...DATA_TABLES, 'noSuchTable'] }, () => backupHeader(db))).rejects.toThrow(/missing/);
    expect(await sdb.snaps.count()).toBe(1);
  });

  it('a copy made by the worker restores like any other', async () => {
    await sdb.open();
    const { id } = await copyAll(job(), () => backupHeader(db));
    await sdb.meta.put({ key: 'head:' + id, value: { id, at: '2026-12-05T10:00:00.000Z', version: '0.1.0', to: '0.2.0', kind: 'update', rows: 5 } });
    await db.items.clear();
    await restoreSnapshot(db, sdb, id, { current: '0.2.0' });
    expect((await db.items.toArray()).map((i) => i.id).sort()).toEqual(['EL01', 'EL02']);
  });
});

describe('where the browser has no worker', () => {
  it('the copy before an update is made on the main thread, with the same list entry', async () => {
    expect(typeof Worker).toBe('undefined');
    const id = await takeSnapshot(db, sdb, { version: '0.1.0', to: '0.2.0', background: true, now: new Date('2026-12-05T10:00:00Z') });
    const [s] = await listSnapshots(sdb);
    expect(s).toMatchObject({ id, kind: 'update', version: '0.1.0', to: '0.2.0' });
    expect(s.rows).toBeGreaterThan(3);
    expect((await sdb.snaps.get(id)).data.tables.items.length).toBe(2);
  });

  it('the start still makes the copy when the version changed', async () => {
    expect(await snapshotOnStart(db, { sdb, current: '0.2.0', seen: '0.1.0' })).toBe(true);
    expect((await listSnapshots(sdb)).length).toBe(1);
  });
});
