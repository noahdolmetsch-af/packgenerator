// Bereich: Touren
// «Ein Editor» (Noah «Ja, so umsetzen» 19.12.2026): in der Vorlage werden Bausteine erklärt, umbenannt, mit
// Teilen gefüllt, neu gemacht und gelöscht, und die Sportart steht im Rahmen. Erfundene Daten (test_data_gtp_).
import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { openData, settle } from './settle.js';

const FIX = fileURLToPath(new URL('./templates-fixture.json', import.meta.url));
const T = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
async function start(page, context) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date('2026-10-09T10:00:00+02:00'));
  await page.goto('./');
  const data = await openData(page);
  await data.getByLabel(T('Import backup')).setInputFiles(FIX);
  await data.getByRole('button', { name: T('Replace all data') }).press('Enter');
  await settle(page);
  await expect(data.getByText(/importiert/)).toBeVisible();
  return errors;
}
const table = (page, name) =>
  page.evaluate((n) => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const q = r.result.transaction(n).objectStore(n).getAll();
      q.onsuccess = () => { r.result.close(); ok(q.result); };
    };
  }), name);
const setting = async (page, key) => (await table(page, 'settings')).find((s) => s.key === key)?.value;
const wide = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

test('Vorlage: Bausteine umbenennen, Teile ändern, neu machen, löschen, alles mit Rückgängig', async ({ page, context }) => {
  const errors = await start(page, context);
  await page.goto('./#/pack/templates/tpl-jura');
  const blocks = page.getByRole('region', { name: T('Building blocks') });
  // The block is explained where it is chosen.
  await expect(blocks.getByText(T('Groups of items that come along together, for example Tent. Tap to add or leave out.'))).toBeVisible();
  await blocks.locator('details summary', { hasText: T('Single items of the blocks') }).click();
  const tools = blocks.locator('[data-block-tools="u-regen"]');

  // Rename: one window, the name changes in the sets list.
  await tools.getByRole('button', { name: T('Rename'), exact: true }).click();
  const dlg = page.locator('dialog[open]');
  await dlg.getByRole('textbox').fill('test_data_gtp_ Regenzeug');
  await dlg.getByRole('textbox').press('Enter');
  await expect.poll(async () => (await setting(page, 'sets')).find((s) => s.key === 'u-regen').name).toBe('test_data_gtp_ Regenzeug');
  await page.getByRole('status').getByRole('button', { name: T('Undo') }).click();
  await expect.poll(async () => (await setting(page, 'sets')).find((s) => s.key === 'u-regen').name).toBe('Regen');

  // Items: take one out with ✕ (Undo brings it back), add one with the search.
  await tools.getByRole('button', { name: T('Change items'), exact: true }).click();
  const sheet = page.locator('dialog[data-block-items]');
  await expect(sheet).toBeVisible();
  const inRain = async () => (await table(page, 'items')).filter((i) => i.sets?.includes('u-regen')).map((i) => i.id).sort();
  expect(await inRain()).toEqual(['RA03', 'RA04', 'RA05']);
  await sheet.getByRole('button', { name: T('Take {name} out of {block}', { name: 'test_data_gtp_ Überschuhe', block: 'Regen' }) }).click();
  await expect.poll(inRain).toEqual(['RA03', 'RA05']);
  await sheet.getByRole('status').getByRole('button', { name: T('Undo') }).click(); // the window is modal: its Undo stands inside it
  await expect.poll(inRain).toEqual(['RA03', 'RA04', 'RA05']);
  await sheet.getByLabel(T('Search an item')).fill('Stirnlampe');
  await sheet.getByRole('button', { name: T('Add {name}', { name: 'test_data_gtp_ Stirnlampe' }) }).click();
  await expect.poll(inRain).toEqual(['LI03', 'RA03', 'RA04', 'RA05']);
  await sheet.getByRole('button', { name: T('Done'), exact: true }).click();
  await expect(sheet).toHaveCount(0);

  // New block: a name, it joins the template, and its items window opens for filling.
  await blocks.getByRole('button', { name: T('Building block'), exact: true }).click();
  await page.locator('dialog[open]').getByRole('textbox').fill('test_data_gtp_ Mein Baustein');
  await page.locator('dialog[open]').getByRole('textbox').press('Enter');
  await expect(page.locator('dialog[data-block-items]')).toBeVisible();
  await page.locator('dialog[data-block-items]').getByRole('button', { name: T('Done'), exact: true }).click();
  const made = (await setting(page, 'sets')).find((s) => s.name === 'test_data_gtp_ Mein Baustein');
  expect(made).toBeTruthy();
  await expect.poll(async () => (await setting(page, 'templates')).find((x) => x.id === 'tpl-jura').blocks).toContain(made.key);

  // Delete: the window asks where the items go, then Undo.
  await blocks.locator(`[data-block-tools="${made.key}"]`).getByRole('button', { name: T('Delete'), exact: true }).click();
  await page.locator('dialog[open]').getByRole('button', { name: T('Delete'), exact: true }).click();
  await expect.poll(async () => (await setting(page, 'sets')).some((s) => s.key === made.key)).toBe(false);
  await page.getByRole('status').getByRole('button', { name: T('Undo') }).click();
  await expect.poll(async () => (await setting(page, 'sets')).some((s) => s.key === made.key)).toBe(true);
  expect(await wide(page)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('Vorlage: die Sportart steht im Rahmen und lässt sich ändern', async ({ page, context }) => {
  const errors = await start(page, context);
  await page.goto('./#/pack/templates/tpl-jura');
  const row = page.locator('[data-tpl-kind]');
  await expect(row).toContainText(T('Bikepacking'));
  await row.click();
  const kinds = page.getByRole('group', { name: T('Sport') });
  await kinds.getByRole('button', { name: T('Gravel'), exact: true }).click();
  await expect.poll(async () => (await setting(page, 'templates')).find((x) => x.id === 'tpl-jura').sport).toBe('gravel');
  await expect(row).toContainText(T('Gravel'));
  await kinds.getByRole('button', { name: T('Hiking'), exact: true }).click();
  await expect.poll(async () => (await setting(page, 'templates')).find((x) => x.id === 'tpl-jura')).toMatchObject({ domain: 'hiking', sport: 'hiking', bikeId: null });
  expect(await wide(page)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});
