// Bereich: Touren
// «Gravel» in den Tourenvorschlägen (Noah 23.12.2026 «c Beides nacheinander»): mit dem Filter «Schotter und Wege» oder der Sortierung
// «Am meisten Schotter und Wege» sagt der Chip der Tour, wie viel Prozent ungeteert sind; die Sortierung stellt die schotterreichsten zuerst.
import { test, expect } from './clock.js';
import { ready } from './settle.js';

test('Tour suggestions: the gravel sort puts the most gravel first and the tag says the share', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());
  await page.goto('./#/trips/vorschlaege');
  await ready(page);

  // the filter «gravel and paths»: the tag of every card shows a percentage
  const open = page.locator('[data-vs-filters-open]');
  if (await open.isVisible()) await open.click();
  await page.locator('[data-vs-art="gravel"]').click();
  const done = page.locator('[data-vs-filters-done]');
  if (await done.count()) await done.click();
  const tags = page.locator('[data-vs-art-tag="gravel"]');
  await expect(tags.first()).toBeVisible();
  await expect(tags.first()).toHaveText(/\d+ %/);

  // the sort: the first tour has at least as much gravel as the second
  await page.locator('[data-vs-sort]').selectOption('gravel');
  const pct = async (i) => Number((await tags.nth(i).innerText()).match(/(\d+) %/)[1]);
  await expect(tags.first()).toBeVisible();
  expect(await pct(0)).toBeGreaterThanOrEqual(await pct(1));
  expect(errors).toEqual([]);
});
