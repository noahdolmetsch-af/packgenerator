// «Wertliste» zeigt zuerst 20 Zeilen (impeccable F-12, Noah «b» 29.11.2026): 600 Zeilen in einem Stück liest niemand.
// «Alle n zeigen» öffnet den Rest; die Summe und das PDF zählen immer alle Zeilen. Die Häkchen sind im App-Stil, nicht die blauen des Browsers.
// Fictional data (home0460 fixture, copies of its gear), German.
import { test, expect } from './clock.js';
import { openHome, homeFixture } from './home0460-fixture.js';

const MORE = 60;

test('Wertliste: first 20 rows, «Alle n zeigen» opens the rest, the sum counts all, the ticks are the app ticks', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const data = homeFixture();
  const base = data.tables.items.find((i) => i.ownership === 'owned');
  for (let k = 0; k < MORE; k++) data.tables.items.push({ ...base, id: `test_data_gtp_WL${k}`, name: `test_data_gtp_ Wert ${String(k).padStart(2, '0')}`, priceChf: 10 + k, boughtAt: '2026-05-01' });
  await openHome(page, context, info, { hour: 9, data });
  await page.goto('./#/gear/wertliste');
  const rows = page.locator('[data-wl-row]');
  await expect(rows.first()).toBeVisible();
  await expect(rows).toHaveCount(20);
  const more = page.locator('[data-wl-more]');
  await expect(more).toBeVisible();
  const label = (await more.innerText()).trim();
  expect(label).toMatch(/^Alle \d+ zeigen$/);
  const n = Number(label.match(/\d+/)[0]);
  expect(n).toBeGreaterThan(MORE);
  // the sum counts every row, also those not shown: the line «n Teile» names all of them
  await expect(page.locator('[data-wl-sum]')).toContainText(`${n - (await page.locator('[data-wl-sum]').innerText()).match(/(\d+) Velo/)[1]} Teile`);
  // the main button stays on screen height-wise: the page is no longer a giant piece
  const tall = await page.evaluate(() => document.documentElement.scrollHeight);
  expect(tall).toBeLessThan(6000);
  // ticks in the app style: no browser box, a brand colour once ticked
  const tick = rows.first().locator('input[type=checkbox]');
  expect(await tick.evaluate((el) => getComputedStyle(el).appearance)).toBe('none');
  expect(await tick.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe('rgb(255, 255, 255)');
  // open the rest, close it again
  await more.click();
  await expect(rows).toHaveCount(n);
  await expect(more).toContainText('Nur die ersten 20 zeigen');
  await more.click();
  await expect(rows).toHaveCount(20);
  // a filter that leaves few rows shows no button
  await page.locator('[data-wl-f="noprice"]').click();
  await expect(more).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});
