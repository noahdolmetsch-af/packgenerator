// Bereich: Ich, Daten und Sicherung
// «Test- und Beispiel-Reste» (Noah 06.12.2026 «Ja»): Ich › Mehr › the list, one row at a time, with its own question and Undo. Fictional data.
import { test, expect } from './clock.js';
import { openHome, homeFixture, trip, day } from './home0460-fixture.js';

function withLeftovers() {
  const data = homeFixture();
  const T = data.tables;
  T.trips.push(trip('Leftover1', day(-40), { title: 'Test Jura 2', status: 'done', archivedAt: `${day(-30)}T10:00:00.000Z` }));
  T.trips.push({ ...trip('Beispiel1', day(-60)), id: 'ex-trip', title: 'Jura-Runde (Beispiel)' });
  T.rides = [...(T.rides ?? []), { id: 'ride-leftover', name: 'testnavigation 2611231655', date: day(-20), km: 0, tripId: null }];
  T.settings = [...T.settings, { key: 'templates', value: [{ id: 'tpl-keep', name: 'Weekend loop', entries: [] }, { id: 'tpl-test', name: 'TestVorl47', entries: [] }] }];
  return data;
}

test('Test and example leftovers: the list finds them by name, deletes one row, and Undo brings it back', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const T = await openHome(page, context, info, { data: withLeftovers() });
  await page.goto('./#/me');
  await page.locator('details.ich-sec.fold > summary').last().click();
  const row = page.locator('[data-me-row="reste"]');
  await expect(row).toContainText(T('Test and example leftovers'));
  await row.click();
  const sheet = page.locator('dialog[data-reste]');
  await expect(sheet).toBeVisible();
  // the made-up trip of the first start, the old test trip, the ride and the template; the real trips are not there
  await expect(sheet.locator('[data-reste-row="trip"]').filter({ hasText: 'Test Jura 2' })).toHaveCount(1);
  await expect(sheet.locator('[data-reste-row="trip"]').filter({ hasText: 'Jura-Runde (Beispiel)' })).toHaveCount(1);
  await expect(sheet.locator('[data-reste-row="ride"]')).toHaveCount(1);
  await expect(sheet.locator('[data-reste-row="template"]')).toHaveCount(1);
  await expect(sheet.getByText('Herbstrunde')).toHaveCount(0);
  await expect(sheet.getByText('Weekend loop')).toHaveCount(0);
  // the main button and every row are fully inside the window; measured when the window has stopped sliding in (it started from below the
  // screen: the bottom edge read 1637 px instead of 845 once, 22.12.). Standing still = the same edges for 10 frames, not a time.
  await sheet.evaluate((el) => new Promise((done) => {
    let last = '', still = 0;
    const tick = () => {
      const r = el.getBoundingClientRect();
      const k = `${Math.round(r.top)}:${Math.round(r.bottom)}`;
      still = k === last ? still + 1 : 0;
      last = k;
      still >= 10 ? done() : requestAnimationFrame(tick);
    };
    tick();
  }));
  const box = await sheet.boundingBox();
  const vp = page.viewportSize();
  expect(box.y + box.height).toBeLessThanOrEqual(vp.height + 1);

  // the template: ⋯ › Delete asks, then it is gone; Undo brings it back
  const tpl = sheet.locator('[data-reste-row="template"]');
  await tpl.locator('[data-row-menu]').click();
  await page.locator('[data-row-menu-open] [role="menuitem"]').filter({ hasText: T('Delete') }).click();
  const ask = page.getByTestId('ask-delete');
  await expect(ask).toBeVisible();
  await ask.getByRole('button', { name: T('Delete'), exact: true }).last().click();
  await expect(sheet.locator('[data-reste-row="template"]')).toHaveCount(0);
  await page.getByRole('button', { name: T('Undo') }).first().click();
  await expect(sheet.locator('[data-reste-row="template"]')).toHaveCount(1);

  // the ride: Cancel in the question deletes nothing
  const ride = sheet.locator('[data-reste-row="ride"]');
  await ride.locator('[data-row-menu]').click();
  await page.locator('[data-row-menu-open] [role="menuitem"]').filter({ hasText: T('Delete') }).click();
  await page.getByTestId('ask-delete').getByRole('button', { name: T('Cancel') }).click();
  await expect(sheet.locator('[data-reste-row="ride"]')).toHaveCount(1);
  expect(errors).toEqual([]);
});
