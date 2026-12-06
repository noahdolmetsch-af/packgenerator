// Bereich: Rennen
// «Rennplanung» (Noah 05.12.2026): the planning of a race lives in the race record (settings › races › planung), so a backup
// carries it without a new table, and the old backups (a race without «planung») still load and show an empty planning.
import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { buildBackup, restoreBackup } from '../src/lib/backup.js';
import { planungOf, countOf, listOf } from '../src/lib/race/planung-lib.js';

describe('the race planning in a backup', () => {
  it('goes out and comes back with the race: lists, notes, lights, reminders, ticks', async () => {
    const db = createDb('planung-backup-1');
    const planung = {
      ticks: { tracker: true },
      lists: { bottles: [{ id: 'a', text: 'Flasche', l: 0.75, done: true }] },
      notes: { lights: 'Stirnlampe' },
      lightsOff: ['l3'],
      remind: { bottles: { when: '3d', day: '2027-06-09', todoId: 'td-1' } },
    };
    await db.settings.put({ key: 'races', value: { races: { 'trip-1': { way: 'hotel', planung } } } });
    const file = JSON.parse(JSON.stringify(await buildBackup(db)));
    const other = createDb('planung-backup-2');
    await restoreBackup(other, file, 'replace');
    const back = (await other.settings.get('races')).value.races['trip-1'];
    expect(back.planung).toEqual(planung);
    expect(back.way).toBe('hotel');
  });

  it('an older backup without a planning shows an empty one, nothing breaks', async () => {
    const db = createDb('planung-backup-3');
    await db.settings.put({ key: 'races', value: { races: { 'trip-1': { way: 'hotel' } } } });
    const file = JSON.parse(JSON.stringify(await buildBackup(db)));
    const other = createDb('planung-backup-4');
    await restoreBackup(other, file, 'replace');
    const stored = (await other.settings.get('races')).value.races['trip-1'];
    const pts = planungOf({ trip: { id: 'trip-1', entries: [] }, stored, items: [], today: '2027-05-01' });
    expect(countOf(pts)).toMatchObject({ done: 1, of: 21 }); // only the sleep way is known
    expect(listOf(stored, 'bottles')).toEqual([]);
  });
});
