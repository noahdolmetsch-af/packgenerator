// «Rast suchen» (Pausen-Planer, Noah 26.11.2026): on the live map a tap lists places to stop in the next 20 km. Made-up sample race, every outside request mocked.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';
import { sheetFull } from './live-sheet.js';
// the same short hash as src/lib/route/pois.js lineHash (that file cannot be imported in a spec: it reaches the German texts with runes)
const r5 = (n) => Math.round(Number(n) * 1e5) / 1e5;
function lineHash(line) {
  const s = `0|${line.map(([a, b]) => `${r5(a)},${r5(b)}`).join(';')}`;
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

const phone = (info) => info.project.name === 'phone';
const tap = (loc, info) => (phone(info) ? loc.tap() : loc.click());

test('Live map: Find a rest lists places to stop ahead, the shortest detour first, or says why there are none', async ({ page, context }, info) => {
  await openHome(page, context, info);
  await context.route(/tiles\.openfreemap\.org|wmts\.geo\.admin\.ch|tile\.openstreetmap\.org|opentopomap|rainviewer/, (route) =>
    route.fulfill({ status: 200, contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64') }),
  );
  await context.route(/overpass/, (route) => route.fulfill({ json: { elements: [] } }));
  await context.grantPermissions(['geolocation']);
  await page.goto('./#/race');
  await tap(page.locator('[data-race-sample-open]'), info);
  await expect(page.locator('[data-race-sample]')).toBeVisible();
  const race = await page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open('pack-generator');
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const g = req.result.transaction('settings').objectStore('settings').get('races');
          g.onsuccess = () => resolve({ line: g.result?.value?.races?.['race-sample']?.route?.line ?? null, pois: g.result?.value?.races?.['race-sample']?.pois?.length ?? 0 });
          g.onerror = () => reject(g.error);
        };
      }),
  );
  const line = race.line;
  const i = Math.floor(line.length * 0.4);
  await context.setGeolocation({ latitude: line[i][0], longitude: line[i][1], accuracy: 6 });
  await page.goto('./#/live/race-sample');
  await tap(page.locator('[data-live-start]'), info);
  await expect(page.locator('[data-live-full]')).toBeVisible();
  await sheetFull(page, info);

  const card = page.locator('[data-live-rest]');
  await card.scrollIntoViewIfNeeded();
  await expect(card).toBeVisible();
  // only on a tap: nothing is searched before
  await expect(page.locator('[data-live-rest-row], [data-live-rest-none]')).toHaveCount(0);
  await tap(card.locator('[data-live-rest-find]'), info);
  // either places (at most three) or the reason why there are none
  await expect(page.locator('[data-live-rest-row], [data-live-rest-none]').first()).toBeVisible();
  expect(await page.locator('[data-live-rest-row]').count()).toBeLessThanOrEqual(3);
  // Noah 16.12.2026: with no place at all the card offers the load button right there (it said «load the stops» with no button)
  if (await page.locator('[data-live-rest-none]').count()) {
    const none = await page.locator('[data-live-rest-none]').textContent();
    if (/No place to stop|Kein Ort zum Anhalten/.test(none ?? '')) await expect(card.locator('[data-live-rest-load]')).toBeVisible();
  }
  await tap(card.locator('[data-live-rest-close]'), info);
  await expect(card.locator('[data-live-rest-find]')).toBeVisible();
});

test('Live map: Find a rest also lists the places that «Keep the map» kept along the route (no signal needed)', async ({ page, context }, info) => {
  await openHome(page, context, info);
  await context.route(/tiles\.openfreemap\.org|wmts\.geo\.admin\.ch|tile\.openstreetmap\.org|opentopomap|rainviewer/, (route) =>
    route.fulfill({ status: 200, contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64') }),
  );
  await context.route(/overpass/, (route) => route.abort());
  await context.grantPermissions(['geolocation']);
  await page.goto('./#/race');
  await tap(page.locator('[data-race-sample-open]'), info);
  await expect(page.locator('[data-race-sample]')).toBeVisible();
  const line = await page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open('pack-generator');
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const g = req.result.transaction('settings').objectStore('settings').get('races');
          g.onsuccess = () => resolve(g.result?.value?.races?.['race-sample']?.route?.line ?? null);
          g.onerror = () => reject(g.error);
        };
      }),
  );
  const i = Math.floor(line.length * 0.4);
  const j = i + 1; // the next point: well inside the 20 km of «Rest stop»
  // a place right beside the route a little ahead, kept the way «Keep the map» keeps it (db.meta poi-search:route:<trip>)
  const rec = { key: 'poi-search:route:race-sample', value: { at: Date.now(), keys: ['food'], list: [{ id: 'node/424242', kind: 'food', name: 'Testbeiz', lat: line[j][0], lon: line[j][1], hours: '' }], mode: 'route', hash: lineHash(line), failed: 0 } };
  await page.evaluate(
    (r) =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open('pack-generator');
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const tx = req.result.transaction('meta', 'readwrite');
          tx.objectStore('meta').put(r);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => reject(tx.error);
        };
      }),
    rec,
  );
  await context.setGeolocation({ latitude: line[i][0], longitude: line[i][1], accuracy: 6 });
  await page.goto('./#/live/race-sample');
  await tap(page.locator('[data-live-start]'), info);
  await expect(page.locator('[data-live-full]')).toBeVisible();
  await sheetFull(page, info);
  const card = page.locator('[data-live-rest]');
  await card.scrollIntoViewIfNeeded();
  await tap(card.locator('[data-live-rest-find]'), info);
  await expect(card.locator('[data-live-rest-row]').filter({ hasText: 'Testbeiz' })).toBeVisible();
});
