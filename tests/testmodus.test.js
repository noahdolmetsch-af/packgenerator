// Bereich: Ich, Daten und Sicherung
import { describe, it, expect } from 'vitest';
import { isTestSearch, detectTest, forgetTestFlag, prefixStorage, clearTestKeys, copyStart, isServerUrl, guardFetch, TEST_FLAG, TEST_PREFIX, TEST_DB, TEST_SNAP_DB, API_HOST } from '../src/lib/testmodus.js';
import { testFile } from '../src/lib/testdaten.js';
import { validateBackup, backupFileName } from '../src/lib/backup.js';

/** A small Storage like localStorage. */
function fakeStorage(start = {}) {
  const m = new Map(Object.entries(start));
  return {
    get length() { return m.size; },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => void m.set(k, String(v)),
    removeItem: (k) => void m.delete(k),
    clear: () => m.clear(),
    keys: () => [...m.keys()],
  };
}

// «Testkopie» (Noah 29.11.2026 «a»): ?test is a separate copy: own database, own keys, no server.
describe('test copy: the address', () => {
  it('knows ?test in all its forms, and nothing else', () => {
    for (const s of ['?test', '?test=1', '?a=1&test', '?test&a=1', '?test=ja']) expect(isTestSearch(s)).toBe(true);
    for (const s of ['', '?', '?testing', '?contest', '?a=test', '?test=0']) expect(isTestSearch(s)).toBe(false);
  });
  it('the tab remembers the test copy when a page change drops ?test', () => {
    const store = fakeStorage();
    expect(detectTest({ search: '' }, store)).toBe(false);
    expect(detectTest({ search: '?test' }, store)).toBe(true);
    expect(store.getItem(TEST_FLAG)).toBe('1');
    expect(detectTest({ search: '' }, store)).toBe(true); // a replaceState without the search
    forgetTestFlag(store);
    expect(detectTest({ search: '' }, store)).toBe(false);
  });
  it('the test copy never uses the names of the real databases', () => {
    expect(TEST_DB).not.toBe('pack-generator');
    expect(TEST_SNAP_DB).not.toBe('pack-generator-snapshots');
  });
});

describe('test copy: own keys', () => {
  it('reads and writes only its own keys; the real keys stay unseen and untouched', () => {
    const real = fakeStorage({ stravaKey: 'SECRET', lang: 'de' });
    const mine = prefixStorage(real);
    expect(mine.getItem('stravaKey')).toBe(null);
    expect(mine.length).toBe(0);
    mine.setItem('theme.mode', 'dark');
    mine.foo = 'bar';
    expect(real.getItem(`${TEST_PREFIX}theme.mode`)).toBe('dark');
    expect(real.getItem('theme.mode')).toBe(null);
    expect(mine.foo).toBe('bar');
    expect(mine.length).toBe(2);
    expect(mine.key(0)).toBe('theme.mode');
    expect(Object.keys(mine).sort()).toEqual(['foo', 'theme.mode']);
    mine.removeItem('foo');
    expect(real.getItem(`${TEST_PREFIX}foo`)).toBe(null);
    mine.clear();
    expect(real.keys()).toEqual(['stravaKey', 'lang']); // clear() only takes the test keys
  });
  it('the language comes along once, nothing else', () => {
    const real = fakeStorage({ lang: 'de', stravaKey: 'SECRET', 'theme.mode': 'dark' });
    copyStart(real);
    expect(real.getItem(`${TEST_PREFIX}lang`)).toBe('de');
    expect(real.getItem(`${TEST_PREFIX}stravaKey`)).toBe(null);
    real.setItem(`${TEST_PREFIX}lang`, 'en');
    real.setItem('lang', 'fr');
    copyStart(real);
    expect(real.getItem(`${TEST_PREFIX}lang`)).toBe('en'); // a choice made in the test copy stays
  });
  it('clearTestKeys takes every test key out and nothing else', () => {
    const real = fakeStorage({ a: '1', [`${TEST_PREFIX}b`]: '2', [`${TEST_PREFIX}c`]: '3' });
    expect(clearTestKeys(real)).toBe(2);
    expect(real.keys()).toEqual(['a']);
  });
});

