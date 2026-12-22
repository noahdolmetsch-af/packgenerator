// Bereich: Touren
// «Touren vergleichen» (Noah «c) Beides» 22.12.2026, Klicktest Tour-Reise 2.4): «Vergleichen» in the ⋯ of two cards, then one table with both tours.
import { test, expect } from './clock.js';
import { ready } from './settle.js';

async function mark(page, card) {
  await card.getByRole('button', { name: /^Mehr zu / }).click();
  await page.getByRole('menuitem', { name: 'Vergleichen', exact: true }).click();
}

test('Tour suggestions: two tours side by side in one table', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/trips/vorschlaege');
  await ready(page);
  const cards = page.locator('[data-vs-tour]');
  await mark(page, cards.nth(0));
  await expect(page.locator('[data-vs-cmp-bar]')).toBeVisible();
  await expect(page.locator('[data-vs-cmp-count]')).toContainText('1 von 3');
  await expect(page.locator('[data-vs-cmp-open]')).toHaveCount(0);
  await mark(page, cards.nth(1));
  await expect(page.locator('[data-vs-cmp-count]')).toContainText('2 von 3');
  await page.locator('[data-vs-cmp-open]').click();
  const table = page.locator('[data-vs-cmp-table]');
  await expect(table).toBeVisible();
  await expect(table.locator('thead th')).toHaveCount(3);
  await expect(table.locator('[data-vs-cmp-row="km"] td')).toHaveCount(2);
  await expect(table.locator('[data-vs-cmp-row="time"] td')).toHaveCount(2);
  // the main button is fully inside the window
  const done = page.locator('[data-vs-cmp-done]');
  await expect(done).toBeInViewport({ ratio: 1 });
  // taking one out leaves one tour: the window closes, the bar asks for one more
  await table.locator('[data-vs-cmp-out]').first().click();
  await expect(page.locator('[data-vs-cmp-sheet]')).toHaveCount(0);
  await expect(page.locator('[data-vs-cmp-count]')).toContainText('1 von 3');
  await page.locator('[data-vs-cmp-clear]').click();
  await expect(page.locator('[data-vs-cmp-bar]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
