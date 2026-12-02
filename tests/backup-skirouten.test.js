// Bereich: Ich, Daten und Sicherung
import 'fake-indexeddb/auto'; // an in-memory IndexedDB, so tests run without a browser
import { describe, it, expect, beforeEach } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { buildBackup, restoreBackup, validateBackup } from '../src/lib/backup.js';
import { toggleWish, WISHES_KEY } from '../src/lib/skiplan.js';

// Skitouren-Vorschläge (Noah 01.12.2026): a wish tour gets the optional field «routeId», a trip made from a route has «fromRoute».
// No schema change; this checks both with a copy of a backup, fictional data only.
let n = 0;
let db;
beforeEach(() => {
  db = createDb(`test-skirouten-${++n}`);
});

const wishes = [{ id: 'w1', name: 'Piz Beispiel' }, { id: 'w2', name: 'Muster-Gipfel', routeId: 'sk-12' }];
const trip = { id: 't1', domain: 'ski', title: 'test_data_gtp_ Muster-Gipfel', startDate: '2026-12-20', days: 1, status: 'planned', entries: [], ready: [], fromRoute: 'sk-12', ski: { plan: { hm: 900, timeMin: 180, startM: 1600, peakM: 2500 } } };
const file = (settings, trips = []) => ({ app: 'pack-generator', schemaVersion: 1, tables: { settings, trips } });

describe('wish field routeId and trip field fromRoute in a backup', () => {
  it('an old backup without the fields imports unchanged', async () => {
    const old = file([{ key: WISHES_KEY, value: [wishes[0]] }]);
    expect(validateBackup(old)).toEqual([]);
    await restoreBackup(db, old, 'replace');
    expect((await db.settings.get(WISHES_KEY)).value).toEqual([wishes[0]]);
  });

  it('wishes with and without routeId and a trip with fromRoute go through export and import unchanged', async () => {
    await db.settings.put({ key: WISHES_KEY, value: wishes });
    await db.trips.put(trip);
    const out = JSON.parse(JSON.stringify(await buildBackup(db))); // like writing and reading a file
    expect(validateBackup(out)).toEqual([]);
    const other = createDb(`test-skirouten-${++n}`);
    await restoreBackup(other, out, 'replace');
    expect((await other.settings.get(WISHES_KEY)).value).toEqual(wishes);
    expect((await other.trips.get('t1')).fromRoute).toBe('sk-12');
    expect(await buildBackup(other)).toMatchObject({ tables: out.tables });
  });

  it('ticking a wish and taking the tick back keeps the routeId', () => {
    const done = toggleWish(wishes, 'w2', '2026-12-21');
    expect(done[1]).toEqual({ id: 'w2', name: 'Muster-Gipfel', routeId: 'sk-12', doneDay: '2026-12-21' });
    expect(toggleWish(done, 'w2', '2026-12-22')[1]).toEqual(wishes[1]);
    expect(toggleWish(wishes, 'w1', '2026-12-21')[0]).toEqual({ id: 'w1', name: 'Piz Beispiel', doneDay: '2026-12-21' });
  });
});
