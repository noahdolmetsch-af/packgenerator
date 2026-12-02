// Bereich: Auswerten und Analyse
// «Alle Auswertungen» (Noah «a» 01.12.2026, Vereinfachungen): one closed line at the top of Auswerten opens five areas with ways in; an evaluation
// outside Auswerten ends with «Mehr in Auswerten». German UI, no data needed.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
async function open(page, context, hash) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    localStorage.setItem('lang', 'de');
    globalThis.__pgCardsOpen = false; // this spec looks at the closed line itself
  });
  await page.goto(`./${hash}`);
  await ready(page);
}

test('AB-1 Auswerten starts with one closed line «Alle Auswertungen»; a tap opens five areas, a way in leads to its page', async ({ page, context }) => {
  await open(page, context, '#/auswerten');
  const line = page.locator('[data-card-line="au:alle"]');
  await expect(line).toBeVisible();
  await expect(line).toContainText(T('All analyses'));
  await expect(page.locator('[data-alle-bereiche]')).toHaveCount(0);
  await line.click();
  const card = page.locator('[data-alle-bereiche]');
  await expect(card).toBeVisible();
  await expect(card.locator('h3')).toHaveCount(5);
  await expect(card.locator('[data-alle-way]').first()).toBeVisible();
  await card.locator('[data-alle-way="f.medlog"]').click();
  await expect(page).toHaveURL(/#\/flow\/act\/meditation\/log/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
});

test('AB-2 an evaluation outside Auswerten ends with «Mehr in Auswerten»; inside Auswerten there is no such line', async ({ page, context }) => {
  await open(page, context, '#/flow/act/meditation/log');
  const line = page.locator('[data-mehr-auswerten]');
  await expect(line).toBeVisible();
  await expect(line).toContainText(T('More in Auswerten'));
  await line.locator('[data-mehr-alle]').click();
  await expect(page).toHaveURL(/#\/auswerten$/);
  await expect(page.locator('[data-mehr-auswerten]')).toHaveCount(0);
});
