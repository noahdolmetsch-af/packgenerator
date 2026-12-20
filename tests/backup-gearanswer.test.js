// Bereich: Ich, Daten und Sicherung
import 'fake-indexeddb/auto'; // an in-memory IndexedDB, so tests run without a browser
import { describe, it, expect, beforeEach } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { buildBackup, restoreBackup, validateBackup } from '../src/lib/backup.js';
import { gearKnown } from '../src/lib/neverused.js';

// «Hast du alles gebraucht?» (Noah «1a» 19.12.2026): the debrief row gets the optional field «gearAnswer» ('all' | 'tapped').
// No schema change; an old debrief without it stays as it was (it counts only when it has a mark). Fictional data only.
let n = 0;
let db;
beforeEach(() => {
  db = createDb(`test-ga-${++n}`);
});

const debrief = (tripId, extra = {}) => ({ tripId, status: 'done', weather: 'planned', amount: 'right', bags: 'fine', items: {}, missing: [], applied: [], note: '', ...extra });
const file = (...debriefs) => ({ app: 'pack-generator', schemaVersion: 1, tables: { debriefs } });

describe('debrief field gearAnswer in a backup', () => {
  it('an old backup without the field imports unchanged', async () => {
    const old = file(debrief('test_data_gtp_a'), debrief('test_data_gtp_b', { items: { X: 'unused' } }));
    expect(validateBackup(old)).toEqual([]);
    await restoreBackup(db, old, 'replace');
    const a = await db.debriefs.get('test_data_gtp_a');
    expect(a).toEqual(old.tables.debriefs[0]);
    expect(gearKnown(a)).toBe(false);
    expect(gearKnown(await db.debriefs.get('test_data_gtp_b'))).toBe(true);
  });

  it('a debrief with gearAnswer goes through export and import unchanged', async () => {
    await db.debriefs.bulkPut([debrief('test_data_gtp_a', { gearAnswer: 'all' }), debrief('test_data_gtp_b', { gearAnswer: 'tapped', items: { X: 'unused' } }), debrief('test_data_gtp_c')]);
    const out = JSON.parse(JSON.stringify(await buildBackup(db))); // like writing and reading a file
    const other = createDb(`test-ga-${++n}`);
    await restoreBackup(other, out, 'replace');
    expect((await other.debriefs.get('test_data_gtp_a')).gearAnswer).toBe('all');
    expect((await other.debriefs.get('test_data_gtp_b')).gearAnswer).toBe('tapped');
    expect((await other.debriefs.get('test_data_gtp_c')).gearAnswer).toBeUndefined();
    expect(await buildBackup(other)).toMatchObject({ tables: out.tables });
  });

  it('a file with the field is valid for the check an older version runs', () => {
    expect(validateBackup(file(debrief('test_data_gtp_a', { gearAnswer: 'all' })))).toEqual([]);
  });
});
