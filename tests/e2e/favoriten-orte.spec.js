// Bereich: Heute
// «Orte» bei den Favoriten (Noah 13.12.2026): the places with a star of the route book stand under the favourites, read only; a call link, a map link, the star can be taken away with Undo.
// Fictional data, German UI.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';

async function put(page, store, rows) {
  await page.evaluate(
    ([name, list]) =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => bad(r.error);
        r.onsuccess = () => {
          const tx = r.result.transaction(name, 'readwrite');
          for (const row of list) tx.objectStore(name).put(row);
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => bad(tx.error);
        };
      }),
    [store, rows],
  );
}

test('Favoriten Orte: starred places under the list, sorted by kind of star, call and map links, take the star away with Undo', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await ready(page);
  const star = (id, name, kind, tier, extra = {}) => ({ id, name, kind, sub: '', lat: 46.5, lon: 8.1, phone: '', tier, note: '', at: '2026-12-10', ...extra });
  const stars = {
    a: star('a', 'test_data_gtp_ Brunnen Dorf', 'water', 'maybe'),
    b: star('b', 'test_data_gtp_ Gasthaus Rose', 'food', 'must', { phone: '+41 33 123 45 67', note: 'Küche bis 21 Uhr' }),
    c: star('c', 'test_data_gtp_ Hotel Alpenblick', 'sleep', 'tired', { sub: 'hotel' }),
  };
  await put(page, 'settings', [{ key: 'ort-sterne', value: { stars } }]);
  await page.goto('./#/quick');
  await page.reload();
  await ready(page);

  const sec = page.locator('[data-fav-orte]');
  await expect(sec).toBeVisible();
  await expect(sec.getByRole('heading', { level: 2 })).toContainText(DE['Places|fav']);
  const rows = sec.locator('[data-fav-ort]');
  await expect(rows).toHaveCount(3);
  // the must-stop first, then the tired one, then the maybe
  await expect(rows.nth(0)).toHaveAttribute('data-fav-ort', 'b');
  await expect(rows.nth(1)).toHaveAttribute('data-fav-ort', 'c');
  await expect(rows.nth(2)).toHaveAttribute('data-fav-ort', 'a');
  await expect(rows.nth(0)).toContainText('Küche bis 21 Uhr');
  await expect(rows.nth(0).locator('[data-fav-ort-call]')).toHaveAttribute('href', 'tel:+41331234567');
  await expect(rows.nth(1).locator('[data-fav-ort-call]')).toHaveCount(0);
  await expect(rows.nth(0).locator('a.fo-go')).toHaveAttribute('href', /google\.com\/maps/);

  // the one menu: take the star away, Undo brings it back
  await rows.nth(2).locator('[data-item-menu] button[aria-haspopup="menu"]').click();
  await page.getByRole('menuitem', { name: DE['Delete|item'] }).click();
  await expect(rows).toHaveCount(2);
  await page.getByRole('button', { name: DE['Undo'] ?? 'Rückgängig' }).click();
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(2)).toHaveAttribute('data-fav-ort', 'a');
  expect(errors).toEqual([]);
});

test('Favoriten Orte: without a star nothing shows', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/quick');
  await ready(page);
  await expect(page.locator('[data-fav-orte]')).toHaveCount(0);
});
