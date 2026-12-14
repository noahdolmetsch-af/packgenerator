// Bereich: Erinnerungen und Push
// «Erinnerungen an einem Ort» (Navigationstest 13.12.2026, Vorschlag 6): the four pages about being reminded (In der App, Aufs Handy, Hinweise,
// Termine) carry one strip; a tap opens the next page, every old address stays. German UI, fictional (empty) data, nothing leaves the preview.
import { test, expect } from './clock.js';
import { settle } from './settle.js';

const PAGES = [
  { key: 'app', hash: '#/me/reminders', name: 'In der App' },
  { key: 'phone', hash: '#/me/push', name: 'Aufs Handy' },
  { key: 'alerts', hash: '#/me/hinweise', name: 'Hinweise' },
  { key: 'dates', hash: '#/me/agenda', name: 'Termine' },
];

test('every page about reminders shows the strip with its own tab lit; a tap opens the next page', async ({ page, context }, info) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const p of PAGES) {
    await page.goto(`./${p.hash}`);
    await settle(page);
    const strip = page.locator('[data-erinnerungen-reiter]');
    await expect(strip, p.key).toHaveCount(1);
    await expect(strip).toHaveAttribute('data-erinnerungen-reiter', p.key);
    // the tabs are real links (address, middle click, the app's tap count)
    await expect(strip.locator('a[href^="#/me/"]')).toHaveCount(4);
    await expect(strip.locator('a[aria-current="page"]')).toHaveText(p.name);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), p.key).toBeLessThanOrEqual(0);
    await page.screenshot({ path: info.outputPath(`erinnerungen-reiter-${p.key}.png`) });
  }
  // a walk through the four by tapping
  await page.goto('./#/me/reminders');
  for (const p of PAGES.slice(1)) {
    await page.locator('[data-erinnerungen-reiter] a', { hasText: p.name }).click();
    await expect(page).toHaveURL(new RegExp(`${p.hash.replace('/', '\\/')}$`));
    await expect(page.locator('[data-erinnerungen-reiter]')).toHaveAttribute('data-erinnerungen-reiter', p.key);
  }
  expect(errors).toEqual([]);
});
