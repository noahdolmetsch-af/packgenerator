// Bereich: Unterwegs und Karte
// Live-Karte: «Spar-Anzeige» (Noah «2a» 09.12.2026): after 2 minutes without a touch the screen turns black with only the
// next turn, the pulse and the speed; a touch brings the map back; the pulse tile has a dot in the colour of its zone (a made-up
// Bluetooth belt sends 128 bpm, the max heart rate is 180: zone 3). Plus the row «Send the route to the Edge» on the card
// «Ready for the ride?» (Noah «3a»). Fake GPS, every outside request mocked or blocked (openHome); no sideways scroll.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';
import { sheetFull } from './live-sheet.js';

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');
const phone = (info) => info.project.name === 'phone';
const tap = (loc, info) => (phone(info) ? loc.tap() : loc.click());
const mocks = async (context) => {
  await context.route(/tiles\.openfreemap\.org|wmts\.geo\.admin\.ch|tile\.openstreetmap\.org|opentopomap|rainviewer/, (route) => route.fulfill({ status: 200, contentType: 'image/png', body: PNG }));
  await context.route(/overpass/, (route) => route.fulfill({ json: { elements: [] } }));
  await context.grantPermissions(['geolocation']);
};
// a made-up heart rate belt: Chrome's Web Bluetooth answers with one device that sends 128 bpm twice a second
const BELT = () => {
  const listeners = [];
  const char = {
    addEventListener: (type, fn) => listeners.push(fn),
    removeEventListener: () => {},
    startNotifications: async () => {
      setInterval(() => listeners.forEach((fn) => fn({ target: { value: new DataView(new Uint8Array([0, 128]).buffer) } })), 500);
    },
  };
  const device = {
    id: 'made-up-belt',
    name: 'Test belt',
    addEventListener: () => {},
    gatt: { connect: async () => ({ getPrimaryService: async () => ({ getCharacteristic: async () => char }) }), disconnect: () => {} },
  };
  Object.defineProperty(navigator, 'bluetooth', { value: { requestDevice: async () => device }, configurable: true });
};
// the choices a rider made before: the numbers on top (pulse in the middle) and the max heart rate 180 of «Your zones» (read when the page opens)
const seed = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open('pack-generator');
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const tx = req.result.transaction('settings', 'readwrite');
          tx.objectStore('settings').put({ key: 'live', value: { tiles: ['done', 'hr', 'speed'] } });
          tx.objectStore('settings').put({ key: 'live-pages', value: { v: 1, maxHr: 180, ftp: null, pages: [] } });
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        };
      }),
  );
// an option of the Live map through its own checkbox (a raw IndexedDB write would not reach the page: liveQuery only sees Dexie's own writes)
const option = async (page, key, on = true) => {
  const box = page.locator(`[data-live-opt="${key}"]`);
  await box.evaluate((e) => e.closest('details')?.setAttribute('open', ''));
  await box.setChecked(on);
};
// openHome stands the page clock still (page.clock.setFixedTime): two minutes and a bit without a touch = the fixed time moves on
const idle = async (page) => {
  const at = await page.evaluate(() => Date.now());
  await page.clock.setFixedTime(new Date(at + 130_000));
};

test('Quiet screen: black after 2 minutes with the pulse, a touch brings the map back, off it stays away', async ({ page, context }, info) => {
  await context.addInitScript(BELT); // before the page opens
  const T = await openHome(page, context, info);
  await mocks(context);
  await context.setGeolocation({ latitude: 46.95, longitude: 7.45, accuracy: 8 });
  await seed(page);
  await page.goto('./#/live');
  await option(page, 'sparen');
  await tap(page.locator('[data-live-start]'), info);
  await expect(page.locator('[data-live-full]')).toBeVisible();
  await expect(page.locator('[data-live-spar]')).toHaveCount(0);
  // connect the belt: the pulse tile shows 128 with a dot of zone 3 (70 to 80 % of 180)
  await sheetFull(page, info);
  await tap(page.locator('[data-live-sensor-add="hr"]'), info);
  const tile = page.locator('[data-live-tile="hr"]');
  await expect(tile.locator('b')).toContainText('128', { timeout: 10_000 });
  await expect(tile.locator('[data-live-zone="3"]')).toBeVisible();
  await expect(tile.locator('[data-live-zone]')).toHaveAttribute('aria-label', T('Zone {z}', { z: 3 }));
  await idle(page);
  const spar = page.locator('[data-live-spar]');
  await expect(spar).toBeVisible({ timeout: 10_000 });
  await expect(spar.locator('[data-live-spar-hr] b')).toHaveText('128', { timeout: 10_000 });
  await expect(spar.locator('[data-live-spar-zone]')).toHaveAttribute('data-live-spar-zone', '3');
  // black and covering the whole ride screen
  const box = await page.locator('[data-live-full]').boundingBox();
  const sb = await spar.boundingBox();
  expect(Math.abs(sb.width - box.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(sb.height - box.height)).toBeLessThanOrEqual(1);
  expect(await spar.evaluate((e) => getComputedStyle(e).backgroundColor)).toBe('rgb(0, 0, 0)');
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/spar-${info.project.name}.png` });
  // a touch: the map is back and stays for the next 2 minutes
  await tap(spar, info);
  await expect(spar).toHaveCount(0);
  await expect(page.locator('[data-live-tile]').first()).toBeVisible();
  // with the option off again «Save the screen» alone dims the map, as before, and the quiet screen stays away
  await sheetFull(page, info);
  await option(page, 'sparen', false);
  await option(page, 'dim');
  await idle(page);
  await expect(page.locator('[data-live-dim]')).toBeAttached({ timeout: 10_000 });
  await expect(page.locator('[data-live-spar]')).toHaveCount(0);
});
