// Bereich: Ich, Daten und Sicherung
// «Testkopie» (Noah 29.11.2026 «a»): the address …/?test is a play copy with its own database, own keys and no server.
// Fictional data only (src/lib/testdaten.js).
import { test, expect } from './clock.js';
import { ready } from './settle.js';

const SERVER = 'packgen-three.vercel.app';
const BAR = '[aria-label="Testkopie"], [aria-label="Test copy"]';

/** Rows of a table in a database of this page (-1: no such database or table). */
const count = async (page, dbName, store) => {
  try {
    return await page.evaluate(
      async ([dbName, store]) => {
        const names = (await indexedDB.databases()).map((d) => d.name);
        if (!names.includes(dbName)) return -1;
        const db = await new Promise((res) => {
          const r = indexedDB.open(dbName);
          r.onsuccess = () => res(r.result);
        });
        if (!db.objectStoreNames.contains(store)) return -1;
        const n = await new Promise((res) => {
          const q = db.transaction(store).objectStore(store).count();
          q.onsuccess = () => res(q.result);
        });
        db.close();
        return n;
      },
      [dbName, store],
    );
  } catch (e) {
    // the page starts itself again once after the made-up data went in: that read counts as «not there yet» and the caller waits on
    if (/Execution context was destroyed|navigation/.test(String(e.message))) return -1;
    throw e;
  }
};

test.beforeEach(async ({ page }) => {
  // the windows of Heute that open by the clock stay quiet in the test copy as in the real app (the config sets the real key)
  await page.addInitScript(() => {
    try {
      localStorage.setItem('test:pg.windows', 'quiet');
    } catch {
      /* no storage */
    }
  });
});

test('test copy: own database with made-up data, the real data stays untouched, no request to the server', async ({ page }) => {
  // a real marker: the real app keeps a key (like a Strava key) and a trip
  await page.goto('./');
  await ready(page);
  await page.evaluate(() => localStorage.setItem('realStravaKey', 'SECRET'));
  const realTrips = await count(page, 'pack-generator', 'trips');

  // from here on: nothing may reach the server (the real app above may ask it, that is its job)
  const toServer = [];
  page.on('request', (r) => {
    if (r.url().includes(SERVER)) toServer.push(r.url());
  });
  await page.goto('./?test');
  await expect(page.locator(BAR)).toBeVisible({ timeout: 30_000 });
  await ready(page);
  await expect.poll(() => count(page, 'pack-generator-test', 'trips')).toBeGreaterThanOrEqual(6);
  expect(await count(page, 'pack-generator-test', 'activities')).toBe(18);
  expect(await count(page, 'pack-generator', 'trips')).toBe(realTrips); // the real database was not touched
  expect(await page.evaluate(() => localStorage.getItem('realStravaKey'))).toBe(null); // its keys are not seen
  const fetched = await page.evaluate(async (host) => {
    try {
      await fetch(`https://${host}/api/sync?action=pull`);
      return 'reached';
    } catch (e) {
      return String(e);
    }
  }, SERVER);
  expect(fetched).toContain('Failed to fetch');
  expect(toServer).toEqual([]);

  // a page change that drops «?test» from the address stays in the test copy
  await page.goto('./#/trips');
  await expect(page.locator(BAR)).toBeVisible({ timeout: 30_000 });
});

test('test copy: the real app has no bar and no test database', async ({ page }) => {
  await page.goto('./');
  await ready(page);
  await expect(page.locator(BAR)).toHaveCount(0);
  expect(await count(page, 'pack-generator-test', 'trips')).toBe(-1);
});

test('test copy: «Reset» brings the made-up data back, «To the real app» leaves', async ({ page }) => {
  await page.goto('./?test');
  await expect(page.locator(BAR)).toBeVisible({ timeout: 30_000 });
  await ready(page);
  await expect.poll(() => count(page, 'pack-generator-test', 'trips')).toBeGreaterThanOrEqual(6);
  const start = await count(page, 'pack-generator-test', 'trips');
  // delete every trip straight in the test database
  await page.evaluate(async () => {
    const db = await new Promise((res) => {
      const r = indexedDB.open('pack-generator-test');
      r.onsuccess = () => res(r.result);
    });
    await new Promise((res) => {
      const tx = db.transaction('trips', 'readwrite');
      tx.objectStore('trips').clear();
      tx.oncomplete = res;
    });
    db.close();
  });
  expect(await count(page, 'pack-generator-test', 'trips')).toBe(0);
  await page.locator(BAR).getByRole('button', { name: /Zurücksetzen|Reset/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: /Zurücksetzen|Reset/ }).click();
  await expect(page.locator(BAR)).toBeVisible({ timeout: 30_000 });
  await ready(page);
  await expect.poll(() => count(page, 'pack-generator-test', 'trips'), { timeout: 30_000 }).toBe(start);

  await page.locator(BAR).getByRole('button', { name: /Zur echten App|To the real app/ }).click();
  await expect(page).toHaveURL(/\/packgenerator\/$/);
  await ready(page);
  await expect(page.locator(BAR)).toHaveCount(0);
});

