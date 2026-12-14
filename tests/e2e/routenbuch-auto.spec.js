// Bereich: Rennen
// 'Routenbuch bauen' (Noah 14.12.2026): the book of a race made from its route and the places of OpenStreetMap, part by part.
// The sample race (made up); Overpass is answered by the test with made-up places. German UI.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';
// the sample route starts at 47.55 N 9.55 E and passes 47.0 N 8.5 E (made-up way points of the sample race)
const element = (id, lat, lon, tags) => ({ type: 'node', id, lat, lon, tags });
const PLACES = [
  element(1, 47.549, 9.549, { shop: 'bakery', name: 'Bäckerei Muster', opening_hours: 'Mo-Sa 06:00-17:00' }),
  element(2, 47.548, 9.548, { amenity: 'drinking_water' }),
  element(3, 47.547, 9.547, { tourism: 'hotel', name: 'Hotel Beispiel', stars: '4' }),
  element(4, 47.0, 8.5, { amenity: 'cafe', name: 'Café Weitweg' }),
];

async function start(page, context, info, answer) {
  const T = await openHome(page, context, info);
  await context.route(/overpass/, answer);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').click();
  await expect(page.locator('[data-race-sample]')).toBeVisible();
  await page.goto('./#/race/race-sample/routenbuch');
  return T;
}

test('Make the route book: one tap, the pages fill, the places stay', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, info, (r) => r.fulfill({ json: { elements: PLACES } }));
  await page.locator('[data-bk-make]').click();
  await expect(page.locator('[data-bk-page]')).toBeVisible();
  // 'Where am I?' at kilometre 0: the bakery and the fountain from the first part
  await expect(page.locator('[data-bk-sec="food"]')).toContainText('Bäckerei Muster');
  await page.locator('[data-bk-tab="info"]').click();
  await expect(page.locator('[data-bk-complete]')).toBeVisible({ timeout: 60_000 });
  await expect(page.locator('[data-bk-data]')).toContainText('4 ');
  // after a reload the book is still there and complete
  await page.reload();
  await expect(page.locator('[data-bk-page]')).toBeVisible();
  await page.locator('[data-bk-tab="info"]').click();
  await expect(page.locator('[data-bk-complete]')).toBeVisible();
  // the time plan has its light (the line of the route is part of the made book)
  await page.locator('[data-bk-tab="plan"]').click();
  await expect(page.locator('[data-bk-page]')).not.toContainText('Linie der Strecke');
  if (info.project.name === 'phone') {
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(over).toBeLessThanOrEqual(1);
  }
  expect(errors).toEqual([]);
});

test('Make the route book: a busy server leaves the book from the route and Load the rest finishes it', async ({ page, context }, info) => {
  let busy = true;
  await start(page, context, info, (r) => (busy ? r.fulfill({ status: 429, json: {} }) : r.fulfill({ json: { elements: PLACES } })));
  await page.locator('[data-bk-make]').click();
  // the book of the route (height, climbs, plan) is there although no place came
  await expect(page.locator('[data-bk-page]')).toBeVisible();
  await expect(page.locator('[data-bk-partial-note]')).toBeVisible();
  await page.locator('[data-bk-tab="climbs"]').click();
  await expect(page.locator('[data-bk-page]')).toContainText('m');
  await page.locator('[data-bk-tab="info"]').click();
  await expect(page.locator('[data-bk-err]')).toBeVisible();
  await expect(page.locator('[data-bk-more]')).toBeVisible();
  busy = false;
  await page.locator('[data-bk-more]').click();
  await expect(page.locator('[data-bk-complete]')).toBeVisible({ timeout: 60_000 });
  await page.locator('[data-bk-tab="now"]').click();
  await expect(page.locator('[data-bk-partial-note]')).toHaveCount(0);
});

test('Make the route book: a changed route asks to make the book again', async ({ page, context }, info) => {
  await start(page, context, info, (r) => r.fulfill({ json: { elements: PLACES } }));
  await page.locator('[data-bk-make]').click();
  await expect(page.locator('[data-bk-page]')).toBeVisible();
  await page.locator('[data-bk-tab="info"]').click();
  await expect(page.locator('[data-bk-complete]')).toBeVisible({ timeout: 60_000 });
  await expect(page.locator('[data-bk-changed]')).toHaveCount(0);
  // the book says it was made from a route of another length (as if a new route had been loaded)
  await page.evaluate(() => new Promise((done, fail) => {
    const req = indexedDB.open('pack-generator');
    req.onerror = fail;
    req.onsuccess = () => {
      const db = req.result;
      const tx = db.transaction('meta', 'readwrite');
      const store = tx.objectStore('meta');
      const get = store.get('routenbuch-daten:race-sample');
      get.onsuccess = () => {
        const rec = get.result;
        rec.data.meta.auto.km = 500;
        store.put(rec);
      };
      tx.oncomplete = () => (db.close(), done());
      tx.onerror = () => fail(tx.error);
    };
  }));
  await page.reload();
  await expect(page.locator('[data-bk-changed]')).toBeVisible();
  await page.locator('[data-bk-redo]').click();
  await expect(page.locator('[data-bk-changed]')).toHaveCount(0);
  await page.locator('[data-bk-tab="info"]').click();
  await expect(page.locator('[data-bk-complete]')).toBeVisible({ timeout: 60_000 });
});
