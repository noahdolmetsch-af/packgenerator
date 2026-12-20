// Bereich: Touren
// Die Erinnerungsfrage ist ruhig (Noah 20.12.2026, Fund B10 des Skitour-Klicktests, «Content first»): after Yoga the card on the next page is short and
// says in one line what a «Yes» sets; the chips to change the times open only with «Change the times»; «Yes» still saves; no sideways scroll, no page errors.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
const go = (page, hash) => page.evaluate((h) => (location.hash = h), hash);

test('the reminder question is short, the times open on request, yes still saves', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date('2026-10-14T09:00:00+02:00') });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow');
  const yoga = page.locator('main [data-act="yoga"]').first();
  await expect(yoga).toBeVisible();
  await yoga.click();
  await go(page, '#/me');
  const card = page.locator('.rmc:not(.solo)');
  await expect(card).toBeVisible();
  await expect(card.locator('[data-rmc-sum]')).not.toBeEmpty();
  expect((await card.boundingBox()).height, 'the card is short').toBeLessThan(215);
  await expect(card.locator('.chips')).toHaveCount(0);
  await card.locator('[data-rmc-edit]').click();
  await expect(card.locator('.chips .chip').first()).toBeVisible();
  await expect(card.locator('[data-rmc-edit]')).toContainText(T('Close the times'));
  await card.getByRole('button', { name: T('Yes, remind me') }).click();
  await expect(page.locator('.rmc.solo')).toContainText(T('Reminder saved.'));
  const w = page.viewportSize().width;
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
  expect(errors).toEqual([]);
});
