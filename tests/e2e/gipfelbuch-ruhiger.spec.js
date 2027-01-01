// Bereich: Gipfelbuch und Rückblick
// «Gipfelbuch ruhiger» (Noah «ja 1a 2a 3a 4a 5a» 01.01.2027, Impeccable-Test): the two newest years of the album stand open and every
// older year is one line; the three numbers show the year before until the new year has a visit; a pass keeps the word «Pass» on a
// mountain bike; cards of a row are equally tall; lists with your places come first; the map head counts places without a position.
// On a phone and a computer, in German. Fictional data only.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';

const T = (en, vars) => {
  const s = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};
const pl = (id, name, sport, ele, lat, lon) => ({ id, name, sport, ele, lat, lon, label: '', note: '', createdAt: '2020-01-01T10:00:00.000Z' });

async function open(page, context, hash, Y) {
  // three years back from the year before «now»: no visit in the current year, as on 1 January
  const book = {
    places: [pl('gbp_r1', 'Testpass Nord', 'xc', 2150, 46.73, 8.45), pl('gbp_r2', 'Testgipfel Nebel', 'hike', 870, 47.35, 8.49), pl('gbp_r3', 'Testgipfel Alt', 'hike', 1115, 47.29, 8.87), pl('gbp_r4', 'Testtrail Mitte', 'xc', 640, 47.1, 8.2), pl('gbp_r5', 'Testhalle ohne Ort', 'other', null, null, null)],
    visits: [
      { id: 'gbv_r1', placeId: 'gbp_r1', day: `${Y - 1}-08-14`, ref: 'hand', hm: null },
      { id: 'gbv_r2', placeId: 'gbp_r2', day: `${Y - 1}-06-03`, ref: 'hand', hm: null },
      { id: 'gbv_r3', placeId: 'gbp_r3', day: `${Y - 2}-05-11`, ref: 'hand', hm: null },
      { id: 'gbv_r4', placeId: 'gbp_r4', day: `${Y - 3}-04-02`, ref: 'hand', hm: null },
      { id: 'gbv_r5', placeId: 'gbp_r5', day: `${Y - 3}-03-01`, ref: 'hand', hm: null },
    ],
    dismissed: [],
  };
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    localStorage.setItem('lang', 'de');
    localStorage.setItem('whatsnew.seen', '9.9.9');
    localStorage.removeItem('gb-view');
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow/gipfelbuch');
  await expect(page.locator('main')).toBeVisible();
  await page.evaluate(async ({ book }) => {
    const db = await new Promise((res, rej) => {
      const r = indexedDB.open('pack-generator');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    await new Promise((res, rej) => {
      const tx = db.transaction(['settings'], 'readwrite');
      tx.objectStore('settings').put({ key: 'gipfelbuch', value: book });
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
    db.close();
  }, { book });
  await page.goto(`./${hash}`);
  await page.reload();
  await expect(page.locator('main h1').first()).toBeVisible();
  return errors;
}

test('Gipfelbuch ruhiger: album years, tiles, Pass word, equal cards', async ({ page, context }) => {
  const errors = await open(page, context, '#/flow/gipfelbuch', new Date().getFullYear());
  const Y = await page.evaluate(() => new Date().getFullYear());
  const main = page.locator('main');
  const album = main.locator('[data-gb-album]');
  await expect(album).toBeVisible();

  // the two newest years are open, the third is one line to open
  await expect(album.locator('[data-gb-album-year]')).toHaveText([new RegExp(`^${Y - 1}`), new RegExp(`^${Y - 2}`), new RegExp(`^${Y - 3}`)]);
  const fold = album.locator(`[data-gb-album-fold="${Y - 3}"]`);
  await expect(fold).toBeVisible();
  await expect(album.locator('[data-gb-album-fold]')).toHaveCount(1);
  await expect(album.locator('[data-gb-card="Testtrail Mitte"]')).toBeHidden();
  await fold.locator('summary').click();
  await expect(album.locator('[data-gb-card="Testtrail Mitte"]')).toBeVisible();

  // no visit in the new year yet: the numbers are of the year before, and the label says so
  const core = main.locator('[data-core-line]');
  await expect(core).toContainText(String(Y - 1));
  await expect(core).not.toContainText(String(Y));
  await expect(core.locator('b').nth(1)).not.toHaveText('–'); // the highest point of last year stands there

  // a pass is a pass, also on a mountain bike; a trail stays a trail
  await expect(album.locator('[data-gb-card="Testpass Nord"] .m')).toContainText(T('Pass'));
  await expect(album.locator('[data-gb-card="Testtrail Mitte"] .m')).toContainText(T('Trail'));

  // the cards of one row are equally tall (the first year holds two cards, one with a stamp)
  const a = await album.locator('[data-gb-card="Testpass Nord"]').boundingBox();
  const b = await album.locator('[data-gb-card="Testgipfel Nebel"]').boundingBox();
  if (Math.abs(a.y - b.y) < 2) expect(Math.abs(a.height - b.height)).toBeLessThan(1.5);

  // on a phone the three numbers are one quiet line and the album starts on the first screen
  const w = page.viewportSize().width;
  if (w <= 640) {
    const box = await core.boundingBox();
    expect(box.height).toBeLessThan(70);
    const top = await album.locator('[data-gb-album-year]').first().boundingBox();
    expect(top.y).toBeLessThan(560);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('Gipfelbuch ruhiger: lists with your places first, the map counts places without position', async ({ page, context }) => {
  const Y = new Date().getFullYear();
  const errors = await open(page, context, '#/flow/gipfelbuch?view=colls', Y);
  const colls = page.locator('main [data-gb-colls]');
  await expect(colls.locator('[data-gb-coll]').first()).toHaveAttribute('data-gb-coll', 'haus'); // the list where you have places stands first
  await expect(colls.locator('[data-gb-coll="vier"]')).toBeVisible();
  await page.goto('./#/flow/gipfelbuch/karte');
  await expect(page.locator('main h1').first()).toBeVisible();
  await expect(page.locator('main .ph')).toContainText(T('{n} place without a position', { n: 1 }), { timeout: 15000 });
  expect(errors).toEqual([]);
});

test('Gipfelbuch ruhiger: the empty book has one button with one word', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    localStorage.setItem('lang', 'de');
    localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.goto('./#/flow/gipfelbuch');
  const empty = page.locator('main [data-gb-empty]');
  await expect(empty).toBeVisible();
  await expect(empty.getByRole('button', { name: T('Enter a place by hand') })).toBeVisible();
  await expect(page.getByRole('button', { name: T('Enter a place by hand') })).toHaveCount(1); // not also in the bar below
});
