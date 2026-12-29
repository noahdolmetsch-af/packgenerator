// Bereich: Heute
// «Favoriten aufräumen» (Noah «alle Befunde lösen» 29.12.2026, Impeccable-Test Favoriten): no tiles that repeat the list (F1), a phone shows the first ten rows (F2),
// favourites with the same name wear a short word (F3), the switch of the app and one «Pin» offer (F4), «Order groups» in the row of the groups (F6),
// the star in the top bar knows the page «Favoriten» (F7). Fictional data, German UI.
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

const view = (id, href, title, group = '') => ({ id, feature: '', href, title, group, name: '', note: '' });

async function start(page, context, pins, groups = []) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await ready(page);
  await put(page, 'settings', [{ key: 'quickLinks.all', value: { groups, pins } }]);
  await page.goto('./#/quick');
  await page.reload();
  await ready(page);
}

test('Favoriten aufraeumen: no tiles that repeat the list, same names wear a word, the switch is the one of the app', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const pins = [
    view('a', '#/flow/training', 'test_data_gtp_ Training'),
    view('b', '#/flow/training?view=list', 'test_data_gtp_ Training'),
    view('c', '#/week', 'test_data_gtp_ Woche'),
  ];
  await start(page, context, pins);

  // F1: «Lately pinned» is the list order itself: no tiles
  await expect(page.locator('[data-fav-row]')).toHaveCount(3);
  await expect(page.locator('[data-fav-top]')).toHaveCount(0);

  // F3: the same name twice: the page and its list view tell themselves apart
  const names = await page.locator('[data-fav-row] .fl-m b').allTextContents();
  expect(names).toContain(`test_data_gtp_ Training · ${DE['Page|quick']}`);
  expect(names).toContain(`test_data_gtp_ Training · ${DE['List|view']}`);
  expect(names).toContain('test_data_gtp_ Woche');

  // F4: the switch of the app, not the box of the browser: 52 px wide, round, and a tap on its line switches it
  const sw = page.locator('[data-quick-marks] input[role="switch"]');
  const box = await sw.boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(48);
  await expect(sw).toBeChecked();
  await page.locator('[data-quick-marks] b').click();
  await expect(sw).not.toBeChecked();
  await page.getByRole('button', { name: DE['Undo'] ?? 'Rückgängig' }).first().click();
  await expect(sw).toBeChecked();

  // F4: the links under the list stand in one row
  const tour = page.locator('[data-quick-tour]');
  const all = page.locator('a[href="#/features"]').last();
  const [a, b] = [await tour.boundingBox(), await all.boundingBox()];
  if (info.project.name !== 'phone') expect(Math.abs(a.y - b.y)).toBeLessThan(a.height); // a phone may wrap them, never stack two wide buttons

  // F7: the window «New favourite» has its «Close» in its head
  await page.getByRole('button', { name: DE['Add a pin'] }).click();
  const add = page.locator('[data-quick-add]');
  await expect(add).toBeVisible();
  await add.locator('[data-quick-add-close]').click();
  await expect(add).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Favoriten aufraeumen: a phone shows ten rows first, «Order groups» stands behind the chip «Groups»', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const phone = info.project.name === 'phone';
  const groups = [{ id: 'g1', std: '', name: 'test_data_gtp_ Winter' }];
  const pins = Array.from({ length: 16 }, (_, i) => view(`p${i}`, `#/trips/x${i}`, `test_data_gtp_ Seite ${i}`, i < 3 ? 'g1' : ''));
  await start(page, context, pins, groups);

  const rows = page.locator('[data-fav-row]');
  if (phone) {
    await expect(rows).toHaveCount(10); // F2
    const more = page.locator('[data-fav-showall]');
    await expect(more).toContainText('16');
    await more.click();
    await expect(rows).toHaveCount(16);
    await page.locator('[data-fav-showfewer]').click();
    await expect(rows).toHaveCount(10);
  } else {
    await expect(rows).toHaveCount(16); // a computer shows every row
    await expect(page.locator('[data-fav-showall]')).toHaveCount(0);
  }

  // F6: «Order groups» stands in the row of the groups (behind the chip «Groups»), not 3000 px below the list
  const toggle = page.locator('[data-fav-groups-toggle]');
  if (await toggle.count()) {
    await expect(page.locator('[data-fav-manage]')).toHaveCount(0);
    await toggle.click();
  }
  const chips = page.locator('[data-fav-chips]');
  await expect(chips.locator('[data-fav-manage]')).toBeVisible();
  await chips.locator('[data-fav-manage]').click();
  await expect(page.locator('[data-fav-groups]')).toBeVisible();

  // F7: the star of the top bar knows the page (phone)
  if (phone) await expect(page.locator('[data-fav-here]')).toHaveAttribute('aria-current', 'page');
  expect(errors).toEqual([]);
});
