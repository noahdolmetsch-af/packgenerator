// Bereich: Ich, Daten und Sicherung
import 'fake-indexeddb/auto'; // an in-memory IndexedDB, so tests run without a browser
import { describe, it, expect, beforeEach } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { buildBackup, restoreBackup, validateBackup } from '../src/lib/backup.js';
import { answerFields, beforeFields } from '../src/lib/daheim.js';

// «Bleibt dabei» (Noah «4a» 19.12.2026): the item row gets the optional field «keepAlong» (a day, YYYY-MM-DD).
// No schema change; an old item without it stays as it was. Fictional data only.
let n = 0;
let db;
beforeEach(() => {
  db = createDb(`test-ka-${++n}`);
});

const item = (id, extra = {}) => ({ id, name: `Test item ${id}`, category: 'elec', weightG: 100, qty: 1, ownership: 'owned', sets: ['standard'], ...extra });
const file = (...items) => ({ app: 'pack-generator', schemaVersion: 1, tables: { items } });

describe('item field keepAlong in a backup', () => {
  it('an item with keepAlong goes through export and import unchanged, an old one stays without it', async () => {
    await db.items.bulkPut([item('test_data_ka_a', { keepAlong: '2026-11-01' }), item('test_data_ka_b')]);
    const out = JSON.parse(JSON.stringify(await buildBackup(db))); // like writing and reading a file
    const other = createDb(`test-ka-${++n}`);
    await restoreBackup(other, out, 'replace');
    expect((await other.items.get('test_data_ka_a')).keepAlong).toBe('2026-11-01');
    expect('keepAlong' in (await other.items.get('test_data_ka_b'))).toBe(false);
    expect(validateBackup(file(item('test_data_ka_a', { keepAlong: '2026-11-01' })))).toEqual([]);
  });

  it('an answer and its Undo leave the item as it was, field by field', async () => {
    const a = item('test_data_ka_c', { coldBelow: undefined, category: 'onbike' });
    delete a.coldBelow;
    await db.items.put(a);
    const fields = answerFields(a, 'cold', { coldC: 10 });
    const before = beforeFields(a, fields);
    await db.items.update(a.id, fields);
    expect((await db.items.get(a.id)).coldBelow).toBe(10);
    await db.items.update(a.id, before);
    expect(await db.items.get(a.id)).toEqual(a);
  });
});
