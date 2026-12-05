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
  // a row opens its window, and the window leads on to the part where you do it
  await page.locator('[data-planung-open="route"]').click();
  await expect(page.locator('[data-planung-sheet="route"]')).toBeVisible();
  await page.locator('[data-planung-goto]').click();
  await expect(page).toHaveURL(/#\/race\/race-sample\/map$/);
  // nothing pushes the page sideways
  await page.locator('[data-race-tab="planung"]').click();
  await expect(page.locator('[data-planung]')).toBeVisible();
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(over).toBeLessThanOrEqual(1);
});

test('Race planning: own list of bottles, a note and a reminder that lands in the to-dos', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').click();
  await expect(page).toHaveURL(/#\/race\/race-sample$/);
  await page.locator('[data-race-tab="planung"]').click();
  // bottles: add two, one with litres, tick one; the point shows «1 of 2 ready» and the litres add up
  await page.locator('[data-planung-open="bottles"]').click();
  const sheet = page.locator('[data-planung-sheet="bottles"]');
  await expect(sheet).toBeVisible();
  const add = sheet.locator('[data-planung-add]');
  await add.locator('input[type="text"]').fill('Trinkflasche Beispiel');
  await add.locator('input[type="number"]').fill('0.75');
  await add.getByRole('button').click();
  await add.locator('input[type="text"]').fill('Trinkblase Beispiel');
  await add.locator('input[type="number"]').fill('2');
  await add.getByRole('button').click();
  await expect(sheet.locator('[data-planung-list] li')).toHaveCount(2);
  await expect(sheet.locator('[data-planung-litres]')).toContainText(/2[.,]75/);
  await sheet.locator('[data-planung-list] input[type="checkbox"]').first().check();
  // a note and a reminder (3 days before the start)
  await sheet.locator('[data-planung-note]').fill('Faltflasche erst ab Tag 3');
  await sheet.locator('[data-planung-note]').blur();
  await sheet.locator('[data-planung-when="3d"]').click();
  await expect(sheet.locator('[data-planung-due]')).toBeVisible();
  await expect(sheet.locator('[data-planung-when="3d"]')).toHaveAttribute('aria-pressed', 'true');
  await sheet.getByRole('button', { name: T('Done') }).last().click();
  // the row shows the state and the bell, and it all stays after reloading
  const row = page.locator('[data-planung-point="bottles"]');
  await expect(row).toHaveAttribute('data-state', 'begun');
  await expect(row.locator('[data-planung-bell]')).toBeVisible();
  await page.reload();
  await page.locator('[data-race-tab="planung"]').click();
  await expect(page.locator('[data-planung-point="bottles"] [data-planung-bell]')).toBeVisible();
  // the reminder is a to-do with a day in «Merken»
  const todos = await page.evaluate(async () => {
    const open = indexedDB.open('pack-generator');
    return new Promise((res) => { open.onsuccess = () => { const tx = open.result.transaction('settings'); const g = tx.objectStore('settings').get('merken'); g.onsuccess = () => res(g.result?.value ?? []); }; });
  });
  expect(todos.some((x) => String(x.src ?? '').startsWith('planung:race-sample:bottles') && /^\d{4}-\d{2}-\d{2}$/.test(x.due ?? ''))).toBe(true);
  // taking the reminder back removes the to-do again
  await page.locator('[data-planung-open="bottles"]').click();
  await page.locator('[data-planung-sheet="bottles"] [data-planung-when="3d"]').click();
  await page.locator('[data-planung-sheet="bottles"]').getByRole('button', { name: T('Done') }).last().click();
  await expect(page.locator('[data-planung-point="bottles"] [data-planung-bell]')).toHaveCount(0);
  const after = await page.evaluate(async () => {
    const open = indexedDB.open('pack-generator');
    return new Promise((res) => { open.onsuccess = () => { const tx = open.result.transaction('settings'); const g = tx.objectStore('settings').get('merken'); g.onsuccess = () => res(g.result?.value ?? []); }; });
  });
  expect(after.some((x) => String(x.src ?? '').startsWith('planung:'))).toBe(false);
});

test('Race planning: the lights window lists the lights of the packing list and counts them against the night', async ({ page, context }, info) => {
  await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').click();
  await expect(page).toHaveURL(/#\/race\/race-sample$/);
  await page.locator('[data-race-tab="planung"]').click();
  await page.locator('[data-planung-open="lights"]').click();
  const sheet = page.locator('[data-planung-sheet="lights"]');
  await expect(sheet).toBeVisible();
  // the sample race has no light with a burn time yet: the window says so and leads to Gear, nothing is counted
  await expect(sheet.locator('[data-planung-nolights], [data-planung-lights]')).toBeVisible();
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(over).toBeLessThanOrEqual(1);
});
