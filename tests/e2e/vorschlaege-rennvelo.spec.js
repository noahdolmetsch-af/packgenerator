// Bereich: Touren
// «Rennvelo» in den Tourenvorschlägen (Noah 23.12.2026 «c Beides nacheinander»): die Sortierung «Am meisten Asphalt, flach»
// stellt die asphaltreichsten Touren zuerst, und der Chip sagt den Anteil.
import { test, expect } from './clock.js';
import { ready } from './settle.js';

test('Tour suggestions: the road sort puts the most asphalt first and the tag says the share', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());
  await page.goto('./#/trips/vorschlaege');
  await ready(page);

  // without the sort the tag is not there
  await expect(page.locator('[data-vs-art-tag="road"]')).toHaveCount(0);
  await page.locator('[data-vs-sort]').selectOption('road');
  const tags = page.locator('[data-vs-art-tag="road"]');
  await expect(tags.first()).toBeVisible();
  await expect(tags.first()).toHaveText(/Asphalt \d+ %/);
  // the first tour has at least as much asphalt as the second
  const pct = async (i) => Number((await tags.nth(i).innerText()).match(/(\d+) %/)[1]);
  expect(await pct(0)).toBeGreaterThanOrEqual(await pct(1));
  expect(errors).toEqual([]);
});
