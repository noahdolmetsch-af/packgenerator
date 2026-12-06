// Bereich: Heute
// 06.12.2026 (Noah «1b 2a 3a», thread «Sichtbares Neuladen und Scroll-Sprünge beheben»):
// After «Zurück» the link the person opened last glows for a moment, and the place does not move for it.
// German UI, no network, the play copy (?test: made-up data only).
import { test, expect } from './clock.js';
import { ready } from './settle.js';

test.beforeEach(async ({ context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/]|127\.0\.0\.1)/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
});

const scrollY = (page) => page.evaluate(() => Math.round(window.scrollY));
const height = (page) => page.evaluate(() => document.documentElement.scrollHeight);

test('der zuletzt geoeffnete Link leuchtet nach Zurueck kurz, ohne dass die Stelle sich bewegt', async ({ page }) => {
  await page.goto('./?test#/me');
  await ready(page);
  await expect.poll(() => height(page), { timeout: 20_000 }).toBeGreaterThan(1200);
  const link = page.locator('main a[href^="#/me/"]').locator('visible=true').first();
  await expect(link).toBeVisible();
  const href = await link.getAttribute('href');
  await link.click();
  await expect(page).toHaveURL(new RegExp(href.replace(/[/#]/g, '\\$&') + '$'));
  await page.goBack();
  await expect(page).toHaveURL(/#\/me$/);
  const lit = page.locator('[data-zurueck-on]');
  await expect(lit).toHaveCount(1, { timeout: 10_000 });
  expect(await lit.getAttribute('href')).toBe(href);
  const y = await scrollY(page);
  await expect(lit).toHaveCount(0, { timeout: 8_000 });
  expect(Math.abs((await scrollY(page)) - y)).toBeLessThan(4);
});
