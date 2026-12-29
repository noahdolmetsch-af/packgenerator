// Bereich: Heute
// «Favoriten besser sichtbar» (Noah «1-5a» 13.12.2026): «Oft gebraucht» (six tiles by use) above the list, chips by area with the icon of the place, the favourites in the
// sidebar (computer) or behind the star in the top bar (phone), and «View» in the note after a star. Fictional data, German UI.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';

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
const getSetting = (page, key) =>
  page.evaluate(
    (k) =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => bad(r.error);
        r.onsuccess = () => {
          const g = r.result.transaction('settings').objectStore('settings').get(k);
          g.onsuccess = () => (r.result.close(), ok(g.result?.value ?? null));
          g.onerror = () => bad(g.error);
        };
      }),
    key,
  );

test('Favoriten sichtbar: Oft gebraucht by use, chips by area, sidebar or star in the top bar, View after a star', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const phone = info.project.name === 'phone';
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await ready(page);
  const pins = [
    { id: 'p-f.live', feature: 'f.live', group: '', name: '', note: '' },
    { id: 'p-f.heatmap', feature: 'f.heatmap', group: '', name: '', note: '' },
    { id: 'p-week', feature: '', href: '#/week', title: 'test_data_gtp_ Woche', group: '', name: '', note: '' },
    { id: 'p-bikes', feature: '', href: '#/bikes', title: 'test_data_gtp_ Velos', group: '', name: '', note: '' },
    { id: 'p-f.sos', feature: 'f.sos', group: '', name: '', note: '' },
  ];
  // the page opened on most days leads: bikes (3 days), then week (2 days), then the pin that was only tapped
  const days = { '#/bikes': [plusDays(-3), plusDays(-2), plusDays(-1)], '#/week': [plusDays(-2), plusDays(-1)] };
  const usedKey = `quickLinks.used.${phone ? 'phone' : 'computer'}`;
  await put(page, 'settings', [
    { key: 'quickLinks.all', value: { groups: [], pins } },
    { key: usedKey, value: { start: plusDays(-20), recent: [], days, used: { 'p-f.sos': plusDays(-1) }, no: {}, keep: {}, opened: {} } },
  ]);
  await page.goto('./#/quick');
  await page.reload();
  await ready(page);

  // 2a: «Oft gebraucht» stands above the list; the ranking is the use, the list below keeps every favourite
  const top = page.locator('[data-fav-top="use"]');
  await expect(top).toBeVisible();
  await expect(top.getByRole('heading', { level: 2 })).toHaveText(DE['Often used|fav']);
  const tiles = top.locator('[data-fav-tile]');
  await expect(tiles.first()).toHaveAttribute('data-fav-tile', '#/bikes');
  await expect(tiles.nth(1)).toHaveAttribute('data-fav-tile', '#/week');
  await expect(tiles.nth(2)).toHaveAttribute('data-fav-tile', 'f.sos');
  await expect(tiles).toHaveCount(3); // only what was used; the others are in the list
  await expect(page.locator('[data-fav-row]')).toHaveCount(5);

  // 3a: chips by area, every row wears the icon of its area; a chip filters
  await expect(page.locator('[data-fav-icon]')).toHaveCount(5);
  const areas = page.locator('[data-fav-area]');
  expect(await areas.count()).toBeGreaterThan(1);
  await page.locator('[data-fav-area="bikes"]').click();
  await expect(page.locator('[data-fav-row]')).toHaveCount(1);
  await expect(page.locator('[data-fav-row]')).toHaveAttribute('data-fav-row', '#/bikes');
  await page.locator('[data-fav-chip-all]').click();
  await expect(page.locator('[data-fav-row]')).toHaveCount(5);

  // 1a: on a computer the favourites stand in the sidebar, on a phone behind the star in the top bar; the use is counted
  if (!phone) {
    const side = page.locator('.side [data-side-favs]');
    await expect(side).toBeVisible();
    await expect(side.locator('[data-side-fav]').first()).toHaveAttribute('data-side-fav', '#/bikes');
    await side.locator('[data-side-fav="#/week"]').click();
    await expect(page).toHaveURL(/#\/week/);
    await expect.poll(() => getSetting(page, usedKey).then((v) => v?.used?.['p-week'] ?? null)).toBe(plusDays(0));
  } else {
    await expect(page.locator('.side')).toHaveCount(0);
    // «Favoriten aufräumen» (Noah 29.12.2026, F7): on the page «Favoriten» itself the star says «you are here» and opens nothing
    await expect(page.locator('[data-fav-open][data-fav-here]')).toHaveAttribute('aria-current', 'page');
    await page.goto('./#/trips');
    await ready(page);
    await expect(page.locator('[data-fav-open]:not([data-fav-here])')).toBeVisible();
    await page.locator('[data-fav-open]').click();
    const sheet = page.locator('[data-fav-sheet]');
    await expect(sheet).toBeVisible();
    await expect(sheet.locator('[data-fav-sheet-row]').first()).toHaveAttribute('data-fav-sheet-row', '#/bikes');
    await expect(sheet.locator('[data-fav-all-link]')).toBeInViewport();
    await sheet.locator('[data-fav-sheet-row="#/week"]').click();
    await expect(page).toHaveURL(/#\/week/);
  }

  // 5a: the note after a star leads to the page with all favourites
  await page.goto('./#/trips');
  await ready(page);
  const mark = page.locator('[data-pinview^="#/trips"]');
  await expect(mark).toBeVisible({ timeout: 10_000 });
  await expect.poll(() => getSetting(page, usedKey).then((v) => (v?.recent ?? []).some((r) => r.href.startsWith('#/trips')))).toBe(true);
  await mark.click();
  await expect(mark).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-toast-action]').click();
  await expect(page).toHaveURL(/#\/quick$/);
  await expect(page.locator('[data-fav-row]')).toHaveCount(6);
  expect(errors).toEqual([]);
});
