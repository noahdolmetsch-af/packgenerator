// Bereich: Touren
// Computer: nach «Tour erstellen» steht der Fokus auf dem Namen der neuen Tour (Noah, Abnahme im Herbst 2026, früher ein Fall in «abnahme045»). Erfundener Stand pf-fixture.json (test_data_gtp_), nichts verlässt den Vorschau-Server.
import { test, expect } from './clock.js';
import { T, P, load } from './pf-laden.js';

test('5. keyboard: after Create trip the focus is on the new trip name', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'desktop', 'keyboard on the desktop');
  await load(page, context, info);
  await page.getByRole('button', { name: T('New'), exact: true }).filter({ visible: true }).click();
  await page.getByRole('dialog', { name: T('New') }).getByRole('button', { name: T('Plan a trip') }).click();
  const dlg = page.getByRole('dialog', { name: T('Conditions|newtrip') });
  const title = `${P}Fokus Runde`;
  await dlg.getByLabel(T('Name')).fill(title);
  await dlg.getByRole('button', { name: T('Create trip') }).focus();
  await page.keyboard.press('Enter');
  await expect(dlg).toBeHidden();
  const head = page.locator('[data-trip-title]');
  await expect(head).toContainText(title);
  await expect(head).toBeFocused();
});
