// Bereich: Heute
// Warteliste 1 (Noah 02.12.2026): the list «Angefangen» has its door on Heute also without a trip card (a pill under the line «Weiter, wo du warst»),
// and the last two days before a trip the quiet row «Kurzcheck am Velo» stands in «Jetzt dran» (Sitemap «Inspektion»).
// German UI, phone + desktop, fictional data (home0460-fixture.js, the clock stands on Friday 9 October 2026). SHOTS=<folder> saves pictures.
import { test, expect } from './clock.js';
import { openHome, homeFixture, trip, D0, day } from './home0460-fixture.js';

const SHOTS = process.env.SHOTS || '';
const shot = async (page, info, name, loc) => {
  if (!SHOTS) return;
  const w = info.project.name === 'phone' ? 390 : 1440;
  if (loc) {
    await loc.scrollIntoViewIfNeeded();
    await loc.evaluate((e) => { e.style.outline = '3px solid #e8590c'; e.style.outlineOffset = '3px'; });
  }
  await page.screenshot({ path: `${SHOTS}/${name}-${w}.png` });
};

test('Kurzcheck: the day before a trip a quiet row leads to the quick check of its bike', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: homeFixture(), hour: 9 });
  const row = page.locator('[data-kurzcheck], li', { hasText: 'Kurzcheck am Velo' }).first();
  await expect(row).toBeVisible({ timeout: 20_000 });
  await expect(row).toContainText('Scale');
  const link = row.getByRole('link', { name: 'Check starten' });
  await expect(link).toHaveAttribute('href', /view=inspect&bike=bike-test&level=quick/);
  await shot(page, info, 'kurzcheck', row);
});

test('Angefangen: without a trip card the line has a pill that opens the list of what is begun', async ({ page, context }, info) => {
  const data = homeFixture();
  const stamp = `${D0}T06:00:00.000Z`;
  const undated = (id) => ({ ...trip(id, undefined, { status: 'planned', updatedAt: stamp }), startDate: undefined, entries: [] });
  data.tables.trips = [...data.tables.trips.filter((x) => x.status === 'done'), undated('Idee Jura'), undated('Idee Napf'), undated('Idee Rigi')];
  await openHome(page, context, info, { data, hour: 9 });
  const line = page.locator('[data-row="begun"]');
  await expect(line).toBeVisible({ timeout: 20_000 });
  const pill = page.locator('[data-weiter-more] .pill');
  await expect(pill).toBeVisible();
  await shot(page, info, 'angefangen-pille', page.locator('[data-weiter-more]'));
  await pill.click();
  const list = page.getByRole('dialog', { name: 'Angefangen' });
  await expect(list).toBeVisible();
  await expect(list.getByRole('heading')).toContainText('Angefangen');
  await shot(page, info, 'angefangen-liste');
});
