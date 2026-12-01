// Bereich: Sprache, Wissen und Neuigkeiten
// «Die Woche in drei Sätzen» (Noah «1a» 30.11.2026): in Me › What is new the running week stands in at most three sentences between the newest
// update and the list of all versions; the earlier weeks are closed under «Frühere Wochen». Fictional data only (gesamttest fixture).
import { test, expect } from './clock.js';
import { start, tr } from './gesamttest/lib.js';
import { settle } from './settle.js';

const T = tr('de');

test('Me and What is new: the week in three sentences, earlier weeks closed and one tap away', async ({ page, context }, info) => {
  await start(page, context, info);
  await page.goto('./#/me/news');
  await page.reload();
  await settle(page);
  const recap = page.locator('[data-week-recap]');
  await expect(recap).toBeVisible({ timeout: 15_000 });
  await expect(recap.locator('h2')).toHaveText(T('The week in three sentences'));
  const first = recap.locator('[data-week]').first();
  const n = await first.locator('p').count();
  expect(n).toBeGreaterThanOrEqual(1);
  expect(n).toBeLessThanOrEqual(3);
  await expect(first.locator('p').first()).toContainText(/Update/);
  // the earlier weeks are closed; one tap shows them
  const more = recap.locator('details.wb-more');
  await expect(more).toBeVisible();
  await expect(more).not.toHaveAttribute('open', '');
  await more.locator('summary').click();
  await expect(more.locator('[data-week]').first()).toBeVisible();
  // it stands above the list of all versions and the page does not run over sideways
  const y = async (loc) => (await loc.boundingBox()).y;
  expect(await y(recap)).toBeLessThan(await y(page.locator('#wn-ver-h')));
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
});
