// Bereich: Kleider
// Kleider: eine Reparatur statt Aussortieren, abgehakt und mit Rückgängig gelöscht (Noah 25.10.2026 «bitte umsetzten und fortfahren», früher ein Fall in «a-einzeln»). Erfundene Daten (test_data_gtp_), die Uhr steht auf Freitag 9. Oktober 2026.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';
import { T, tap, noSideways, rows, data, day } from './einzelideen-fixture.js';
import { openRow } from './teil-fenster.js';

test('Clothing: a repair job instead of sorting out, ticked and deleted with Undo', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { data: data() });
  await page.goto('./#/gear?item=test_data_gtp_jacke');
  const fold = await openRow(page.locator('dialog[open]'), 'repair'); // changed on purpose (Noah «1-5a» 20.12.2026): the row sits under «Mehr Angaben»
  await tap(fold.locator('[data-repair-suggest]').nth(1), info);
  const job = fold.locator(`[data-repair="${T('Replace the zip')}"]`);
  await expect(job).toBeVisible();
  await job.locator('[data-repair-tick]').check();
  await expect.poll(async () => (await rows(page, 'items')).find((i) => i.id === 'test_data_gtp_jacke')?.repairs?.[0]?.done).toBe(day(0));
  await tap(job.locator('[data-repair-del]'), info);
  await tap(page.getByTestId('ask-delete').locator('.btn.del'), info);
  await expect(job).toHaveCount(0);
  await tap(page.getByRole('button', { name: T('Undo') }).last(), info);
  await expect(job).toBeVisible();
  expect(await noSideways(page)).toBe(0);
  expect(errors).toEqual([]);
});
