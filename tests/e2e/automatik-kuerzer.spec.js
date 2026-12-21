// Bereich: Packen
// impeccable F-21 (Noah «Freigeben» 21.12.2026): «Automatik» (#/blocks/automatik) was 5716 px on the phone. Own blocks with a
// rule come first, at most six, then «Alle n zeigen»; the empty blocks of Baden and of the night wait in one folded row.
// Fictional data only (test_data_gtp_).
import { test, expect } from './clock.js';
import { openHome, homeFixture } from './home0460-fixture.js';

const phone = (info) => info.project.name === 'phone';
const tap = (loc, info) => (phone(info) ? loc.tap() : loc.click());

const OWN = Array.from({ length: 8 }, (_, i) => ({ key: `u-kurz${i}`, name: `test_data_gtp_ Eigener ${i + 1}` }));
OWN[7].rule = { metric: 'train', on: true };

test('Automatik: own blocks at most six with Show all, empty blocks in one folded row', async ({ page, context }, info) => {
  test.setTimeout(120_000);
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  const data = homeFixture();
  data.tables.settings.push({ key: 'sets', value: OWN });
  const T = await openHome(page, context, info, { data });
  const main = page.locator('main');
  await page.goto('./#/blocks/automatik');

  // own blocks: six rows, the one with a rule first, then «Alle 8 zeigen»
  const own = main.getByRole('region', { name: T('Your own building blocks') });
  await expect(own.locator('li.blk')).toHaveCount(6);
  await expect(own.locator('li.blk').first()).toContainText('test_data_gtp_ Eigener 8');
  await expect(own.locator('li.blk').first()).toContainText(T('comes along:'));
  const all = own.locator('[data-own-all]');
  await expect(all).toHaveText(T('Show all {n}').replace('{n}', '8'));
  await tap(all, info);
  await expect(own.locator('li.blk')).toHaveCount(8);
  await expect(all).toHaveText(T('Show fewer'));
  await tap(all, info);
  await expect(own.locator('li.blk')).toHaveCount(6);

  // Baden and the night: no «noch leer» row outside a fold; an open fold shows each empty block with its rule
  for (const name of ['Bathing|group', 'Night and stages']) {
    const sec = main.getByRole('region', { name: T(name) });
    await expect(sec).toBeVisible();
    await expect(sec.locator('li.blk', { hasText: T('still empty: suggests nothing when packing') })).toHaveCount(0); // a closed fold builds no rows
    const fold = sec.locator('details[data-empty-blocks]');
    if (await fold.count()) {
      await tap(fold.locator('> summary'), info);
      await expect(fold.locator('li.blk').first()).toContainText(T('still empty: suggests nothing when packing'));
      await expect(fold.locator('li.blk .rchip').first()).toBeVisible();
    }
  }
  expect(errors).toEqual([]);
});
