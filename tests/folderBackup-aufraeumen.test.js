// Bereich: Ich, Daten und Sicherung
// Auto-Backup in einen Ordner räumt Tagesdateien weg, die 14 Tage oder älter sind (Noah «1 ja» 18.12.2026). Nur die eigenen Tagesdateien, nie «latest» oder Fremdes.
import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { oldDayFiles, pruneDayFiles, writeNow, KEEP_DAYS } from '../src/lib/folderBackup.js';

const day = (d) => `pack-generator-${d}.json`;

describe('oldDayFiles', () => {
  const names = [day('2026-12-18'), day('2026-12-05'), day('2026-12-04'), day('2026-11-01'), 'pack-generator-latest.json', 'pack-generator-2026-12-18-920.json', 'pack-generator-testkopie-2026-01-01.json', 'meine-datei.json', day('2027-01-01')];
  it('keeps the last 14 days, today included, and removes older day files', () => {
    expect(KEEP_DAYS).toBe(14);
    // 18.12. minus 13 days = 05.12. stays (14 files: 05.12. to 18.12.), 04.12. goes
    expect(oldDayFiles(names, '2026-12-18')).toEqual([day('2026-12-04'), day('2026-11-01')]);
  });
  it('never touches latest, copies with another name or a date in the future', () => {
    const gone = oldDayFiles(names, '2026-12-18');
    for (const keep of ['pack-generator-latest.json', 'pack-generator-2026-12-18-920.json', 'pack-generator-testkopie-2026-01-01.json', 'meine-datei.json', day('2027-01-01'), day('2026-12-18')]) expect(gone).not.toContain(keep);
  });
  it('counts calendar days over a month and year change', () => {
    expect(oldDayFiles([day('2026-12-31'), day('2026-12-30')], '2027-01-13')).toEqual([day('2026-12-30')]);
  });
});

/** A folder handle in memory with entries() and removeEntry(), like the browser's. */
function fakeFolder(initial = {}) {
  const files = { ...initial };
  return {
    name: 'Drive',
    files,
    queryPermission: async () => 'granted',
    getFileHandle: async (name) => ({ createWritable: async () => ({ write: async (text) => (files[name] = text), close: async () => {} }) }),
    async *entries() {
      for (const name of Object.keys(files)) yield [name, { kind: 'file' }];
      yield ['Unterordner', { kind: 'directory' }];
    },
    removeEntry: async (name) => {
      delete files[name];
    },
  };
}
function useMemoryMeta(db, handle) {
  let rec = { key: 'backupFolder', handle, lastWrite: null };
  const meta = { get: async (key) => (key === rec?.key ? rec : undefined), put: async (r) => (rec = r), delete: async () => (rec = undefined), rec: () => rec };
  const table = db.table.bind(db);
  db.table = (name) => (name === 'meta' ? meta : table(name));
  return meta;
}

describe('pruneDayFiles', () => {
  it('removes only old day files and returns their names', async () => {
    const dir = fakeFolder({ [day('2026-12-18')]: 'a', [day('2026-11-30')]: 'b', 'pack-generator-latest.json': 'c', 'foto.jpg': 'd' });
    expect(await pruneDayFiles(dir, '2026-12-18')).toEqual([day('2026-11-30')]);
    expect(Object.keys(dir.files).sort()).toEqual(['foto.jpg', day('2026-12-18'), 'pack-generator-latest.json'].sort());
  });
});

describe('writeNow tidies up once a day', () => {
  it('writes first, then removes old day files, and does not try again the same day', async () => {
    const db = createDb('prune-1');
    const old = day('2020-01-01');
    const dir = fakeFolder({ [old]: 'old' });
    const meta = useMemoryMeta(db, dir);
    expect(await writeNow(db)).toBe(true);
    expect(dir.files[old]).toBeUndefined();
    expect(dir.files['pack-generator-latest.json']).toBeTruthy();
    const today = new Date().toISOString().slice(0, 10);
    expect(meta.rec().lastPrune).toBe(today);
    // a second write the same day does not look at the folder again
    dir.files[day('2020-02-02')] = 'old2';
    expect(await writeNow(db)).toBe(true);
    expect(dir.files[day('2020-02-02')]).toBe('old2');
  });
  it('a folder that cannot be tidied up still counts as a successful backup and tries again next time', async () => {
    const db = createDb('prune-2');
    const dir = fakeFolder({ [day('2020-01-01')]: 'old' });
    dir.removeEntry = async () => {
      throw new DOMException('no', 'NotAllowedError');
    };
    const meta = useMemoryMeta(db, dir);
    expect(await writeNow(db)).toBe(true);
    expect(meta.rec().error).toBeUndefined();
    expect(meta.rec().lastPrune).toBeUndefined();
    expect(dir.files['pack-generator-latest.json']).toBeTruthy();
  });
});
