// Bereich: Ich, Daten und Sicherung
// Noah «1a» 19.12.2026: the backup file is written without indents (147 MB became 44 MB for the same data).
import { describe, it, expect } from 'vitest';
import { backupText, lockBackup, unlockBackup, isLocked } from '../src/lib/backupcrypt.js';
import { APP_ID } from '../src/lib/backup.js';

const noLock = { table: () => ({ get: async () => undefined }) };
const withLock = { table: () => ({ get: async () => ({ on: true, password: 'velo-2026' }) }) };
const sample = {
  app: APP_ID,
  schemaVersion: 22,
  exportedAt: '2026-12-19T07:00:00.000Z',
  tables: { items: [{ id: 'BK01', name: 'Quad-Lock-Halterung', weightG: 23 }], activities: [{ id: 1, ser: { v: [1.5, 2.25, 3] } }] },
};

describe('backup text is compact', () => {
  it('has no indents and no line breaks', async () => {
    const text = await backupText(noLock, sample);
    expect(text).not.toMatch(/\n/);
    expect(text).not.toMatch(/ {2}/);
    expect(JSON.parse(text)).toEqual(sample);
  });

  it('is much smaller than the indented file of before and holds the same data', async () => {
    const big = { ...sample, tables: { items: Array.from({ length: 2000 }, (_, i) => ({ id: i, name: `Teil ${i}`, ser: { v: [1.5, 2.5, 3.5, 4.5] } })) } };
    const compact = await backupText(noLock, big);
    const old = JSON.stringify(big, null, 2);
    expect(compact.length).toBeLessThan(old.length * 0.5);
    expect(JSON.parse(old)).toEqual(JSON.parse(compact));
  });

  it('an indented file from before still reads (same JSON)', async () => {
    const old = JSON.stringify(sample, null, 2);
    expect(JSON.parse(old)).toEqual(JSON.parse(await backupText(noLock, sample)));
  });

  it('a locked backup is compact too and opens with the password', async () => {
    const text = await backupText(withLock, sample);
    expect(text).not.toMatch(/\n/);
    const file = JSON.parse(text);
    expect(isLocked(file)).toBe(true);
    expect(await unlockBackup(file, 'velo-2026')).toEqual(sample);
    expect(await lockBackup(sample, 'x')).toBeTruthy();
  });
});
