// Bereich: Heute
// «Lieblingsteile» bei den Favoriten (Noah 13.12.2026, Navigationstest, Vorschlag 9): the things with a star of the gear stand under the favourites as a group,
// the five last taken, with the way to «Bewährtes»; «⋯» opens the thing or takes the star away (Undo). Fictional data, German UI.
import { test, expect } from './clock.js';
import { openHome, homeFixture } from './home0460-fixture.js';

test('Favoriten Lieblingsteile: starred things under the list, the way to Bewährtes, take a star away with Undo', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const data = homeFixture();
  data.tables.items.forEach((i) => (i.favorite = null)); // the fixture has one star of its own
  data.tables.items.slice(0, 7).forEach((i) => (i.favorite = true));
  await openHome(page, context, info, { data });
  await page.goto('./#/quick');
  const sec = page.locator('[data-fav-teile]');
  await expect(sec).toBeVisible({ timeout: 20_000 });
  await expect(sec.getByRole('heading', { level: 2 })).toContainText('Lieblingsteile');
  await expect(sec.getByRole('heading', { level: 2 })).toContainText('7');
  const rows = sec.locator('[data-fav-teil]');
  await expect(rows).toHaveCount(5);
  await expect(sec.locator('[data-fav-teile-alle]')).toHaveAttribute('href', '#/favorites');
  await expect(sec.locator('[data-fav-teile-alle]')).toContainText('Bewährtes öffnen: 7 Teile');
  // the one menu: take a star away, Undo brings it back
  await rows.nth(0).locator('[data-item-menu] button[aria-haspopup="menu"]').click();
  await page.getByRole('menuitem', { name: 'Löschen' }).click();
  await expect(sec.getByRole('heading', { level: 2 })).toContainText('6');
  await page.getByRole('button', { name: 'Rückgängig' }).click();
  await expect(sec.getByRole('heading', { level: 2 })).toContainText('7');
  expect(errors).toEqual([]);
});

test('Favoriten Lieblingsteile: without a star nothing shows', async ({ page, context }, info) => {
  const data = homeFixture();
  data.tables.items.forEach((i) => (i.favorite = null));
  await openHome(page, context, info, { data });
  await page.goto('./#/quick');
  await expect(page.locator('[data-quick]')).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('[data-fav-teile]')).toHaveCount(0);
});
