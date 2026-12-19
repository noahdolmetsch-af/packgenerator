// Bereich: Material
// Klicktest Material 18.12.2026 (A1, A2, A4): the window of an item opens at its top, the
// «Select» bar stands beside the side bar on a computer, the ••• menu of a row begins with
// Change and Copy and a copy is a new item. Fictional data only (v038-fixture.js).
import { test, expect } from './clock.js';
import { P, v038Start } from './v038-fixture.js';

test('gear repair: item window opens at the top, select bar beside the side bar, row menu has Change and Copy', async ({ page, context }, info) => {
  const errors = await v038Start(page, context, info, expect);
  await page.evaluate(() => localStorage.setItem('gear.display', 'list'));
  await page.goto(`./#/gear?q=${encodeURIComponent(`${P} Rain`)}`);
  const rows = page.locator('li.gr');
  await expect(rows.first()).toBeVisible();

  // A4: the row menu starts with Change and Copy (the app's one order).
  const jacket = page.locator(`li.gr[data-item="${P}KL05"]`);
  await jacket.getByRole('button', { name: 'Aktionen', exact: true }).click();
  const menu = page.locator('dialog.rowmenu');
  const labels = await menu.locator('li button > span:first-child').allTextContents();
  expect(labels.slice(0, 2)).toEqual(['Ändern', 'Kopieren']);

  // A4: Copy opens a new item with its own name; nothing is saved before Save.
  await menu.getByRole('button', { name: /^Kopieren/ }).click();
  const copy = page.getByRole('dialog').filter({ has: page.getByLabel('Name') });
  await expect(copy.getByLabel('Name')).toHaveValue(/^Kopie von /);
  await copy.getByRole('button', { name: /^(Abbrechen|Schliessen)/ }).first().click();

  // A1: a tap on a row opens the window at its top, not scrolled down to the empty message.
  await jacket.locator('button.main').click();
  const dlg = page.locator('dialog[open]').last();
  await expect(dlg).toBeVisible();
  await expect.poll(() => dlg.evaluate((d) => d.scrollTop)).toBe(0);
  await expect(dlg.getByRole('heading', { name: /Regenjacke/ }).first()).toBeInViewport();

  expect(errors).toEqual([]);
});

test('gear repair: the select bar does not cover the side bar on a computer', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'desktop', 'the side bar exists on the computer only');
  const errors = await v038Start(page, context, info, expect);
  await page.evaluate(() => localStorage.setItem('gear.display', 'list'));
  await page.goto('./#/gear');
  await page.getByRole('button', { name: 'Auswählen', exact: true }).click();
  const bar = page.getByRole('region', { name: 'Ausgewählte Teile' });
  await expect(bar).toBeVisible();
  const box = await bar.boundingBox();
  const side = await page.locator('aside.side').boundingBox();
  expect(box.x, 'the bar starts right of the side bar').toBeGreaterThanOrEqual(side.x + side.width - 1);
  expect(errors).toEqual([]);
});
