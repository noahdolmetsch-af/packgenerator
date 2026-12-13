// Bereich: Unterwegs und Karte
// Live-Karte liest den Stern (Noah «1a 2a 3a 4b 5a» 13.12.2026): a tap on the star at a stop of the live map keeps it once (settings «ort-sterne», the same star as in the Routenbuch),
// the row says which kind of star it is, the next-stop line shows the star, a second tap takes it back. Never a voice and no line on the quiet screen (4b). Made-up sample race, every outside request mocked.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';
import { sheetFull } from './live-sheet.js';

const phone = (info) => info.project.name === 'phone';
const tap = (loc, info) => (phone(info) ? loc.tap() : loc.click());
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');
const stored = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open('pack-generator');
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const g = req.result.transaction('settings').objectStore('settings').get('ort-sterne');
          g.onsuccess = () => resolve(g.result?.value ?? null);
          g.onerror = () => reject(g.error);
        };
      }),
  );

test('Live map: a star at a stop is kept once, shows its kind in the list and the next-stop line, and a second tap takes it back', async ({ page, context }, info) => {
  await openHome(page, context, info);
  await context.route(/tiles\.openfreemap\.org|wmts\.geo\.admin\.ch|tile\.openstreetmap\.org|opentopomap|rainviewer/, (route) => route.fulfill({ status: 200, contentType: 'image/png', body: PNG }));
  await context.route(/overpass/, (route) => route.fulfill({ json: { elements: [] } }));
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
  await context.setGeolocation({ latitude: line[i][0], longitude: line[i][1], accuracy: 6 });
  await page.goto('./#/live/race-sample');
  await tap(page.locator('[data-live-start]'), info);
  await expect(page.locator('[data-live-full]')).toBeVisible();
  await sheetFull(page, info);

  const row = page.locator('[data-live-stop-row]').first();
  await row.scrollIntoViewIfNeeded();
  await expect(row).toBeVisible();
  await expect(page.locator('[data-live-star-tier]')).toHaveCount(0);
  const star = row.locator('[data-star]');
  await expect(star).toHaveAttribute('aria-pressed', 'false');
  await tap(star, info);
  await expect(star).toHaveAttribute('aria-pressed', 'true');
  // kept once, in the one place of the stars, with a copy of the facts
  const v = await stored(page);
  const keep = Object.values(v.stars);
  expect(keep).toHaveLength(1);
  expect(keep[0].tier).toBe('must');
  expect(keep[0].id).toBe(await star.getAttribute('data-star'));
  // the row names the kind of star, and the next-stop line shows it too (the first row is the next stop)
  await expect(row.locator('[data-live-star-tier="must"]')).toBeVisible();
  await expect(page.locator('[data-live-next] [data-live-star-tier="must"]')).toHaveCount(1);
  // a second tap takes the star back
  await tap(star, info);
  await expect(star).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('[data-live-star-tier]')).toHaveCount(0);
  expect(Object.keys((await stored(page)).stars)).toHaveLength(0);
});
