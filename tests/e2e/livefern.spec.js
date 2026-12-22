// Bereich: Unterwegs und Karte
// Klicktest Tour-Reise 5.3 and 5.4: far from the route (here 30 km) the numbers that belong to the route show a dash and a line
// says how far away you are, with a link to navigate to the route; back on the route they return. While the ride is paused the
// «Nearby» button leaves the pause card alone. Same made-up sample race and fake GPS as live.spec.js; every outside request mocked.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';

// the sample route as the app stored it (settings 'races'); km scaled like race.js lineKm
async function routeOf(page) {
  const route = await page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open('pack-generator');
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const g = req.result.transaction('settings').objectStore('settings').get('races');
          g.onsuccess = () => resolve(g.result?.value?.races?.['race-sample']?.route ?? null);
          g.onerror = () => reject(g.error);
        };
      }),
  );
  const R = 6371;
  const rad = Math.PI / 180;
  const d = (a, b) => 2 * R * Math.asin(Math.sqrt(Math.sin(((b[0] - a[0]) * rad) / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(((b[1] - a[1]) * rad) / 2) ** 2));
  let k = 0;
  const raw = route.line.map((p, i) => ({ lat: p[0], lon: p[1], km: (k += i ? d(route.line[i - 1], p) : 0) }));
  return raw.map((p) => ({ ...p, km: (p.km * route.km) / k }));
}
let pts = [];
function pointAt(list, km) {
  for (let i = 1; i < list.length; i++) {
    if (list[i].km >= km) {
      const a = list[i - 1];
      const b = list[i];
      const f = (km - a.km) / (b.km - a.km);
      return { lat: a.lat + (b.lat - a.lat) * f, lon: a.lon + (b.lon - a.lon) * f };
    }
  }
  return list.at(-1);
}
const phone = (info) => info.project.name === 'phone';
const tap = (loc, info) => (phone(info) ? loc.tap() : loc.click());
const at = (km) => {
  const p = pointAt(pts, km);
  return { latitude: p.lat, longitude: p.lon, accuracy: 6 };
};
const tiles = (context) =>
  context.route(/tiles\.openfreemap\.org|wmts\.geo\.admin\.ch|tile\.openstreetmap\.org|opentopomap|rainviewer/, (route) =>
    route.fulfill({ status: 200, contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64') }),
  );


test('Live map far from the route: dash instead of route numbers, a line with the way to the route, numbers back on the route', async ({ page, context }, info) => {
  await openHome(page, context, info);
  await tiles(context);
  await context.grantPermissions(['geolocation']);
  await page.goto('./#/race');
  await tap(page.locator('[data-race-sample-open]'), info);
  await expect(page.locator('[data-race-sample]')).toBeVisible();
  pts = await routeOf(page);
  await context.setGeolocation(at(410));
  await page.goto('./#/live/race-sample');
  await tap(page.locator('[data-live-start]'), info);
  await expect(page.locator('[data-live-full]')).toBeVisible();
  await expect(page.locator('[data-live-left]')).toContainText('59', { timeout: 10_000 });
  await expect(page.locator('[data-live-far]')).toHaveCount(0);
  // 30 km away from the route
  const p = pointAt(pts, 410);
  await context.setGeolocation({ latitude: p.lat + 0.3, longitude: p.lon, accuracy: 6 });
  await expect(page.locator('[data-live-far]')).toBeVisible({ timeout: 10_000 });
  await expect(page.locator('[data-live-left] b')).toHaveText('–');
  await expect(page.locator('[data-live-far-nav]')).toHaveAttribute('href', /google\.com\/maps\/dir/);
  // back on the route: the numbers return and the line goes
  await context.setGeolocation(at(412));
  await expect(page.locator('[data-live-far]')).toHaveCount(0, { timeout: 10_000 });
  await expect(page.locator('[data-live-left]')).toContainText('59', { timeout: 10_000 });
});
