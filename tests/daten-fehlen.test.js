// Bereich: Ich, Daten und Sicherung
// «Deine Daten fehlen» (Noah «1-4a» 18.12.2026): the mark «this device had data» (hadData.js), the rest of «Später» in days,
// the line «Noch keine Sicherung ausserhalb der App» (zustand.js) and the hand-over of the picked backup file.
import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import { hadDataGet, hadDataSet, hadDataForget, dataLost, HAD_KEY } from '../src/lib/hadData.js';
import { isSnoozed, LATER_DAYS } from '../src/lib/firststart.js';
import { zustandRows } from '../src/lib/home/zustand.js';
import { holdBackupFile, takeBackupFile } from '../src/lib/backupHandoff.js';
import { createDb } from '../src/lib/db.js';
import { createSnapDb, resetAll } from '../src/lib/maintenance/snapshots.js';

function stubStorage() {
  const m = new Map();
  globalThis.localStorage = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}

describe('the mark «this device had data»', () => {
  beforeEach(stubStorage);

  it('is written as a day, read back, and only a good day counts', () => {
    expect(hadDataGet()).toBeNull();
    hadDataSet('2026-12-17');
    expect(hadDataGet()).toBe('2026-12-17');
    hadDataSet('yesterday'); // not a day: ignored
    expect(hadDataGet()).toBe('2026-12-17');
    localStorage.setItem(HAD_KEY, 'junk');
    expect(hadDataGet()).toBeNull();
  });

  it('is forgotten on purpose', () => {
    hadDataSet('2026-12-17');
    hadDataForget();
    expect(hadDataGet()).toBeNull();
  });

  it('never throws when localStorage is not there', () => {
    globalThis.localStorage = { getItem() { throw new Error('private'); }, setItem() { throw new Error('private'); }, removeItem() { throw new Error('private'); } };
    expect(hadDataGet()).toBeNull();
    expect(() => hadDataSet('2026-12-17')).not.toThrow();
    expect(() => hadDataForget()).not.toThrow();
  });

  it('data is missing only for an empty database on a device that had data', () => {
    expect(dataLost({ fresh: true, had: '2026-12-17' })).toBe(true);
    expect(dataLost({ fresh: true, had: null })).toBe(false); // a new app
    expect(dataLost({ fresh: false, had: '2026-12-17' })).toBe(false); // data is there
    expect(dataLost()).toBe(false);
  });

  it('«Start fresh» on purpose takes the mark away (the next empty start is a new start)', async () => {
    const db = createDb('fehlt-1');
    const sdb = createSnapDb('fehlt-1-snaps');
    await db.items.put({ id: 'i1', name: 'Jacket', category: 'rain', ownership: 'own', weightStatus: 'known', domains: ['bikepacking'] });
    hadDataSet('2026-12-17');
    await resetAll(db, sdb, { current: '0.0.0' });
    expect(await db.items.count()).toBe(0);
    expect(hadDataGet()).toBeNull();
  });
});

describe('«Later» rests three days, one day when data is missing', () => {
  it('counts calendar days', () => {
    expect(LATER_DAYS).toBe(3);
    expect(isSnoozed('2026-12-18', '2026-12-18')).toBe(true);
    expect(isSnoozed('2026-12-20', '2026-12-18')).toBe(true);
    expect(isSnoozed('2026-12-21', '2026-12-18')).toBe(false);
    expect(isSnoozed('2026-12-18', '2026-12-18', 1)).toBe(true);
    expect(isSnoozed('2026-12-19', '2026-12-18', 1)).toBe(false);
    expect(isSnoozed('2026-12-18', null, 1)).toBe(false);
  });
});

describe('Today and Me: «Noch keine Sicherung ausserhalb der App»', () => {
  const phone = { supported: true, state: 'off', phone: true };
  const keys = (folder, hasData = true) => zustandRows({ hasData, folder }, { folderNow: () => {} }).map((r) => r.key);

  it('shows on a phone with data and no folder', () => {
    expect(keys(phone)).toEqual(['z:folder']);
    const row = zustandRows({ hasData: true, folder: phone }, { folderNow: () => 'pick' })[0];
    expect(row.act.run()).toBe('pick');
    expect(row.short).toBeTruthy();
  });

  it('is silent without data, on a computer, without browser support, and with a folder', () => {
    expect(keys(phone, false)).toEqual([]);
    expect(keys({ ...phone, phone: false })).toEqual([]);
    expect(keys({ ...phone, supported: false })).toEqual([]);
    expect(keys({ ...phone, state: 'on' })).toEqual([]);
    expect(keys(null)).toEqual([]);
  });
});

describe('the backup file picked in the welcome window', () => {
  it('waits once and is taken once', () => {
    const f = { name: 'pack-generator-2026-12-18.json' };
    expect(takeBackupFile()).toBeNull();
    holdBackupFile(f);
    expect(takeBackupFile()).toBe(f);
    expect(takeBackupFile()).toBeNull();
  });
});
