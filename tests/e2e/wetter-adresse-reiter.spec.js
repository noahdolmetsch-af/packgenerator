// Bereich: Wetter
// Widersprüche-Jagd Runde 7 (Noah 29.12.2026): an address of the Wetter page with another part (?tab=) opens that part,
// also when the page is already open (a link from the menu, the search or a news point). Made-up place; Open-Meteo is mocked.
import { test, expect } from './clock.js';
import { openHome, homeFixture } from './home0460-fixture.js';

const sel = (page) => page.locator('[data-wx-tab][aria-selected="true"]');

test('Another address of the Wetter page opens its part while the page is open', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: homeFixture() });
  await page.goto('./#/wetter');
  await expect(sel(page)).toHaveAttribute('data-wx-tab', 'jetzt', { timeout: 20_000 });
  await page.evaluate(() => { location.hash = '#/wetter?tab=radar'; });
  await expect(sel(page)).toHaveAttribute('data-wx-tab', 'radar');
  await page.evaluate(() => { location.hash = '#/wetter?tab=planen'; });
  await expect(sel(page)).toHaveAttribute('data-wx-tab', 'planen');
  await page.evaluate(() => { location.hash = '#/wetter'; });
  await expect(sel(page)).toHaveAttribute('data-wx-tab', 'jetzt');
});

// Neuland (Karten-Seiten): the same for the collection of «Neuland» (?c=)
test('Another address of Neuland opens its collection while the page is open', async ({ page, context }) => {
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());
  await page.goto('./#/neuland?c=passes');
  await expect(page.locator('main h2', { hasText: 'Alpenpässe' }).first()).toBeVisible({ timeout: 30_000 }); // the page is built before the address changes
  await expect(page.locator('[data-seen-nah]')).toHaveCount(0);
  await page.evaluate(() => { location.hash = '#/neuland?c=lakes'; });
  await expect(page.locator('[data-seen-nah]')).toBeVisible({ timeout: 30_000 });
});
