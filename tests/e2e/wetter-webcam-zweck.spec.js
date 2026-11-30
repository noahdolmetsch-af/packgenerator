// Bereich: Wetter
// Webcams: jede sagt, wofür sie da ist, und eine Aufräumrunde für die lange nicht geöffneten (Noah 25.10.2026 «bitte umsetzten und fortfahren», früher ein Fall in «a-einzeln»). Erfundene Daten (test_data_gtp_), die Uhr steht auf Freitag 9. Oktober 2026.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';
import { T, PNG, tap, noSideways, setting, data, day } from './einzelideen-fixture.js';

test('Webcams: what each one is for, and a tidy round for the ones not opened for long', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { data: data() });
  await context.route(/cams\.example/, (route) => route.fulfill({ status: 200, contentType: 'image/png', body: PNG }));
  // webcams stay on this device (DEVICE_SETTINGS), so they are not in a backup: written here directly
  await page.evaluate((cams) => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const tx = r.result.transaction('settings', 'readwrite');
      tx.objectStore('settings').put({ key: 'webcams', value: cams });
      tx.oncomplete = () => { r.result.close(); ok(); };
    };
  }), [
    { id: 'wc-1', name: 'test_data_gtp_ Pass', url: 'https://cams.example/pass.jpg', home: false },
    { id: 'wc-2', name: 'test_data_gtp_ Alt', url: 'https://cams.example/alt.jpg', home: false, seen: day(-200) },
  ]);
  await page.goto('./#/wetter?tab=radar');
  const cam = page.locator('[data-webcam]').first();
  await tap(cam.locator('[data-webcam-why-edit]'), info);
  const sheet = page.getByRole('dialog');
  await sheet.locator('input').fill('test_data_gtp_ Schneefallgrenze');
  await tap(sheet.getByRole('button', { name: T('Save') }), info);
  await expect(page.locator('[data-webcam-why]').first()).toContainText('test_data_gtp_ Schneefallgrenze');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  // the rename sheet closes after a save too (it stayed open before, showing the storage key)
  await tap(cam.locator('[data-webcam-rename]'), info);
  await page.getByRole('dialog').locator('input').fill('test_data_gtp_ Passhöhe');
  await tap(page.getByRole('dialog').getByRole('button', { name: T('Save') }), info);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(cam).toContainText('test_data_gtp_ Passhöhe');
  const stale = page.locator('[data-webcam-stale]');
  await expect(stale.locator('summary')).toContainText('(1)');
  await tap(stale.locator('summary'), info);
  await tap(stale.locator('[data-webcam-keep]'), info);
  await expect(stale).toHaveCount(0);
  await expect.poll(async () => (await setting(page, 'webcams'))?.find((c) => c.id === 'wc-2')?.seen).toBe(day(0));
  expect(await noSideways(page)).toBe(0);
  expect(errors).toEqual([]);
});
