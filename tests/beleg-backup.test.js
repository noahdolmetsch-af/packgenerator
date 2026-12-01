// Bereich: Ich, Daten und Sicherung
import 'fake-indexeddb/auto'; // an in-memory IndexedDB, so tests run without a browser
import { describe, it, expect, beforeEach } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { buildBackup, restoreBackup, validateBackup } from '../src/lib/backup.js';

// «Quittung als Text» (Noah 01.12.2026 «1a 2a 3a 4a 5b»): a visit gets the optional fields «receipt» and «receiptDraft». No schema change;
// this checks it with a copy of a backup, fictional data only.
let n = 0;
let db;
beforeEach(() => {
  db = createDb(`test-receipt-${++n}`);
});

const rows = [{ kind: 'material', text: 'test_data_gtp_ Kette', qty: 1, unit: 'Stk', price: 45, chf: 45, details: ['neu'] }];
const visit = (id, extra = {}) => ({ id, bikeId: 'test_data_gtp_b1', date: '2026-10-09', shop: 'test_data_gtp_ Werkstatt', totalChf: 45, photos: [], parts: [], ...extra });
const file = (...visits) => ({ app: 'pack-generator', schemaVersion: 1, tables: { visits } });

describe('visit fields receipt and receiptDraft in a backup', () => {
  it('an old backup without the fields imports unchanged', async () => {
    const old = file(visit('a'));
    expect(validateBackup(old)).toEqual([]);
    await restoreBackup(db, old, 'replace');
    const row = await db.visits.get('a');
    expect(row.receipt).toBeUndefined();
    expect(row.receiptDraft).toBeUndefined();
    expect(row).toEqual(old.tables.visits[0]);
  });

  it('a visit with the fields goes through export and import unchanged', async () => {
    await db.visits.bulkPut([visit('a', { receipt: { source: 'foto', invoice: 'R-1', total: 45, rows }, receiptDraft: { rows } }), visit('b')]);
    const out = JSON.parse(JSON.stringify(await buildBackup(db))); // like writing and reading a file
    expect(out.tables.visits.find((v) => v.id === 'a').receipt.rows).toHaveLength(1);
    expect(out.tables.visits.find((v) => v.id === 'b').receipt).toBeUndefined();
    const other = createDb(`test-receipt-${++n}`);
    await restoreBackup(other, out, 'replace');
    expect((await other.visits.get('a')).receipt.rows[0].details).toEqual(['neu']);
    expect((await other.visits.get('b')).receipt).toBeUndefined();
    expect(await buildBackup(other)).toMatchObject({ tables: out.tables });
  });
});
