// Bereich: Velos und Pflege
// «Eine Velo-Seite pro Velo» (Navigationstest 13.12.2026, Vorschlag 4): the five views of one bike (Pflege, Verschleiss, Setup, Werkstatt, Mappe)
// carry one strip; a tap on it opens the next view of the SAME bike, and the old addresses stay. Fictional data, German UI.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';
import { bikesHash } from '../../src/lib/bikes.js';

const BIKE = 'bike-test';
const VIEWS = [
  { key: 'care', hash: bikesHash({ tab: 'care', bike: BIKE, open: true }) },
  { key: 'wear', hash: bikesHash({ tab: 'care', view: 'wear', bike: BIKE }) },
  { key: 'rig', hash: bikesHash({ tab: 'rig', bike: BIKE }) },
  { key: 'shop', hash: bikesHash({ tab: 'shop', bike: BIKE }) },
  { key: 'mappe', hash: bikesHash({ tab: 'setup', bike: BIKE, sheet: 'all' }) },
];
const NAMES = { care: 'Pflege', wear: 'Verschleiss', rig: 'Setup', shop: 'Werkstatt', mappe: 'Mappe' };

test('every view of a bike shows the strip with its own view lit; a tap opens the next view of the same bike', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info);
  for (const v of VIEWS) {
    await page.goto(`./${v.hash}`);
    const strip = page.locator('[data-velo-reiter]');
    await expect(strip, v.key).toHaveCount(1);
    await expect(strip).toHaveAttribute('data-velo-reiter', v.key);
    await expect(strip.locator('button[aria-pressed="true"]')).toHaveText(NAMES[v.key]);
    await expect(strip.locator('button')).toHaveCount(5);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), v.key).toBeLessThanOrEqual(0);
    await page.screenshot({ path: info.outputPath(`velo-reiter-${v.key}.png`) });
  }
  // a walk through all five by tapping: the bike stays the same one
  await page.goto(`./${VIEWS[0].hash}`);
  for (const v of VIEWS.slice(1)) {
    await page.locator('[data-velo-reiter] button', { hasText: NAMES[v.key] }).click();
    await expect(page.locator('[data-velo-reiter]')).toHaveAttribute('data-velo-reiter', v.key);
    expect(await page.evaluate(() => location.hash)).toContain(`bike=${BIKE}`);
  }
  expect(errors).toEqual([]);
});

test('the strip is not shown where no bike is chosen (the overview of all bikes)', async ({ page, context }, info) => {
  await openHome(page, context, info);
  await page.goto('./#/bikes?tab=shop');
  await expect(page.locator('main')).toBeVisible();
  await expect(page.locator('[data-velo-reiter]')).toHaveCount(0);
});
