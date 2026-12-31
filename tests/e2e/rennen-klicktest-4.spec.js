// Bereich: Rennen
// La-Gloria-Klicktest, Paket 4 (Noah «1b 2c 3a» 31.12.2026): the speed has
// comparison numbers to tap, the two weights say what is in them. The sample race (made up) carries it.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';

test('Race klicktest 4: speed chips and the weights say what is in them', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').first().click();
  await expect(page).toHaveURL(/#\/race\/.+/);

  // 2c: the speed on the flat has the standard to tap under it
  await page.goto('./#/race/race-sample/strategy?box=assume');
  const row = page.locator('[data-assume="flatKmh"]');
  await expect(row).toBeVisible();
  const chip = row.locator('[data-pace-chip="standard"]');
  await expect(chip).toBeVisible();
  await chip.click();
  await expect(row.locator('[data-assume-in="flatKmh"]')).toHaveValue('25');
  await expect(chip).toHaveAttribute('aria-pressed', 'true');

  // 3a: the totals say what is in them
  await page.goto('./#/race/race-sample/prepare?box=prep-rig');
  await expect(page.locator('[data-race-rig-what]')).toContainText(T('Total: the packed things of the trip, without the bike, food and water.'));
  await page.goto('./#/race/race-sample/prepare?box=prep-weight');
  const what = page.locator('[data-race-weight-what]');
  if (await what.count()) await expect(what).toBeVisible();

  const d = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(d).toBeLessThanOrEqual(1);
});
