// Bereich: Touren
// Impeccable-Test «Touren» 24.12.2026 (Noah «1-5a», Punkt 2): the head of Fahrten (Rückblicke) has the view, the period and «Mehr» in ONE row;
// the second chip row (Sammel-Wand, Heatmap, Neuland …) is gone, «Mehr» leads to the page with all of them.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');

test('Fahrten head: view, period and More in one row, no second chip row', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/debrief');
  await ready(page);
  const row = page.locator('[data-list-switch]');
  await expect(row).toBeVisible();
  const view = await row.getByRole('group', { name: T('View') }).boundingBox();
  const period = await row.getByRole('combobox', { name: T('Period') }).boundingBox();
  const more = await row.locator('[data-fahrten-mehr]').boundingBox();
  // the period and «More» share one line; on a wide screen the view stands in the same line, on a phone the row may wrap once (two lines at most)
  expect(Math.abs(more.y + more.height / 2 - (period.y + period.height / 2))).toBeLessThan(period.height);
  if (page.viewportSize().width >= 900) expect(Math.abs(period.y + period.height / 2 - (view.y + view.height / 2))).toBeLessThan(view.height);
  else expect(Math.max(period.y + period.height, more.y + more.height) - view.y).toBeLessThan(view.height * 2 + 24);
  await expect(page.locator('[data-quick-links]')).toHaveCount(0);
  // the period is kept and works
  await row.getByRole('combobox', { name: T('Period') }).selectOption('all');
  await expect(row.getByRole('combobox', { name: T('Period') })).toHaveValue('all');
  // «Mehr» leads to the page with the Sammel-Wand and the others
  await row.locator('[data-fahrten-mehr]').click();
  await expect(page).toHaveURL(/#\/debrief\/mehr$/);
  await expect(page.locator('[data-m-row="sammlung"]')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
});
