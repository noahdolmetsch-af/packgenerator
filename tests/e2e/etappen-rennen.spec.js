// Bereich: Rennen
// «Karte und Betten» bei den Rennen (Noah «1c 2a 3a» 19.12.2026): the nights of the plan on the map, a bed per night that the plan follows at once,
// and the days as cards on a narrow screen. Sample race (invented data).
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';

async function openStrategy(page, context, info) {
  const T = await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').click();
  await expect(page).toHaveURL(/#\/race\/race-sample$/);
  await page.goto('./#/race/race-sample/strategy');
  await expect(page.locator('[data-race-stages]')).toBeVisible();
  return T;
}

test('Map and beds: the nights are on the map, a bed chosen becomes the night and stays', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openStrategy(page, context, info);
  const before = await page.locator('[data-stage="2"]').textContent();
  await page.locator('[data-race-karte-open]').click();
  const win = page.locator('[data-race-karte]');
  await expect(win).toBeVisible();
  await expect(win.locator('[data-rk-map] svg.over')).toBeVisible();
  expect(await win.locator('[data-rk-day]').count()).toBeGreaterThanOrEqual(8);
  const beds = win.locator('[data-rk-beds="2"] [data-rk-bed]');
  expect(await beds.count()).toBeGreaterThan(0);
  const first = beds.first();
  const name = (await first.locator('b').innerText()).trim();
  await first.click();
  await expect(win.locator('[data-rk-beds="2"] [data-rk-bed][aria-pressed="true"]')).toHaveCount(1);
  await expect(win.locator('[data-rk-day="2"] .night')).toContainText(name);
  await win.locator('[data-rk-done]').click();
  await expect(win).toBeHidden();
  // the stage list follows, and so does the select of the night
  await expect(page.locator('[data-stage="2"]')).toContainText(name);
  await expect(page.locator('[data-race-night="2"] option:checked')).toHaveText(name);
  // it stays after a reload
  await page.reload();
  await expect(page.locator('[data-stage="2"]')).toContainText(name);
  // a second tap on the same bed takes it away again: the plan is as before
  await page.locator('[data-race-karte-open]').click();
  await page.locator('[data-rk-beds="2"] [data-rk-bed][aria-pressed="true"]').click();
  await page.locator('[data-rk-done]').click();
  await expect(page.locator('[data-stage="2"]')).toHaveText(before.replace(/\s+/g, ' ').trim());
  expect(errors).toEqual([]);
});

test('The days are cards on a narrow screen and a table on a wide one', async ({ page, context }, info) => {
  await openStrategy(page, context, info);
  const narrow = (page.viewportSize()?.width ?? 1200) <= 640;
  if (narrow) {
    await expect(page.locator('ol.rc-cards')).toBeVisible();
    await expect(page.locator('table[data-race-stages]')).toHaveCount(0);
    // nothing runs off to the right
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(over).toBeLessThanOrEqual(1);
  } else {
    await expect(page.locator('table[data-race-stages]')).toBeVisible();
    await expect(page.locator('ol.rc-cards')).toHaveCount(0);
  }
  expect(await page.locator('[data-stage]').count()).toBeGreaterThanOrEqual(8);
});
