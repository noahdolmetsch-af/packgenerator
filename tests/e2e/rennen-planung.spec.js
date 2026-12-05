// Bereich: Rennen
// «Rennplanung» (Noah 05.12.2026 «1a 2a 3a 4a 5b»): der erste Reiter «Planung» eines Rennens: 21 Punkte in vier Gruppen,
// Haken von Hand (bleibt nach dem Neuladen), Link zum Teil, nichts schiebt die Seite zur Seite. Musterrennen (erfundene Daten).
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';

test('Race planning: the first tab lists 21 points, a tick stays, a row leads to its part', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').click();
  await expect(page).toHaveURL(/#\/race\/race-sample$/);
  await expect(page.locator('h1')).toHaveText(T('Sample race 1000'));
  // the first tab is «Planung»; the race still opens on «Plan»
  await expect(page.locator('[data-race-tab]').first()).toHaveAttribute('data-race-tab', 'planung');
  await expect(page.locator('[data-race-tab="plan"]')).toHaveAttribute('aria-current', 'page');
  await page.locator('[data-race-tab="planung"]').click();
  await expect(page.locator('[data-planung]')).toBeVisible();
  await expect(page.locator('[data-planung-group]')).toHaveCount(4);
  await expect(page.locator('[data-planung-point]')).toHaveCount(21);
  const sum = page.locator('[data-planung-sum] .pl-big b');
  const before = Number(await sum.innerText());
  // a point with nothing known: tick it off by hand, the count goes up, it stays after reloading
  const hygiene = page.locator('[data-planung-point="hygiene"]');
  await expect(hygiene).toHaveAttribute('data-state', 'open');
  await hygiene.locator('.pl-st').click();
  await expect(hygiene).toHaveAttribute('data-state', 'done');
  await expect(sum).toHaveText(String(before + 1));
  await page.reload();
  await expect(page.locator('[data-planung-point="hygiene"]')).toHaveAttribute('data-state', 'done');
  // a second tap takes the tick back
  await page.locator('[data-planung-point="hygiene"] .pl-st').click();
  await expect(page.locator('[data-planung-point="hygiene"]')).toHaveAttribute('data-state', 'open');
  // what the race knows ticks itself and cannot be unticked here (the sample has a route and a chosen way)
  await expect(page.locator('[data-planung-point="route"]')).not.toHaveAttribute('data-state', 'open');
  // a row leads to the part where you do it
  await page.locator('[data-planung-point="route"] a.pl-go').click();
  await expect(page).toHaveURL(/#\/race\/race-sample\/map$/);
  // nothing pushes the page sideways
  await page.locator('[data-race-tab="planung"]').click();
  await expect(page.locator('[data-planung]')).toBeVisible();
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(over).toBeLessThanOrEqual(1);
});
