// Bereich: Material
// «Teil per Foto» (Noah 17.12.2026 «1a 2b 3a 4a 5a»): «Mit Foto» in Material starts a new item with a photo. The photo is kept
// small (600 px), the fields are only suggestions, only the name is a must, a thing you may own already is named, and
// «Speichern, nächstes Teil» starts again. Fictional data (material0472-fixture.js), German UI.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';
import { materialFixture } from './material0472-fixture.js';

async function openGear(page, context, info) {
  await openHome(page, context, info, { data: materialFixture() });
  await page.goto('./#/gear');
  await expect(page.getByRole('heading', { level: 1, name: 'Material' })).toBeVisible();
}
const allItems = (page) =>
  page.evaluate(
    () =>
      new Promise((res, rej) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => rej(r.error);
        r.onsuccess = () => {
          const g = r.result.transaction('items').objectStore('items').getAll();
          g.onsuccess = () => (r.result.close(), res(g.result));
          g.onerror = () => rej(g.error);
        };
      }),
  );
/** A 1600 x 1200 test photo, made in the page (no file in the repo). */
const photo = (page) =>
  page.evaluate(async () => {
    const c = document.createElement('canvas');
    c.width = 1600;
    c.height = 1200;
    const x = c.getContext('2d');
    x.fillStyle = '#c96';
    x.fillRect(0, 0, 1600, 1200);
    x.fillStyle = '#222';
    x.fillRect(200, 200, 600, 300);
    const b = await new Promise((r) => c.toBlob(r, 'image/png'));
    return Array.from(new Uint8Array(await b.arrayBuffer()));
  });
const dlg = (page) => page.locator('dialog[data-foto-teil]');

test('a photo starts a new item: small photo, only the name is a must, saved with source photo', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openGear(page, context, info);
  await page.locator('[data-gear-foto]').click();
  await expect(dlg(page)).toBeVisible();
  await expect(dlg(page).getByRole('heading', { name: 'Teil per Foto' })).toBeVisible();
  await dlg(page).locator('[data-foto-file]').setInputFiles({ name: 'teil.png', mimeType: 'image/png', buffer: Buffer.from(await photo(page)) });
  await expect(dlg(page).locator('img.ft-photo')).toBeVisible();
  await expect(dlg(page).locator('[data-foto-read]')).toBeVisible({ timeout: 30_000 });
  // no name: a calm message, nothing saved
  await dlg(page).locator('[data-foto-save]').click();
  await expect(dlg(page).getByRole('alert')).toContainText('Name');
  await dlg(page).locator('[data-foto-name]').fill('test_data_gtp_ Stirnlampe');
  await dlg(page).locator('[data-foto-brand]').fill('test_data_gtp_ Lumo');
  await dlg(page).locator('[data-foto-artno]').fill('X-100');
  await dlg(page).locator('[data-foto-cat]').selectOption({ index: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  await dlg(page).locator('[data-foto-save]').click();
  await expect(dlg(page)).toHaveCount(0);
  const made = (await allItems(page)).find((i) => i.name === 'test_data_gtp_ Stirnlampe');
  expect(made).toBeTruthy();
  expect(made.sources).toBe('photo');
  expect(made.artNo).toBe('X-100');
  expect(made.brand).toBe('test_data_gtp_ Lumo');
  expect(made.photo).toMatch(/^data:image\/jpeg/);
  expect(made.weightG).toBeNull();
  // the stored photo is small: at most 600 px on the long side
  const size = await page.evaluate(async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    return Math.max(img.width, img.height);
  }, made.photo);
  expect(size).toBeLessThanOrEqual(600);
  expect(errors).toEqual([]);
});

test('a thing you may own already is named, and Save next item starts again', async ({ page, context }, info) => {
  await openGear(page, context, info);
  const first = { id: 'ZZ01', name: 'test_data_gtp_ Hilfsteil', brand: 'test_data_gtp_ Marke', model: 'M1', category: 'light', weightG: 50, qty: 1, weightStatus: 'measured', ownership: 'owned', defaultBag: 'top', domains: ['bikepacking'], sets: [] };
  await page.evaluate(
    (rec) =>
      new Promise((res, rej) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => rej(r.error);
        r.onsuccess = () => {
          const tx = r.result.transaction('items', 'readwrite');
          tx.objectStore('items').put(rec);
          tx.oncomplete = () => (r.result.close(), res());
          tx.onerror = () => rej(tx.error);
        };
      }),
    first,
  );
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Material' })).toBeVisible();
  await page.locator('[data-gear-foto]').click();
  await dlg(page).locator('[data-foto-file]').setInputFiles({ name: 'teil.png', mimeType: 'image/png', buffer: Buffer.from(await photo(page)) });
  await expect(dlg(page).locator('[data-foto-name]')).toBeVisible();
  await dlg(page).locator('[data-foto-brand]').fill(first.brand);
  await dlg(page).locator('[data-foto-model]').fill(first.model);
  await expect(dlg(page).locator('[data-foto-dup]')).toContainText(first.name);
  await dlg(page).locator('[data-foto-name]').fill('test_data_gtp_ Zweites Teil');
  await dlg(page).locator('[data-foto-next]').click();
  await expect(dlg(page).locator('[data-foto-done]')).toContainText('Zweites Teil');
  await expect(dlg(page).locator('[data-foto-file]')).toHaveCount(1);
  expect((await allItems(page)).some((i) => i.name === 'test_data_gtp_ Zweites Teil')).toBe(true);
});

test('an item with a photo shows it small before its name in the list, and the rows without one keep the place', async ({ page, context }, info) => {
  await openGear(page, context, info);
  const all = await allItems(page);
  const pic = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k=';
  await page.evaluate(
    ([id, src]) =>
      new Promise((res, rej) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => rej(r.error);
        r.onsuccess = () => {
          const tx = r.result.transaction('items', 'readwrite');
          const st = tx.objectStore('items');
          const g = st.get(id);
          g.onsuccess = () => st.put({ ...g.result, photo: src });
          tx.oncomplete = () => (r.result.close(), res());
          tx.onerror = () => rej(tx.error);
        };
      }),
    [all[0].id, pic],
  );
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Material' })).toBeVisible();
  await page.getByRole('button', { name: 'Alle aufklappen' }).click();
  await expect(page.locator('li.fr [data-item-thumb]')).toHaveCount(1);
  // every other row keeps the same place, so the names stand in one column
  const rows = await page.locator('li.fr').count();
  expect(await page.locator('li.fr .ithumb').count()).toBe(rows);
});
