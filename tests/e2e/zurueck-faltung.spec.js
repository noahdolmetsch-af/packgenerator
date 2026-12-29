// Bereich: Heute
// 06.12.2026 (Noah «1b 2a 3a», thread «Sichtbares Neuladen und Scroll-Sprünge beheben»):
// «Zurück» keeps more than the place: a fold the person opened is open again.
// German UI, no network, the play copy (?test: made-up data only).
import { test, expect } from './clock.js';
import { ready } from './settle.js';

test.beforeEach(async ({ context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/]|127\.0\.0\.1)/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
});

test('ein aufgeklappter Teil ist nach Zurueck wieder aufgeklappt, ein neuer Besuch beginnt wieder zu', async ({ page }) => {
  await page.goto('./?test#/me');
  await ready(page);
  const fold = page.locator('main details.ich-sec.fold').first();
  await expect(fold).toBeAttached({ timeout: 20_000 });
  expect(await fold.evaluate((d) => d.open)).toBe(false);
  await fold.locator(':scope > summary').click();
  await expect.poll(() => fold.evaluate((d) => d.open)).toBe(true);
  // the browser tells a fold's «toggle» a moment after the tap and the app keeps the fold under the address it is on at that moment (uimem.js):
  // leave only when it is kept, else a slow machine files it under the page it left for and «Zurück» has nothing to put back
  await expect.poll(() => page.evaluate(() => Object.keys(JSON.parse(sessionStorage.getItem('pg.uimem') ?? '{}')['#/me']?.d ?? {}).length > 0)).toBe(true);
  await page.evaluate(() => {
    location.hash = '#/me/news';
  });
  await expect(page).toHaveURL(/#\/me\/news/);
  await page.goBack();
  await expect(page).toHaveURL(/#\/me$/);
  await expect.poll(() => page.locator('main details.ich-sec.fold').first().evaluate((d) => d.open), { timeout: 10_000 }).toBe(true);
  // a fresh visit through a new link starts as the page is built: closed
  await page.evaluate(() => {
    location.hash = '#/me/news';
  });
  await expect(page).toHaveURL(/#\/me\/news/);
  await page.evaluate(() => {
    location.hash = '#/me';
  });
  await expect(page).toHaveURL(/#\/me$/);
  await expect(page.locator('main details.ich-sec.fold').first()).toBeAttached();
  expect(await page.locator('main details.ich-sec.fold').first().evaluate((d) => d.open)).toBe(false);
});
