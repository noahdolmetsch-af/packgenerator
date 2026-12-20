// Bereich: Material
// Wunsch: erst leihen, dann eine begründete Entscheidung (Noah 25.10.2026 «bitte umsetzten und fortfahren», früher ein Fall in «a-einzeln»). Erfundene Daten (test_data_gtp_), die Uhr steht auf Freitag 9. Oktober 2026.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';
import { tap, noSideways, rows, data, day } from './einzelideen-fixture.js';
import { openRow } from './teil-fenster.js';

test('Wish: borrow first, then a reasoned decision', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { data: data() });
  await page.goto('./#/gear?item=test_data_gtp_wish');
  const fold = await openRow(page.locator('dialog[open]'), 'trial'); // changed on purpose (Noah «1-5a» 20.12.2026): the row sits under «Mehr Angaben»
  await fold.locator('[data-trial-from]').fill('test_data_gtp_ Verleih');
  await fold.locator('[data-trial-until]').fill(day(3));
  await tap(fold.locator('[data-trial-start]'), info);
  await expect(fold.locator('[data-trial-running]')).toContainText('test_data_gtp_ Verleih');
  await tap(fold.locator('[data-trial-decide]'), info);
  await fold.locator('[data-trial-why]').fill('test_data_gtp_ zu schwer');
  await tap(fold.locator('[data-trial-no]'), info);
  await expect(fold.locator('[data-trial-verdict="no"]')).toContainText('test_data_gtp_ zu schwer');
  await expect.poll(async () => (await rows(page, 'items')).find((i) => i.id === 'test_data_gtp_wish')?.trial?.verdict).toBe('no');
  expect(await noSideways(page)).toBe(0);
  expect(errors).toEqual([]);
});