describe('test copy: no server', () => {
  const base = 'https://noahdolmetsch-af.github.io/packgenerator/?test';
  it('knows the server by its host and by /api/ on the same page', () => {
    expect(isServerUrl(`https://${API_HOST}/api/sync?action=pull`, base)).toBe(true);
    expect(isServerUrl(`https://${API_HOST}/api/strava?x=1`, base)).toBe(true);
    expect(isServerUrl('/api/google', 'https://preview.vercel.app/?test')).toBe(true);
    expect(isServerUrl('https://api.open-meteo.com/v1/forecast', base)).toBe(false);
    expect(isServerUrl('https://tile.openstreetmap.org/1/2/3.png', base)).toBe(false);
    expect(isServerUrl('assets/index.js', base)).toBe(false);
    expect(isServerUrl('not a url at all %%', base)).toBe(false);
  });
  it('a request to the server fails like a missing network and is reported; others pass', async () => {
    const calls = [];
    const seen = [];
    const guarded = guardFetch(async (u) => (calls.push(u), 'ok'), { base, onBlock: (u) => seen.push(u) });
    await expect(guarded(`https://${API_HOST}/api/sync`, { method: 'POST', body: '{}' })).rejects.toThrow('Failed to fetch');
    await expect(guarded(new URL(`https://${API_HOST}/api/push`))).rejects.toThrow();
    await expect(guarded({ url: `https://${API_HOST}/api/ask` })).rejects.toThrow();
    expect(await guarded('https://api.open-meteo.com/v1/forecast')).toBe('ok');
    expect(calls).toEqual(['https://api.open-meteo.com/v1/forecast']);
    expect(seen).toHaveLength(3);
  });
});

describe('test copy: made-up data', () => {
  const today = '2026-11-29';
  it('is a valid backup file with only made-up rows, all dates counted from the first day', () => {
    const f = testFile(today);
    expect(validateBackup(f)).toEqual([]);
    const T = f.tables;
    expect(T.bikes.length).toBeGreaterThanOrEqual(3);
    expect(T.trips.length).toBeGreaterThanOrEqual(6);
    expect(T.items.length).toBeGreaterThanOrEqual(30);
    expect(T.activities.length).toBe(18);
    expect(T.trips.find((x) => x.id === 'tk-trip-soon').startDate).toBe('2026-12-04');
    expect(T.trips.find((x) => x.id === 'tk-trip-done1').startDate).toBe('2026-10-15');
    for (const name of ['bikes', 'items', 'trips', 'activities', 'notes']) for (const r of T[name]) expect(r.id).toMatch(/^(ex|tk)-/);
  });
  it('every trip entry points to a gear item, every bag to a gear item, every trip to a bike', () => {
    const T = testFile(today).tables;
    const items = new Set(T.items.map((i) => i.id));
    const bikes = new Set(T.bikes.map((b) => b.id));
    for (const trip of T.trips) {
      expect(bikes.has(trip.bikeId)).toBe(true);
      for (const e of trip.entries) expect(items.has(e.itemId)).toBe(true);
    }
    for (const c of T.containers) expect(items.has(c.itemId)).toBe(true);
    for (const b of T.bikes) for (const bag of Object.values(b.setup)) expect(T.containers.some((c) => c.id === bag)).toBe(true);
    for (const d of T.debriefs) expect(T.trips.some((x) => x.id === d.tripId)).toBe(true);
  });
  it('a file made in the test copy is refused by the real app and carries «testkopie» in its name', () => {
    const f = { ...testFile(today), testkopie: true };
    expect(validateBackup(f).length).toBe(1);
    expect(backupFileName(new Date('2026-11-29T10:00:00Z'))).toBe('pack-generator-2026-11-29.json');
  });
});
