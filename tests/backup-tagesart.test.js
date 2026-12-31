// Bereich: Ich, Daten und Sicherung
import 'fake-indexeddb/auto'; // an in-memory IndexedDB, so tests run without a browser
import { describe, it, expect } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { buildBackup, restoreBackup, validateBackup } from '../src/lib/backup.js';
import { NEVER_KEY, neverOf } from '../src/lib/erholung/lernen.js';

// «Der Wochenplan lernt mit» (Noah «1c 2c 3b 4a 5b» 30.12.2026): the setting training.tagesart (only weekday and kind) is part of a backup.
// Fictional data only; an old backup without the setting loads, a new one goes through export and import unchanged.
let n = 0;
const file = (settings) => ({ app: 'pack-generator', schemaVersion: 1, tables: { settings } });

describe('setting training.tagesart in a backup', () => {
  it('an old backup without the setting loads and nothing is remembered', async () => {
    const db = createDb(`test-tagesart-${++n}`);
    const old = file([{ key: 'training.plan', value: { sessions: [] } }]);
    expect(validateBackup(old)).toEqual([]);
    await restoreBackup(db, old, 'replace');
    expect(neverOf((await db.settings.get(NEVER_KEY))?.value)).toEqual([]);
  });

  it('the remembered weekdays go through export and import unchanged', async () => {
    const db = createDb(`test-tagesart-${++n}`);
    await db.settings.put({ key: NEVER_KEY, value: { never: ['4|hard', '2|light'] } });
    const out = JSON.parse(JSON.stringify(await buildBackup(db)));
    expect(out.tables.settings.find((r) => r.key === NEVER_KEY).value).toEqual({ never: ['4|hard', '2|light'] });
    const other = createDb(`test-tagesart-${++n}`);
    await restoreBackup(other, out, 'replace');
    expect(neverOf((await other.settings.get(NEVER_KEY)).value)).toEqual(['4|hard', '2|light']);
  });
});
