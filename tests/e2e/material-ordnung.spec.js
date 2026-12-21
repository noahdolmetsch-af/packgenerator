// Bereich: Material
// «Material in Ordnung bringen» (Noah «1-5a» 20.12.2026, Material einfacher Schritt 4): one helper in «…» asks only what is
// missing or unclear, one thing after the other; every answer has Undo, «Später» puts a thing at the end. Fictional data
// (material0472-fixture, test_data_gtp_), German.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';
import { materialFixture } from './material0472-fixture.js';
import { openTools } from './gearmenu.js';

test('Put gear in order: weigh with Undo, later, then still there', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { data: materialFixture() });
  await page.goto('./#/gear');
  // the three old tools are one entry, with the number of what is missing
  const tools = await openTools(page);
  await expect(tools.locator('[data-gear-quick-item="weigh"], [data-gear-quick-item="check"], [data-gear-quick-item="unused"]')).toHaveCount(0);
  const row = tools.locator('[data-gear-quick-item="tidy"]');
  await expect(row).toContainText('Material in Ordnung bringen');
  await expect(row.locator('.badge')).toBeVisible();
  await row.click();
  const tidy = page.locator('section[data-tidy]');
  await expect(tidy.getByRole('heading', { name: 'Material in Ordnung bringen' })).toBeVisible();
  await expect(page).toHaveURL(/tab=tidy/);
  await expect(tidy.locator('[data-tidy-count="weight"]')).toContainText('ohne Gewicht');
  // the weights come first
  const task = tidy.locator('[data-tidy-task]');
  await expect(task).toHaveAttribute('data-tidy-task', 'weight');
  const name = task.locator('.name');
  const first = (await name.textContent()).trim();
  // a wrong number says what to type
  await tidy.locator('[data-tidy-grams]').fill('abc');
  await tidy.getByRole('button', { name: 'Speichern und weiter' }).click();
  await expect(tidy.getByRole('alert')).toBeVisible();
  await tidy.locator('[data-tidy-grams]').fill('250');
  await tidy.getByRole('button', { name: 'Speichern und weiter' }).click();
  const undo = tidy.getByRole('status');
  await expect(undo).toContainText('250 g');
  await expect(name).not.toHaveText(first);
  // Undo brings the same thing back in front
  await undo.getByRole('button', { name: 'Rückgängig' }).click();
  await expect(name).toHaveText(first);
  // «Später» puts it at the end
  await tidy.locator('[data-tidy-later]').click();
  await expect(name).not.toHaveText(first);
  // the address keeps the helper; «Fertig» goes back to the list
  await page.reload();
  await expect(page.locator('section[data-tidy]')).toBeVisible();
  await page.locator('section[data-tidy]').getByRole('button', { name: 'Fertig' }).click();
  await expect(page.locator('[data-gear-line]')).toBeVisible();
  // the line under the search starts the same helper
  await page.locator('[data-gear-weigh]').click();
  await expect(page.locator('section[data-tidy]')).toBeVisible();
  // the end of the helper names the way on (Sackgassen-Waechter): the building blocks, then a trip
  await expect(page.locator('section[data-tidy] [data-als-naechstes]')).toContainText('Bausteine');
  // a link to a view of Material (here: Bewaehrt) leaves the helper and shows that view
  await page.evaluate(() => { location.hash = '#/gear?view=proven'; });
  await expect(page.locator('section[data-tidy]')).toHaveCount(0);
  await expect(page.locator('main')).toContainText('Bewährt');
  expect(errors).toEqual([]);
});

test('Put gear in order: a never checked item, still there with Undo', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: materialFixture() });
  await page.goto('./#/gear?tab=tidy');
  const tidy = page.locator('section[data-tidy]');
  await expect(tidy).toBeVisible();
  // skip every weight and category until the first question «Hast du es noch?»
  const task = tidy.locator('[data-tidy-task]');
  await expect(task).toBeVisible();
  for (let i = 0; i < 12 && (await task.getAttribute('data-tidy-task')) !== 'check' && (await task.getAttribute('data-tidy-task')) !== 'unused'; i++) {
    const before = await task.locator('.name').textContent();
    await tidy.locator('[data-tidy-later]').click();
    await expect(task.locator('.name')).not.toHaveText(before);
  }
  await expect(task).toHaveAttribute('data-tidy-task', /check|unused/);
  const name = task.locator('.name');
  const first = (await name.textContent()).trim();
  await tidy.locator('[data-tidy-keep]').click();
  await expect(tidy.getByRole('status')).toContainText('noch da');
  await expect(name).not.toHaveText(first);
  await tidy.getByRole('status').getByRole('button', { name: 'Rückgängig' }).click();
  await expect(name).toHaveText(first);
});
