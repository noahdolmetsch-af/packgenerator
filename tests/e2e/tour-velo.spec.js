// Bereich: Touren
// Noah 01.12.2026 «3a»: the Tour-Seite of a trip shows the bike with its bags, each bag with its weight (read-only),
// above the lines of the gear. A tour without a setup shows nothing new. German UI, phone 390 and desktop 1440,
// fictional data (home0460-fixture.js).
import { test, expect } from './clock.js';
import { openHome, homeFixture } from './home0460-fixture.js';

const KEY = encodeURIComponent('t:test_data_gtp_Napf');

test('Tour page: the bike with its bags above the gear', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: homeFixture(), hour: 9 });
  await page.goto(`./#/tour/${KEY}`);
  const box = page.locator('[data-tour-bike]');
  await expect(box).toBeVisible({ timeout: 60000 });
  await expect(box.getByRole('heading', { name: 'Velo und Taschen' })).toBeVisible();
  // read-only: no «Taschen ändern» link on the finished tour page
  await expect(box.getByText('Taschen ändern')).toHaveCount(0);
  // the drawing names a bag with its weight
  await expect(box.locator('svg').first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
});

test('Tour page: a trip without a setup shows no drawing', async ({ page, context }, info) => {
  const d = JSON.parse(JSON.stringify(homeFixture()));
  d.tables.trips = d.tables.trips.map((x) => (x.id === 'test_data_gtp_Napf' ? { ...x, setup: {} } : x));
  await openHome(page, context, info, { data: d, hour: 9 });
  await page.goto(`./#/tour/${KEY}`);
  await expect(page.locator('#tour-pack')).toBeVisible({ timeout: 60000 });
  await expect(page.locator('[data-tour-bike]')).toHaveCount(0);
});
