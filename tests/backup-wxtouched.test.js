// Bereich: Ich, Daten und Sicherung
import 'fake-indexeddb/auto'; // an in-memory IndexedDB, so tests run without a browser
import { describe, it, expect, beforeEach } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { buildBackup, restoreBackup, validateBackup } from '../src/lib/backup.js';

// Tourenplanung (Noah 30.11.2026 «1a 2a 3a 4a 5a»): the trip row gets the optional field «wxTouched» (true = the weather was chosen by hand,
// the forecast leaves it alone). No schema change; this checks it with a copy of a backup, fictional data only.
let n = 0;
let db;
beforeEach(() => {
  db = createDb(`test-wxt-${++n}`);
});

const trip = (id, extra = {}) => ({
  id, domain: 'bikepacking', title: `test_data_gtp_ ${id}`, startDate: '2026-12-05', days: 1, status: 'planned', entries: [], ready: [],
  wx: { min: 2, max: 9, rain: 'none' }, ...extra,
});
const file = (...trips) => ({ app: 'pack-generator', schemaVersion: 1, tables: { trips } });

describe('trip field wxTouched in a backup', () => {
  it('an old backup without the field imports unchanged: the field stays empty and the weather is not touched', async () => {
    const old = file(trip('a'));
    expect(validateBackup(old)).toEqual([]);
    await restoreBackup(db, old, 'replace');
    const row = await db.trips.get('a');
    expect(row.wxTouched).toBeUndefined();
    expect(row.wx).toEqual({ min: 2, max: 9, rain: 'none' });
    expect(row).toEqual(old.tables.trips[0]);
  });

  it('a trip with wxTouched = true goes through export and import unchanged', async () => {
    await db.trips.bulkPut([trip('a', { wxTouched: true, wxFrom: null }), trip('b')]);
    const out = JSON.parse(JSON.stringify(await buildBackup(db))); // like writing and reading a file
    expect(out.tables.trips.find((t) => t.id === 'a').wxTouched).toBe(true);
    expect(out.tables.trips.find((t) => t.id === 'b').wxTouched).toBeUndefined();

    const other = createDb(`test-wxt-${++n}`);
    await restoreBackup(other, out, 'replace');
    expect((await other.trips.get('a')).wxTouched).toBe(true);
    expect((await other.trips.get('b')).wxTouched).toBeUndefined();
    expect(await buildBackup(other)).toMatchObject({ tables: out.tables });
  });

  it('a file with the field is valid for the check an older version runs (no field list for trips)', async () => {
    expect(validateBackup(file(trip('a', { wxTouched: true })))).toEqual([]);
  });
});
