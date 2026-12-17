// Bereich: Unterwegs und Karte
// «Fahrt pausieren und später fortsetzen» (Noah 17.12.2026): «Pause bis später» legt die Fahrt beiseite, die Karte «Eine Fahrt,
// die du angefangen hast» bietet Fortsetzen, Beenden und Verwerfen; nichts nimmt eine beiseitegelegte Fahrt von selbst wieder auf.
// Erfundene Daten, falsches GPS, jede Anfrage nach draussen gesperrt.
import { test, expect } from '@playwright/test';
import { tr } from './home0460-fixture.js';
import { MOTION_FULL } from './settle.js';
test.use({ storageState: MOTION_FULL });

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');
const phone = (info) => info.project.name === 'phone';
const tap = (loc, info) => (phone(info) ? loc.tap() : loc.click());
const inDb = (page, store, fn, arg) =>
  page.evaluate(
    ([s, f, a]) =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open('pack-generator');
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction(s, f === 'put' ? 'readwrite' : 'readonly');
          const st = tx.objectStore(s);
          if (f === 'put') {
            st.put(a);
            tx.oncomplete = () => (db.close(), resolve(null));
          } else {
            const g = st.getAll();
            g.onsuccess = () => (db.close(), resolve(g.result));
          }
          tx.onerror = () => reject(tx.error);
        };
      }),
    [store, fn, arg],
  );
const openRows = async (page) => (await inDb(page, 'tracks', 'all')).filter((r) => r.kind === 'rec' && r.open);

const D0 = '2026-10-09';
async function prepare(page, context) {
  const T = tr('de');
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await page.clock.setFixedTime(new Date(`${D0}T09:00:00+02:00`));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/tiles\.openfreemap\.org|wmts\.geo\.admin\.ch|tile\.openstreetmap\.org|opentopomap|rainviewer/, (route) => route.fulfill({ status: 200, contentType: 'image/png', body: PNG }));
  await context.route(/overpass/, (route) => route.fulfill({ json: { elements: [] } }));
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 46.95, longitude: 7.45, accuracy: 8 });
  return T;
}

// a ride the app lost: seven hours ago, three points, never ended
const left = (id) => ({
  id, kind: 'rec', tripId: null, day: D0, startAt: Date.parse(`${D0}T02:00:00+02:00`), endAt: Date.parse(`${D0}T02:20:00+02:00`),
  pts: [[47.0, 8.0, 0], [47.01, 8.0, 600], [47.02, 8.0, 1200]], km: 4.4, open: true, createdAt: `${D0}T00:00:00.000Z`,
});

test('Pause bis später: the ride waits, a reload does not pick it up, Fortsetzen ends the pause', async ({ page, context }, info) => {
  const T = await prepare(page, context);
  await page.goto('./#/live');
  await tap(page.locator('[data-live-start]'), info);
  await expect(page.locator('[data-live-full]')).toBeVisible();
  await tap(page.locator('[data-live-pause]'), info);
  await expect(page.locator('[data-live-paused="hand"]')).toBeVisible();
  const park = page.locator('[data-live-park]');
  await expect(park).toContainText(T('Pause until later'));
  await tap(park, info);
  // the map closes, the ride waits as a card; nothing records any more
  const card = page.locator('[data-live-open-ride]');
  await expect(card).toBeVisible();
  await expect(card).toHaveAttribute('data-live-open-kind', 'parked');
  await expect(page.locator('[data-live-full]')).toHaveCount(0);
  await expect.poll(async () => (await openRows(page))[0]?.parked ?? 0).toBeGreaterThan(0);
  const parked = (await openRows(page))[0];
  expect(parked.breaks.at(-1)[1]).toBe(null);
  // a reload picks nothing up by itself
  await page.reload();
  await expect(card).toBeVisible();
  await expect(page.locator('[data-live-full]')).toHaveCount(0);
  // Fortsetzen: the ride records again and its pause has an end
  await tap(page.locator('[data-live-continue]'), info);
  await expect(page.locator('[data-live-full]')).toBeVisible();
  await expect.poll(async () => (await openRows(page))[0]?.breaks?.at(-1)?.[1] ?? null).not.toBe(null);
  expect((await openRows(page))[0].parked).toBeUndefined();
});

test('A ride the app lost: Beenden keeps it in Touren, Verwerfen asks first and offers Undo', async ({ page, context }, info) => {
  const T = await prepare(page, context);
  await page.goto('./#/live');
  await expect(page.locator('[data-live-start]')).toBeVisible();
  await inDb(page, 'tracks', 'put', left('rec-test-lost-1'));
  await inDb(page, 'tracks', 'put', left('rec-test-lost-2'));
  await page.reload();
  const card = page.locator('[data-live-open-ride]');
  await expect(card).toBeVisible();
  await expect(card).toHaveAttribute('data-live-open-kind', 'left');
  await expect(card).toContainText('4.4');
  await expect(page.locator('[data-live-full]')).toHaveCount(0); // 7 hours old: not picked up by itself
  // Verwerfen: asks first (Cancel keeps it), then deletes, then Undo brings it back
  await tap(page.locator('[data-live-open-discard]'), info);
  const ask = page.getByTestId('ask-delete');
  await expect(ask).toBeVisible();
  await ask.getByRole('button', { name: T('Cancel') }).click();
  await expect(ask).toHaveCount(0);
  expect(await openRows(page)).toHaveLength(2);
  await tap(page.locator('[data-live-open-discard]'), info);
  await page.getByTestId('ask-delete').locator('button.del').click();
  await expect.poll(async () => (await openRows(page)).length).toBe(1);
  await page.getByRole('button', { name: T('Undo'), exact: true }).first().click();
  await expect.poll(async () => (await openRows(page)).length).toBe(2);
  // Beenden: the ride is closed and kept in Touren as a live ride
  await tap(page.locator('[data-live-open-end]'), info);
  await expect.poll(async () => (await openRows(page)).length).toBe(1);
  await expect.poll(async () => (await inDb(page, 'rides', 'all')).filter((r) => r.source === 'live').length).toBe(1);
  const closed = (await inDb(page, 'tracks', 'all')).filter((r) => r.kind === 'rec' && !r.open);
  expect(closed).toHaveLength(1);
});
