// «Favoriten» auf Heute (Noah 27.11.2026 «1-5a», step 2): the tile stands right under «Heute abhaken» (Noah 29.11.2026 «b», impeccable F-13: the main thing comes first); «All n ›» opens the window with the groups.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';

test('Heute: the favourites tile stands under the habits, the window «All» renames a group, takes one out with Undo and orders', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  const tile = page.locator('[data-pins-tile]');
  await expect(tile).toBeVisible();
  // 1a (changed by Noah 29.11.2026 «b»): the tile stands right under the habits block, before the rest of the wall
  // Heute builds itself in parts (the morning question, the habits, the wall): tile and neighbours are read in ONE step and the order is waited for
  // (reading the tile first and the habits later let a card that arrived in between push them 200 px apart)
  await expect.poll(() => page.evaluate(() => {
    const top = (sel) => document.querySelector(sel)?.getBoundingClientRect().top;
    const tile = top('[data-pins-tile]');
    const haken = top('[data-haken], [data-haken-top]');
    const wall = top('.wall [data-tile]');
    return (haken == null || tile > haken) && (wall == null || tile < wall);
  }), { message: 'the favourites tile stands under the habits and before the wall' }).toBe(true);

  await tile.locator('[data-pins-all]').click();
  const win = page.locator('[data-fav-all]');
  await expect(win).toBeVisible();
  // one list; the groups are filter chips (Noah «2a» 06.12.2026)
  expect(await win.locator('[data-fav-chip]').count()).toBeGreaterThan(1);
  const n = await win.locator('[data-fav-row]').count();

  // take the first favourite out with its star, then Undo
  await win.locator('.fl-star').first().click();
  await expect(win.locator('[data-fav-row]')).toHaveCount(n - 1);
  await page.getByRole('button', { name: T('Undo') }).first().click();
  await expect(win.locator('[data-fav-row]')).toHaveCount(n);

  // order: the first goes down one place
  const first = win.locator('[data-fav-row]').first();
  const id = await first.getAttribute('data-fav-row');
  await first.locator('.sort-ar').nth(1).click();
  await expect(win.locator('[data-fav-row]').nth(1)).toHaveAttribute('data-fav-row', id);

  // a new group lands in the care of the groups
  await win.locator('[data-fav-manage]').click();
  const groups = win.locator('[data-fav-groups] [data-quick-group]');
  const before = await groups.count();
  await win.locator('[data-fav-newgroup]').click();
  await win.getByLabel(T('Name of the new group')).fill('Weekend');
  await win.getByRole('button', { name: T('Add'), exact: true }).click();
  await expect(groups).toHaveCount(before + 1);

  await win.locator('[data-fav-done]').click();
  await expect(win).toHaveCount(0);
  await expect(tile.locator('[data-pins-all]')).toBeVisible();
});
