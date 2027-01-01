// Bereich: Velos und Pflege
// «Am Velo gemacht» (Noah 29.12.2026 «1a, b und d, 2a, 3a, 4a, 5a b c»): the window in which you say what you did on a bike
// (chain lubed, bike washed, sealant, tyres pumped, something else), on which bike and when. It opens from the + menu and from the
// three tiles in «Heute abhaken» (one tap writes it at once); the bike ridden last stands on top; the toast says when it was last; Undo takes it back.
// The search «kette» shows one row per bike. Fictional fixture (home0460-fixture), German UI; the clock stands on 9 October 2026.
import { test, expect } from './clock.js';
import { D0, day, openHome } from './home0460-fixture.js';
import { WINDOWS_ON, settle } from './settle.js';

test.use({ storageState: WINDOWS_ON });

const bikeNow = (page, id) =>
  page.evaluate((id) => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const q = r.result.transaction('bikes').objectStore('bikes').get(id);
      q.onsuccess = () => { r.result.close(); ok(q.result ?? null); };
    };
  }), id);
const chainDays = (b) => ((b?.parts ?? []).find((p) => p.key === 'chain')?.history ?? []).filter((h) => h.action === 'service').map((h) => h.date);

test.beforeEach(async ({ page }) => {
  page.on('dialog', (d) => { throw new Error(`browser dialog: ${d.message()}`); });
});

test('the three tiles in Heute abhaken write at once for the bike ridden last, with Undo', async ({ page, context }, info) => {
  await openHome(page, context, info);
  await expect(page.locator('[data-tile-extra]')).toHaveCount(3);
  await page.locator('[data-tile-extra="wash"]').click();
  const toast = page.getByRole('status').filter({ hasText: 'Velo gewaschen' });
  await expect(toast).toBeVisible();
  const b = await bikeNow(page, 'bike-test'); // the trips of the fixture ride this one
  expect(b.washes.at(-1)).toMatchObject({ date: day(0), by: 'self' });
  await toast.getByRole('button', { name: /Rückgängig/ }).click();
  await expect.poll(async () => ((await bikeNow(page, 'bike-test')).washes ?? []).some((w) => w.date === day(0))).toBe(false);
  await page.locator('[data-tile-extra="pressure"]').click();
  await expect(page.getByRole('status').filter({ hasText: 'Reifen' })).toBeVisible();
  expect((await bikeNow(page, 'bike-test')).parts.find((p) => p.key === 'tyres').history.at(-1)).toMatchObject({ action: 'check', date: day(0) });
});

test('chain lubed on another bike, yesterday, with a product: written, toast with last time, Undo', async ({ page, context }, info) => {
  await openHome(page, context, info);
  await page.getByRole('button', { name: 'Neu', exact: true }).first().click();
  await page.locator('[data-new-amvelo]').click();
  const sheet = page.locator('[data-amvelo-sheet]');
  await sheet.locator('[data-amvelo-job="chain"]').click();
  const bikes = sheet.locator('[data-amvelo-bike]');
  await expect(bikes).toHaveCount(4);
  await expect(bikes.first()).toHaveAttribute('data-amvelo-bike', 'bike-test'); // the bike ridden last stands on top
  await expect(bikes.first()).toContainText('zuletzt gefahren');
  await expect(bikes.first()).toHaveAttribute('aria-checked', 'true');
  await sheet.locator('[data-amvelo-bike="test_data_gtp_spark"]').click();
  await sheet.getByRole('radio', { name: 'Gestern' }).click();
  await sheet.locator('[data-amvelo-product]').fill('Testwachs');
  await sheet.locator('[data-amvelo-save]').click();
  await expect(sheet).toBeHidden();
  const toast = page.getByRole('status').filter({ hasText: 'Kette geölt' });
  await expect(toast).toContainText('Spark');
  await expect(toast).toContainText('Zuletzt');
  await expect(toast).toContainText('Nächstes Mal in etwa 150 km');
  const b = await bikeNow(page, 'test_data_gtp_spark');
  expect(chainDays(b)).toContain(day(-1));
  const e = b.parts.find((p) => p.key === 'chain').history.at(-1);
  expect(e).toMatchObject({ date: day(-1), by: 'self', product: 'Testwachs' });
  await toast.getByRole('button', { name: /Rückgängig/ }).click();
  expect(chainDays(await bikeNow(page, 'test_data_gtp_spark'))).not.toContain(day(-1));
});

test('from the + menu: bike washed on the bike ridden last, today', async ({ page, context }, info) => {
  await openHome(page, context, info);
  await page.getByRole('button', { name: 'Neu', exact: true }).first().click();
  await page.locator('[data-new-amvelo]').click();
  const sheet = page.locator('[data-amvelo-sheet]');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('[data-amvelo-save]')).toBeDisabled(); // nothing chosen yet
  await sheet.locator('[data-amvelo-job="wash"]').click();
  await sheet.locator('[data-amvelo-save]').click();
  await expect(page.getByRole('status').filter({ hasText: 'Velo gewaschen' })).toBeVisible();
  const b = await bikeNow(page, 'bike-test');
  expect((b.washes ?? []).map((w) => w.date)).toContain(D0);
});

test('something else needs words and shows in bike.jobs', async ({ page, context }, info) => {
  await openHome(page, context, info);
  await page.getByRole('button', { name: 'Neu', exact: true }).first().click();
  await page.locator('[data-new-amvelo]').click();
  const sheet = page.locator('[data-amvelo-sheet]');
  await sheet.locator('[data-amvelo-job="other"]').click();
  await expect(sheet.locator('[data-amvelo-save]')).toBeDisabled();
  await sheet.locator('[data-amvelo-text]').fill('Bremsbeläge gereinigt');
  await expect(sheet.locator('[data-amvelo-save]')).toBeEnabled();
  await sheet.locator('[data-amvelo-save]').click();
  await expect(page.getByRole('status').filter({ hasText: 'Bremsbeläge gereinigt' })).toBeVisible();
  const b = await bikeNow(page, 'bike-test');
  expect(b.jobs.at(-1)).toMatchObject({ date: D0, text: 'Bremsbeläge gereinigt', by: 'self' });
});

test('the search: kette shows the bikes, the one ridden last on top, a tap enters it', async ({ page, context }, info) => {
  await openHome(page, context, info);
  const glass = page.getByRole('button', { name: 'Alles durchsuchen' });
  if (await glass.first().isVisible()) await glass.first().click();
  else await page.evaluate(() => window.dispatchEvent(new Event('pg:search')));
  const input = page.locator('input[type=search]:visible').first();
  await input.fill('kette');
  const rows = page.getByText(/: Kette geölt$/);
  await expect(rows.first()).toContainText('Scale'); // the bike the trips of the fixture ride, ridden last
  expect(await rows.count()).toBeGreaterThanOrEqual(3);
  await rows.first().click();
  await expect(page.getByRole('status').filter({ hasText: 'Kette geölt' })).toBeVisible();
  expect(chainDays(await bikeNow(page, 'bike-test'))).toContain(D0);
});
