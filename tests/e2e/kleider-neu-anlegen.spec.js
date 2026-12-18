// Bereich: Kleider
// «Neue Kleider direkt anlegen» (Noah 18.12.2026), German UI, phone and desktop: the wardrobe has its own button
// «Kleidung» in the head, beside «Was ziehe ich an?»; it opens the window for a new piece right on the page, already
// set to the switch (cycling) and to the layer and the body zone chosen at the figure. A piece saved without a layer
// waits under «Noch einordnen». Fictional data only (fixture.json + test_data_gtp_ clothes made here); every outside
// request is blocked. KLEIDER_NEU_SHOTS=<folder> saves the pictures for the pull request.
import { test, expect } from './clock.js';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { openData, settle } from './settle.js';
import { openLayers } from './wardrobe-open.js';

const T = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z0-9]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const base = JSON.parse(readFileSync(fileURLToPath(new URL('./fixture.json', import.meta.url)), 'utf8'));
const P = 'test_data_gtp_';
const MARK = { key: 'test_data_gtp_marker', value: 1 };
const SHOTS = process.env.KLEIDER_NEU_SHOTS;
const CLOTHING = ['onbike', 'rain', 'offbike', 'shoes'];
const cloth = (id, name, f = {}) => ({ id, name: `${P}${name}`, category: 'onbike', weightG: 100, qty: 1, weightStatus: 'measured', carry: 'body', defaultBag: 'body', ownership: 'owned', role: null, sets: [], kits: [], domains: ['bikepacking'], ...f });
const CLOTHES = [
  cloth('KN01', 'Merino Langarm', { layer: 'base', zone: 'torso', tempMin: 0, tempMax: 15 }),
  cloth('KN02', 'Winterhose', { layer: 'mid', zone: 'legs', tempMin: -5, tempMax: 10 }),
  cloth('KN03', 'Stirnband', { layer: 'accessory', zone: 'head', tempMin: 0, tempMax: 12 }),
];

const table = (page, name) =>
  page.evaluate((s) => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const q = r.result.transaction(s).objectStore(s).getAll();
      q.onsuccess = () => { r.result.close(); ok(q.result); };
    };
  }), name);

async function start(page, context, info) {
  const data = structuredClone(base);
  data.tables.items = data.tables.items.filter((i) => !CLOTHING.includes(i.category) && !i.layer && !i.zone);
  data.tables.items.push(...CLOTHES);
  data.tables.settings.push(MARK);
  const file = info.outputPath('test_data_gtp_base.json');
  writeFileSync(file, JSON.stringify(data));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./');
  const panel = await openData(page);
  await panel.getByLabel(T('Import backup')).setInputFiles(file);
  await panel.getByRole('button', { name: T('Replace all data') }).press('Enter');
  await settle(page);
  await expect.poll(async () => (await table(page, 'settings')).some((s) => s.key === MARK.key)).toBe(true);
  await page.goto('./#/wardrobe');
  await expect(page.locator('h1.title')).toBeVisible();
  return errors;
}

async function shot(page, info, name) {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${SHOTS}/${name}-${info.project.name}.png` });
}

test('Kleider: new piece from the head button, saved under To sort, found again', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  const add = page.locator('[data-wardrobe-add]');
  await expect(add).toBeVisible();
  await expect(add).toContainText(T('Clothing|add'));
  await expect(add).toHaveAttribute('aria-label', T('Add clothing'));
  await shot(page, info, '1-kopf');

  // the window opens on the page itself (no jump to Material) with a clothing category already set
  await add.click();
  await expect(page).toHaveURL(/#\/wardrobe/);
  const dlg = page.locator('dialog.sheet[open]');
  await expect(dlg).toBeVisible();
  await expect(dlg.locator('#it-name')).toBeVisible();
  await shot(page, info, '2-fenster');
  await dlg.locator('#it-name').fill(`${P}Neue Regenhose`);
  await dlg.getByRole('button', { name: T('Save'), exact: true }).click();
  await expect(dlg).toBeHidden();

  // saved as a cycling piece of a clothing category; with no layer and zone it waits under «Noch einordnen»
  await expect.poll(async () => (await table(page, 'items')).some((i) => i.name === `${P}Neue Regenhose`)).toBe(true);
  const made = (await table(page, 'items')).find((i) => i.name === `${P}Neue Regenhose`);
  expect(['onbike', 'rain', 'offbike', 'shoes']).toContain(made.category);
  expect(made.domains).toEqual(['bikepacking']);
  await expect(page.locator('.toasts, [role="status"]').filter({ hasText: T('"{name}" saved. It waits under «To sort» for its layer and zone.', { name: `${P}Neue Regenhose` }) }).first()).toBeVisible();
  await expect(page.locator('.sort')).toContainText(`${P}Neue Regenhose`);
  await shot(page, info, '3-gespeichert');
  expect(errors).toEqual([]);
});

test('Kleider: a layer and a zone chosen at the figure are already set in the new piece', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'desktop', 'the figure and its pins are drawn on the computer');
  const errors = await start(page, context, info);
  await openLayers(page);
  await page.locator('.ltile').first().click(); // Basis
  await page.locator('[data-wardrobe-add]').click();
  const dlg = page.locator('dialog.sheet[open]');
  await dlg.locator('#it-name').fill(`${P}Neues Unterhemd`);
  await dlg.getByRole('button', { name: T('Save'), exact: true }).click();
  await expect(dlg).toBeHidden();
  await expect.poll(async () => (await table(page, 'items')).find((i) => i.name === `${P}Neues Unterhemd`)?.layer).toBe('base');
  expect(errors).toEqual([]);
});
