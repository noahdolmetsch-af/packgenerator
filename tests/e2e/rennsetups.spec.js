// Bereich: Touren
// «Rennsetups» und «Bestes Material» (Noah «1a 2a 3a 4a 5a» 01.01.2027): ein Setup aus einem Video Teil für Teil aufschreiben, nach Bereich ansehen,
// daraus eine Vorlage machen und das Fehlende auf die Wunschliste legen; beim Besten Material «Will ich» und «Hab ich». Erfundene Daten (test_data_gtp_).
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { openData, settle } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
const FIXTURE = fileURLToPath(new URL('./templates-fixture.json', import.meta.url));

async function start(page, context) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date('2026-10-09T10:00:00+02:00'));
  await page.goto('./');
  const data = await openData(page);
  await data.getByLabel(T('Import backup')).setInputFiles(FIXTURE);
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
const noScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

test('Rennsetups: Beispiel, Setup, Teile, nach Bereich, Vorlage, Fehlendes auf die Wunschliste', async ({ page, context }) => {
  const errors = await start(page, context);
  const before = (await table(page, 'items')).length;
  await page.goto('./#/rennsetups');
  // the page starts with an example that says so; the chip of the tab is there
  await expect(page.locator('[data-rs-example]')).toBeVisible();
  await expect(page.locator('[data-page="rennsetups"]').getByText(T('Example'), { exact: true })).toBeVisible();

  // a setup from a video
  await page.locator('[data-rs-add]').first().click();
  const dlg = page.locator('dialog[open]');
  await dlg.getByLabel(T('Link')).fill('https://www.youtube.com/watch?v=test');
  await dlg.getByLabel(T('Title')).fill('test_data_gtp_ Rennen 2026');
  await dlg.getByRole('button', { name: T('Save') }).click();
  const card = page.locator('[data-rs-card]:not([data-rs-example])');
  await expect(card).toBeVisible();
  await expect(card.locator('[data-rs-watch]')).toBeVisible();

  // two parts: one you have in Material (same name), one you do not
  for (const [name, bag, area, g] of [['test_data_gtp_ Powerbank', 'Lenkertasche', 'elec', '240'], ['test_data_gtp_ Zelt', 'Satteltasche', 'sleep', '850']]) {
    await card.locator('[data-rs-add-part]').click();
    const f = page.locator('[data-rs-teil-dialog]');
    await f.locator('[data-rs-teil-name]').fill(name);
    await f.locator('[data-rs-teil-bag]').fill(bag);
    await f.locator('[data-rs-teil-area]').selectOption(area);
    await f.locator('input[inputmode="numeric"]').fill(g);
    await f.locator('[data-rs-teil-save]').click();
    await expect(page.locator('[data-rs-teil-dialog]')).toHaveCount(0);
  }
  await expect(card.locator('[data-rs-part]')).toHaveCount(2);
  await expect(card.locator('[data-rs-group="Lenkertasche"]')).toBeVisible();
  await expect(card.locator('[data-rs-have]')).toContainText('1');
  // the setup is a «Vorbild» of Mein Setup: the same record
  const links = await setting(page, 'rigLinks');
  expect(links.find((l) => l.title === 'test_data_gtp_ Rennen 2026').teile).toHaveLength(2);

  // by area
  await card.getByText(T('By area'), { exact: true }).click();
  await expect(card.locator('[data-rs-group="sleep"]')).toBeVisible();

  // a template from what you have (one part), the next step is a link
  await card.locator('[data-rs-template]').click();
  await expect(card.locator('[data-rs-made]')).toBeVisible();
  const tpl = (await setting(page, 'templates')).find((x) => x.fromSetup === links[0].id || x.name === 'test_data_gtp_ Rennen 2026');
  expect(tpl.extras.map((x) => x.itemId)).toEqual(['EL02']);
  expect(tpl.blocks).toEqual([]);

  // the part you are missing goes to the wishlist
  await card.locator('[data-rs-wish]').click();
  await expect.poll(async () => (await table(page, 'items')).length).toBe(before + 1);
  const wished = (await table(page, 'items')).find((i) => i.name === 'test_data_gtp_ Zelt');
  expect(wished).toMatchObject({ ownership: 'wishlist', weightG: 850, category: 'sleep' });

  // the menu of a part: delete with Undo
  await card.locator('[data-rs-part]').first().locator('[data-item-menu] button').first().click();
  await page.getByRole('menuitem', { name: T('Delete|item') }).click();
  await expect(card.locator('[data-rs-part]')).toHaveCount(1);
  await page.getByRole('button', { name: T('Undo') }).first().click();
  await expect(card.locator('[data-rs-part]')).toHaveCount(2);

  expect(await noScroll(page)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('Bestes Material: Karte, Will ich, Hab ich, Bereich verschieben, Beispiel weg', async ({ page, context }) => {
  const errors = await start(page, context);
  await page.goto('./#/bestes-material');
  await expect(page.locator('[data-bestes-example]')).toBeVisible();

  await page.locator('[data-bestes-add]').click();
  const dlg = page.locator('[data-bestes-dialog]');
  await dlg.locator('[data-bestes-area]').selectOption('cook');
  await dlg.locator('[data-bestes-url]').fill('shop.example/test_data_gtp_-kocher');
  await dlg.locator('[data-bestes-name]').fill('test_data_gtp_ Kocher');
  await dlg.locator('input[inputmode="numeric"]').fill('120');
  await dlg.locator('[data-bestes-save]').click();
  const card = page.locator('[data-bestes-card]:not([data-bestes-example])');
  await expect(card).toBeVisible();
  await expect(card.locator('[data-bestes-open]')).toHaveAttribute('href', 'https://shop.example/test_data_gtp_-kocher');
  await expect(page.locator('[data-bestes-example]')).toHaveCount(0); // the example leaves once there is a card of your own

  // «Will ich»: the piece is on the wishlist, the card says so, Undo takes it back
  const before = (await table(page, 'items')).length;
  await card.locator('[data-bestes-want]').click();
  await expect(card).toHaveAttribute('data-bestes-state', 'wish');
  await expect.poll(async () => (await table(page, 'items')).length).toBe(before + 1);
  expect((await table(page, 'items')).find((i) => i.name === 'test_data_gtp_ Kocher')).toMatchObject({ ownership: 'wishlist', weightG: 120, category: 'cook' });
  await page.getByRole('button', { name: T('Undo') }).first().click();
  await expect(card).toHaveAttribute('data-bestes-state', 'none');
  await expect.poll(async () => (await table(page, 'items')).length).toBe(before);

  // «Hab ich» puts it into Material as owned
  await card.locator('[data-bestes-have]').click();
  await expect(card).toHaveAttribute('data-bestes-state', 'owned');
  expect((await table(page, 'items')).find((i) => i.name === 'test_data_gtp_ Kocher').ownership).toBe('owned');
  await expect(card.locator('[data-bestes-inmaterial]')).toBeVisible();

  expect(await noScroll(page)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('Rennsetups und Bestes Material sind Chips unter Vorlagen', async ({ page, context }) => {
  const errors = await start(page, context);
  await page.goto('./#/pack/templates?von=mitnehmen');
  const tab = page.locator('nav, [role="tablist"], .chips').filter({ hasText: T('Race setups') }).first();
  await expect(tab.getByRole('link', { name: T('Race setups') }).first()).toBeVisible();
  await tab.getByRole('link', { name: T('Best gear') }).first().click();
  await expect(page.locator('[data-page="bestes"]')).toBeVisible();
  expect(errors).toEqual([]);
});
