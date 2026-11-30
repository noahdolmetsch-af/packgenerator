// Bereich: Material
// Computer: die Statuszeile nach «Übernehmen» im Import, und ein Übernehmen ohne Neues sagt es (Noah, Abnahme im Herbst 2026, früher ein Fall in «abnahme045»). Erfundener Stand pf-fixture.json (test_data_gtp_), nichts verlässt den Vorschau-Server.
import { test, expect } from './clock.js';
import { writeFileSync } from 'node:fs';
import { T, P, load } from './pf-laden.js';
import { openData } from './settle.js';

test('import: the status line after an apply, and an apply that adds nothing says so', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'desktop', 'one is enough');
  await load(page, context, info);
  const file = info.outputPath('test_data_gtp_import045.json');
  writeFileSync(file, JSON.stringify({
    kind: 'gear-import',
    version: 1,
    created: '2026-10-09',
    items: [{ sourceId: 'GTP9001', mergedIds: [], category: 'onbike', name: `${P}Import Socken`, qty: 1, areas: ['Velo'], zone: 'feet', layer: 'accessory', tempMin: 5, tempMax: 15, tempClass: '', owned: true, optional: false, rule: '', notes: '', weightG: 50 }],
    kits: [{ id: 'K9', name: `${P}Kit Socken`, minC: 5, maxC: 15, items: ['GTP9001'], note: '' }],
  }));
  const stage = async () => {
    await page.goto('./');
    const panel = await openData(page);
    await panel.locator('input[type=file]').setInputFiles(file);
    await panel.getByRole('dialog', { name: T('Check import') }).getByRole('link', { name: T('Check import') }).click();
    await expect(page).toHaveURL(/#\/gear\/import$/);
  };
  await stage();
  const line = page.locator('[data-applied]');
  await expect(line).toHaveText(T('nothing applied yet'));
  await page.getByRole('button', { name: T('Apply|import'), exact: true }).click();
  const applied = T('applied {when}').replace('{when}', '').trim();
  await expect(line).toContainText(applied);
  await expect(line).not.toContainText(T('nothing applied yet'));
  // The same file again: everything is there already.
  await stage();
  await expect(line).toHaveText(T('nothing applied yet'));
  await page.getByRole('button', { name: T('Apply|import'), exact: true }).click();
  await expect(page.locator('[data-nothing]')).toHaveText(T('Nothing to add: all items were already complete.'));
  await expect(page.locator('.done')).not.toContainText(T('{enriched} completed, {added} new, {learn} learnings. A backup was made first.', { enriched: 0, added: 0, learn: 0 }));
  await expect(line).toContainText(applied);
  await page.getByRole('button', { name: T('Undo') }).first().click();
  await expect(page.getByText(T('Undone: everything is as before the import. The list waits here again.'))).toBeVisible();
  await expect(line).toHaveText(T('nothing applied yet'));
});
