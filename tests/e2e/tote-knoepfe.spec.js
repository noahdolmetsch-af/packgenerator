// «Tote Knöpfe» (Klick-Rundgang 22.10.2026, Noah «5a»: a robot plays it through before every release): every
// button the walk found without a reaction now shows an effect or says why not. And Ich lists no page of the
// dropped «App verkaufen» (Noah «3a»). German, fictional v0.77.0 data only, no internet.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { v0770File } from './v0770-fixture.js';
import { openData, settle } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');

async function start(page, context, info) {
  const file = v0770File(info);
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto('./');
  const data = await openData(page);
  await data.getByLabel('Backup importieren').setInputFiles(file);
  await data.getByRole('button', { name: 'Alle Daten ersetzen' }).press('Enter');
  await settle(page);
  return errors;
}

test('empty fields and no internet: every button answers', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  // Wetter: «Suchen» with an empty field
  await page.goto('./#/wetter');
  await page.locator('.wx-search').first().getByRole('button', { name: T('Search') }).click();
  await expect(page.locator('[data-wx-hint]')).toHaveText(T('Type a place first, e.g. Bern or Andermatt.'));
  // Rechner: «=» with nothing typed
  await page.goto('./#/me/tools/calc');
  await page.locator('[data-key="="]').click();
  await expect(page.locator('[data-calc-hint]')).toHaveText(T('Type a calculation first, e.g. 12.50 × 3.'));
  await page.locator('[data-key="7"]').click();
  await expect(page.locator('[data-calc-hint]')).toHaveCount(0);
  // Kompass: «+» with an empty entry
  await page.goto('./#/me/compass');
  await page.locator('form.addrow').first().getByRole('button', { name: T('Add') }).click();
  await expect(page.locator('[data-compass-empty]')).toHaveText(T('Write something first, then tap «+».'));
  // Hinweise: «Aktualisieren» offline
  await page.goto('./#/me/hinweise');
  // the page is a lazy chunk: go offline only once it is on screen, or the missing chunk makes the app reload into the browser's offline page
  await expect(page.locator('[data-news-refresh]')).toBeVisible();
  await context.setOffline(true);
  await page.locator('[data-news-refresh]').click();
  await expect(page.locator('[data-news-offline]')).toBeVisible();
  await context.setOffline(false);
  expect(errors).toEqual([]);
});

test('Ich lists no page of the dropped «App verkaufen»', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  await page.goto('./#/me');
  await expect(page.locator('a.ich-row').first()).toBeVisible();
  for (const href of ['#/me/offers', '#/me/pros', '#/me/pay']) await expect(page.locator(`a.ich-row[href="${href}"]`)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('phone: a button scrolled into view is never under the head, the thumb bar or the bottom bar', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'phone', 'the fixed bars of the phone');
  const errors = await start(page, context, info);
  // Material and Daten were the pages of the walk with covered buttons (Q04); swipe actions under a row are
  // inert until the row is swiped, so they do not count
  for (const h of ['#/gear?unused=1', '#/gear', '#/me/data']) {
    await page.goto(`./${h}`);
    await expect(page.locator('main button:visible').first()).toBeVisible();
    // the page draws its lower parts after the first button (lazy blocks): measure when the height has stood still for 10 frames,
    // a button that is only covered while the page still grows is not covered (Wackler 21.12., «Was du hier tun kannst»)
    await page.evaluate(() => new Promise((done) => {
      let last = -1, still = 0;
      const tick = () => {
        const h = document.documentElement.scrollHeight;
        still = h === last ? still + 1 : 0;
        last = h;
        still >= 10 ? done() : requestAnimationFrame(tick);
      };
      tick();
    }));
    const btns = page.locator('main :is(button, a.btn):visible');
    const covered = [];
    for (let i = 0; i < (await btns.count()); i++) {
      const b = btns.nth(i);
      if (await b.evaluate((el) => !!el.closest('[inert], [aria-hidden="true"]'))) continue;
      await b.scrollIntoViewIfNeeded();
      // a bar that slides in or out while the scroll comes to rest needs a moment: ask until the point is free (a truly covered button stays covered)
      const isFree = () => b.evaluate((el) => {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) return true;
        const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return !top || el.contains(top) || top.contains(el);
      });
      const free = await expect.poll(isFree, { timeout: 2000 }).toBe(true).then(() => true, () => false);
      if (!free) covered.push((await b.textContent()).trim().slice(0, 40) || (await b.getAttribute('aria-label')));
    }
    expect(covered, `${h}: covered buttons`).toEqual([]);
  }
  expect(errors).toEqual([]);
});
