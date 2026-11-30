// Bereich: Touren
// «Stern an Packseite und Tour, Suche mit Favoriten» (Noah 29.11.2026 «b»): the star in the head of a tour (packing step: the packing
// list, other steps: the tour), the line on Heute («In 6 Tagen · 24 von 32 gepackt») and the empty search with favourites first. Fictional data, German UI.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';

const P = 'test_data_gtp_';
const plusDays = (n) => {
  const d = new Date(`${new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' })}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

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

test('Favoriten: the star in the head of a tour, the line on Heute and the search with favourites first', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await ready(page);
  const entries = Array.from({ length: 32 }, (_, k) => ({ itemId: `${P}i${k}`, slot: 'seat', qty: 1, packed: k < 24 }));
  await put(page, 'trips', [{ id: `${P}jura`, title: `${P}Jura`, domain: 'bikepacking', startDate: plusDays(6), days: 3, status: 'planned', entries, ready: [], route: { km: 312 }, wx: { min: 4, max: 12 }, arrival: 'train' }]);
  await put(page, 'settings', [{ key: 'quickLinks.phone', value: { groups: [{ id: 'g1', std: '', name: 'Meine' }], pins: [] } }, { key: 'quickLinks.computer', value: { groups: [{ id: 'g1', std: '', name: 'Meine' }], pins: [] } }]);
  await page.evaluate((id) => localStorage.setItem('pack.currentTrip', id), `${P}jura`);

  // the packing step: the star makes the packing list a favourite, a second tap takes it out
  await page.goto('./#/pack?day');
  await page.reload();
  await ready(page);
  const star = page.locator('[data-fav-star]').first();
  await expect(star).toBeVisible();
  await expect(star).toHaveAttribute('aria-pressed', 'false');
  const box = await star.boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize().width);
  await expect(page.locator('[data-pinview]')).toHaveCount(0); // no second star at the title
  await star.click();
  await expect(star).toHaveAttribute('aria-pressed', 'true');
  await expect(star).toHaveAttribute('data-fav-href', '#/pack?day');
  await star.click();
  await expect(star).toHaveAttribute('aria-pressed', 'false');
  await star.click();
  await expect(star).toHaveAttribute('aria-pressed', 'true');

  // the evaluation step: the tour itself
  await page.goto(`./#/tour/${encodeURIComponent(`t:${P}jura`)}`);
  await ready(page);
  const star2 = page.locator('[data-fav-star]').first();
  await expect(star2).toBeVisible();
  await expect(star2).toHaveAttribute('aria-pressed', 'false');
  await star2.click();
  await expect(star2).toHaveAttribute('aria-pressed', 'true');

  // Heute: the chips say how much is packed and when the tour is
  await page.goto('./#/');
  await ready(page);
  const chips = page.locator('[data-pins-compact] .pr-pin');
  await expect(chips.filter({ hasText: DE['Packing list|fav'] })).toContainText(DE['{p} of {n} packed'].replace('{p}', '24').replace('{n}', '32'));
  const tour = page.locator('[data-pins-compact] [data-pin^="#/tour/"]'); // the name is the one the tour page shows
  await expect(tour).toContainText(DE['In {n} days|fav'].replace('{n}', '6'));

  // the empty search: favourites first, then «Zuletzt geöffnet», then the topics
  if (info.project.name === 'phone') await page.locator('.search button.icon').first().click();
  else await page.locator('input[type=search]:visible').first().click();
  const favs = page.locator('[data-search-favs]');
  await expect(favs).toBeVisible();
  await expect(favs.locator('[data-search-fav]')).toHaveCount(2);
  const y = (sel) => page.locator(sel).first().evaluate((el) => el.getBoundingClientRect().top);
  await expect(page.locator('[data-search-topics]')).toBeVisible();
  expect(await y('[data-search-favs]')).toBeLessThan(await y('[data-search-topics]'));
  await expect(favs).toContainText(DE['In {n} days|fav'].replace('{n}', '6'));
  await favs.locator('[data-search-fav]').first().click();
  await expect(page).toHaveURL(/#\/pack\?day|#\/tour\//);
  expect(errors).toEqual([]);
});
