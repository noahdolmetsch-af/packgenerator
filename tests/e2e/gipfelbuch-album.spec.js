// Bereich: Gipfelbuch und Rückblick
// «Gipfelbuch als Sammelalbum» (Noah «1b 2a 3a 4a 5a» 19.12.2026): the album is the first view, a card per place in the year
// of its first visit, with its stamps; the «…» of a card deletes with a question and Undo; the view you chose stays; a
// collection is a page with grey places and «I was there». On a phone and a computer, in German. Fictional data only.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';

const T = (en, vars) => {
  const s = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};

const pl = (id, name, sport, ele, lat, lon) => ({ id, name, sport, ele, lat, lon, label: '', note: '', createdAt: '2026-01-01T10:00:00.000Z' });
const book = {
  places: [pl('gbp_alb1', 'Testpass Hoch', 'bike', 2224, 46.73, 8.45), pl('gbp_alb2', 'Testgipfel Nebel', 'hike', 870, 47.35, 8.49), pl('gbp_alb3', 'Testgipfel Alt', 'hike', 1115, 47.29, 8.87)],
  visits: [
    { id: 'gbv_alb1', placeId: 'gbp_alb1', day: '2026-08-14', ref: 'hand', hm: null },
    { id: 'gbv_alb2', placeId: 'gbp_alb2', day: '2026-11-29', ref: 'hand', hm: null, wx: { tmin: 1, tmax: 4, mm: 0 } },
    { id: 'gbv_alb3', placeId: 'gbp_alb3', day: '2025-01-11', ref: 'hand', hm: null },
    { id: 'gbv_alb4', placeId: 'gbp_alb3', day: '2026-03-02', ref: 'hand', hm: null },
  ],
  dismissed: [],
};
const fog = { days: [{ id: 'fog-test-1', date: '2026-11-29', title: 'Testnebel', topM: 800 }] };

