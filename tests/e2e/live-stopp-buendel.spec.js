// Bereich: Unterwegs und Karte
// Noah 22.12.2026 «a) Ja, bündeln («12»)»: on the live map many stops near each other were a field of small
// symbols. Under zoom 14 they are one circle with their number; from zoom 14 on they are single stops again.
// Made-up sample race, every outside request mocked.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';
import { sheetFull } from './live-sheet.js';

const phone = (info) => info.project.name === 'phone';
const tap = (loc, info) => (phone(info) ? loc.tap() : loc.click());
const tiles = (context) =>
  context.route(/tiles\.openfreemap\.org|wmts\.geo\.admin\.ch|tile\.openstreetmap\.org|opentopomap|rainviewer/, (route) =>
    route.fulfill({ status: 200, contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64') }),
  );

test('Live map: many stops near each other are one circle with a number under zoom 14', async ({ page, context }, info) => {
  await openHome(page, context, info);
  await tiles(context);
  let near = null;
  await context.route(/overpass/, (route) =>
    route.fulfill({
      json: {
        elements: near
          ? Array.from({ length: 14 }, (_, k) => ({ type: 'node', id: 900 + k, lat: near.lat + k * 0.00004, lon: near.lon + k * 0.00004, tags: { amenity: 'drinking_water', name: `test_data_gtp_ Brunnen ${k}` } }))
          : [],
      },
    }),
  );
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
  near = { lat: line[i + 2][0], lon: line[i + 2][1] };
  await page.goto('./#/live/race-sample');
  await tap(page.locator('[data-live-start]'), info);
  await expect(page.locator('[data-live-full]')).toBeVisible();
  await sheetFull(page, info);
  const btn = page.locator('[data-live-stops] .rc-acts button');
  await btn.scrollIntoViewIfNeeded();
  await tap(btn, info);
  await expect(page.locator('[data-live-stop-row="water"]').first()).toBeVisible({ timeout: 15_000 });
  // the sheet down, the map free
  const sh = page.locator('[data-live-sheet]');
  const toggle = page.locator('[data-live-sheet-toggle]');
  for (let k = 0; k < 3 && (await sh.getAttribute('data-live-sheet')) !== 'peek'; k++) {
    if (phone(info)) await toggle.tap();
    else await toggle.click();
  }
  const map = page.locator('.mv-map').first();
  await expect(map).toHaveAttribute('data-map-ready', '');
  const zoom = async () => Number(((await map.getAttribute('data-map-view')) ?? '99').split(' ')[0]);
  const box = await map.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 3);
  // zoomed out (the map shows the stretch around you): near stops are one circle with their number
  await expect.poll(zoom, { timeout: 20_000 }).toBeLessThan(14);
  await expect.poll(async () => Number((await map.getAttribute('data-map-clusters')) ?? '0'), { timeout: 20_000 }).toBeGreaterThan(0);
  const sizes = ((await map.getAttribute('data-map-cluster-sizes')) ?? '').split(' ').map(Number);
  expect(sizes.reduce((a, b) => a + b, 0)).toBeGreaterThanOrEqual(2);
  // zoomed in from 14: single stops, no circle with a number
  const plus = page.locator('.maplibregl-ctrl-zoom-in').first();
  await expect
    .poll(
      async () => {
        await plus.click();
        return zoom();
      },
      { timeout: 30_000 },
    )
    .toBeGreaterThanOrEqual(14);
  await expect.poll(async () => (await map.getAttribute('data-map-clusters')) ?? '1', { timeout: 20_000 }).toBe('0');
});
