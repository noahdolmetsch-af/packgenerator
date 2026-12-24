// Bereich: Touren
// Impeccable-Test «Touren» 24.12.2026 (Noah «1-5a», Punkt 4): the tour suggestions start with what matters: no explaining paragraph,
// the note «Only hard tours» in one row, the canton first and the saved searches in one row below it.
import { test, expect } from './clock.js';
import { ready } from './settle.js';

test('Tour suggestions: no paragraph, canton first, saved searches in one row', async ({ page, context }) => {
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());
  await page.goto('./#/trips/vorschlaege');
  await ready(page);
  const openFilters = page.locator('[data-vs-filters-open]');
  if (await openFilters.isVisible()) await openFilters.click();
  // no paragraph that explains what the page is
  await expect(page.locator('main p', { hasText: 'Die App schlägt Touren vor' })).toHaveCount(0);
  const filters = page.locator('[data-vs-filters]:visible').first();
  await expect(filters).toBeVisible();
  // the note «Only hard tours» (at the start) has no third line with the reason
  const only = filters.locator('[data-vs-only-hard]');
  if (await only.count()) expect((await only.boundingBox()).height).toBeLessThan(64); // two short lines at most, the reason is only a tip text
  // the canton comes before the saved searches, and both are above the kind of tour
  const y = async (sel) => (await filters.locator(sel).first().boundingBox()).y;
  const region = await y('[role="group"]:has([data-vs-region])');
  const suchen = await y('[data-vs-suchen]');
  const arts = await y('[data-vs-arts]');
  expect(region).toBeLessThan(suchen);
  expect(suchen).toBeLessThan(arts);
  // with no search kept there is only the button «Keep this search» in one row (no label, no hint line)
  const keep = await filters.locator('[data-vs-suche-keep]').boundingBox();
  expect(keep.height).toBeLessThan(56);
  expect((await filters.locator('[data-vs-suchen]').boundingBox()).height).toBeLessThan(64);
  await expect(filters.locator('[data-vs-suchen-hint]')).toHaveCount(0);
});