async function open(page, context, hash = '#/flow/gipfelbuch') {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    localStorage.setItem('lang', 'de');
    localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow/gipfelbuch');
  await expect(page.locator('main')).toBeVisible();
  await page.evaluate(async ({ book, fog }) => {
    const db = await new Promise((res, rej) => {
      const r = indexedDB.open('pack-generator');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    await new Promise((res, rej) => {
      const tx = db.transaction(['settings'], 'readwrite');
      tx.objectStore('settings').put({ key: 'gipfelbuch', value: book });
      tx.objectStore('settings').put({ key: 'fogSeaDays', value: fog });
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
    db.close();
  }, { book, fog });
  await page.goto(`./${hash}`);
  await page.reload();
  await expect(page.locator('main h1').first()).toBeVisible();
  return errors;
}
const noSideScroll = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

test('Gipfelbuch album: cards by year with stamps, delete with Undo, the view stays', async ({ page, context }) => {
  const errors = await open(page, context);
  const main = page.locator('main');
  const album = main.locator('[data-gb-album]');
  await expect(album).toBeVisible();
  await expect(main.locator('[data-gb-views] [data-key="album"]')).toHaveAttribute('aria-pressed', 'true');

  // the year of the first visit, newest first; a place visited twice shows «2×» and stands in its first year
  await expect(album.locator('[data-gb-album-year]')).toHaveText([/^2026/, /^2025/]);
  await expect(album.locator('[data-gb-album-year="2025"] + * [data-gb-card="Testgipfel Alt"]')).toContainText('2×');
  // stamps: the first pass over 2000 m, above the fog, in winter
  await expect(album.locator('[data-gb-card="Testpass Hoch"] [data-gb-stamp="pass2000"]')).toBeVisible();
  await expect(album.locator('[data-gb-card="Testgipfel Nebel"] [data-gb-stamp="fog"]')).toHaveText(T('Above the fog'));
  await expect(album.locator('[data-gb-card="Testgipfel Nebel"] [data-gb-card-temp]')).toContainText('4°');
  await expect(album.locator('[data-gb-card="Testgipfel Alt"] [data-gb-stamp="winter"]')).toHaveText(T('In winter|gb'));
  for (const c of await album.locator('[data-gb-card]').all()) expect(await c.locator('[data-gb-stamp]').count()).toBeLessThanOrEqual(2);
  await noSideScroll(page);

  // the «…» of a card: Delete asks in the app's window, then offers Undo
  const card = album.locator('[data-gb-card="Testgipfel Alt"]');
  await card.getByRole('button', { name: T('More for {name}', { name: 'Testgipfel Alt' }) }).click();
  await page.locator('[role="menuitem"][data-menu="remove"]').first().click();
  const ask = page.locator('dialog[open]').filter({ hasText: 'Testgipfel Alt' }).last();
  await expect(ask).toBeVisible();
  await ask.locator('.btn.del').click();
  await expect(album.locator('[data-gb-card="Testgipfel Alt"]')).toHaveCount(0);
  await page.getByRole('button', { name: T('Undo') }).first().click();
  await expect(album.locator('[data-gb-card="Testgipfel Alt"]')).toBeVisible();

  // the view you chose stays on this device
  await main.locator('[data-gb-views] [data-key="list"]').click();
  await expect(main.locator('[data-gb-place="Testpass Hoch"]')).toBeVisible();
  await page.reload();
  await expect(main.locator('[data-gb-place="Testpass Hoch"]')).toBeVisible();
  await expect(main.locator('[data-gb-album]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Gipfelbuch album: a collection is a page with grey places and I was there', async ({ page, context }) => {
  const errors = await open(page, context, '#/flow/gipfelbuch?view=colls');
  const colls = page.locator('main [data-gb-colls]');
  await colls.locator('[data-gb-coll="haus"]').click();
  const pageHead = colls.locator('[data-gb-page="haus"]');
  await expect(pageHead).toContainText(/· 2 /); // Testgipfel Nebel and Testgipfel Alt lie on two of the house mountains
  await expect(pageHead.locator('.hb')).toHaveCount(0); // no bar, no goal
  const slot = colls.locator('[data-gb-slot]').first();
  await expect(slot).toBeVisible();
  await slot.locator('[data-gb-there]').click();
  const sheet = page.locator('[data-place-sheet]');
  await expect(sheet).toBeVisible();
  await sheet.locator('[data-gb-save]').click();
  await expect(sheet).toBeHidden();
  await expect(pageHead).toContainText(/· 3 /);
  await expect(colls.locator('[data-gb-card]')).toHaveCount(3);
  await noSideScroll(page);
  expect(errors).toEqual([]);
});

test('Gipfelbuch album: a long collection shows six grey places, then show all; hide is a quiet link', async ({ page, context }) => {
  // Design test 20.12.2026 F-18 and F-19: «Alle Viertausender» drew 24 grey cards (page 4000 px on a phone), and
  // «Diese Liste ausblenden» looked like a grey browser button.
  const errors = await open(page, context, '#/flow/gipfelbuch?view=colls');
  const colls = page.locator('main [data-gb-colls]');
  await colls.locator('[data-gb-coll="vier"]').click();
  await expect(colls.locator('[data-gb-page="vier"]')).toBeVisible();
  await expect(colls.locator('[data-gb-slot]')).toHaveCount(6);
  const more = colls.locator('[data-gb-slots-all]');
  await expect(more).toBeVisible();
  const total = Number((await more.innerText()).match(/\d+/)[0]);
  expect(total).toBeGreaterThan(6);
  const hide = colls.locator('[data-gb-list-hide]');
  await expect(hide).toHaveText(T('Hide this list'));
  const look = await hide.evaluate((el) => { const s = getComputedStyle(el); return { border: s.borderTopWidth, bg: s.backgroundColor, line: s.textDecorationLine }; });
  expect(look).toEqual({ border: '0px', bg: 'rgba(0, 0, 0, 0)', line: 'underline' });
  await more.click();
  await expect(colls.locator('[data-gb-slot]')).toHaveCount(total);
  await expect(more).toHaveCount(0);
  await noSideScroll(page);
  expect(errors).toEqual([]);
});
