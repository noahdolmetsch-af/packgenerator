// Bereich: Rennen
// Three paces side by side in the box «Scenarios» of the plan (Noah 17.12.2026 «Gross: Szenarien vergleichen», Paket 1). Invented sample race; German UI.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';
import { settle } from './settle.js';

const getRace = (page) =>
  page.evaluate(
    () =>
      new Promise((done, fail) => {
        const req = indexedDB.open('pack-generator');
        req.onerror = fail;
        req.onsuccess = () => {
          const db = req.result;
          db.transaction('settings').objectStore('settings').get('races').onsuccess = (e) => {
            done(e.target.result?.value?.races?.['race-sample'] ?? null);
            db.close();
          };
        };
      }),
  );

test('Plan: three paces side by side, one can be taken as the plan', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').click();
  await expect(page.locator('[data-race-sample]')).toBeVisible();
  await settle(page);
  await page.goto('./#/race/race-sample/plan');
  const table = page.locator('[data-pace-table]');
  await expect(table).toBeVisible();
  await expect(table.locator('th[data-pace]')).toHaveCount(3);
  await expect(table.locator('th[data-pace="cautious"]')).toHaveText('Vorsichtig');
  await expect(table.locator('th[data-pace="ambitious"]')).toHaveText('Ehrgeizig');
  // energy: every pace has a number; the faster pace uses and eats less in total (fewer hours)
  await expect(table.locator('[data-pace-burn]')).toHaveCount(3);
  await expect(table.locator('[data-pace-eat="ambitious"]')).toHaveText(/\d/);
  // the plan as it is stays: nothing changes until a pace is taken
  const before = (await getRace(page)).assume ?? {};
  const flat0 = before.flatKmh ?? 25;
  const pause0 = before.pausePct ?? 25;
  await page.locator('[data-pace-use="ambitious"]').click();
  await expect.poll(async () => (await getRace(page)).assume?.flatKmh).toBeGreaterThan(flat0);
  await expect.poll(async () => (await getRace(page)).assume?.pausePct).toBeLessThan(pause0);
  expect(errors).toEqual([]);
});
