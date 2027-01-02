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

// Paket 2 (Noah «1a 2a 3a 4a» 01.01.2027): Liste einfügen, Vergleichen, Setup für mein Rennen, Summe des Fehlenden
const put = (page, table, rows) =>
  page.evaluate(([n, r]) => new Promise((ok) => {
    const q = indexedDB.open('pack-generator');
    q.onsuccess = () => {
      const tx = q.result.transaction(n, 'readwrite');
      for (const x of r) tx.objectStore(n).put(x);
      tx.oncomplete = () => { q.result.close(); ok(); };
    };
  }), [table, rows]);
const teil = (id, name, bag, area, g) => ({ id, name, bag, area, g, note: '' });

test('Rennsetups Paket 2: Liste einfuegen, vergleichen, fuer mein Rennen, Summe', async ({ page, context }) => {
  const errors = await start(page, context);
  const setup = (id, title, teile) => ({ id, url: `https://www.youtube.com/watch?v=${id}`, title, kind: 'rig', year: 2026, notes: [], packKg: null, raceDate: null, raceEnd: null, raceId: null, star: false, addedAt: '2026-10-01T10:00:00.000Z', teile });
  await put(page, 'settings', [
    { key: 'rigLinks', value: [setup('rig-a', 'test_data_gtp_ Setup A', [teil('a1', 'test_data_gtp_ Zelt', 'Satteltasche', 'sleep', 850), teil('a2', 'test_data_gtp_ Kocher', 'Rahmentasche', 'cook', 120)]), setup('rig-b', 'test_data_gtp_ Setup B', [teil('b1', 'test_data_gtp_ Zelt', 'Lenkerrolle', 'sleep', 700), teil('b2', 'test_data_gtp_ Biwaksack', 'Satteltasche', 'sleep', 380)])] },
    { key: 'races', value: { races: { 'gtp-tessin': {} } } },
    { key: 'bestesMaterial', value: [{ id: 'c1', area: 'sleep', name: 'test_data_gtp_ Tent', url: 'https://shop.example/t', g: 850, priceChf: 300, note: '', itemId: 'W1', addedAt: '2026-10-01T10:00:00.000Z' }, { id: 'c2', area: 'cook', name: 'test_data_gtp_ Stove', url: '', g: 120, priceChf: null, note: '', itemId: 'W2', addedAt: '2026-10-01T10:01:00.000Z' }] },
    { key: 'rennsetupBeispiel', value: 'weg' },
  ]);
  await put(page, 'items', [
    { id: 'W1', name: 'test_data_gtp_ Tent', category: 'sleep', weightG: 850, qty: 1, ownership: 'wishlist', sets: [], kits: [], domains: ['bikepacking'] },
    { id: 'W2', name: 'test_data_gtp_ Stove', category: 'cook', weightG: 120, qty: 1, ownership: 'wishlist', sets: [], kits: [], domains: ['bikepacking'] },
  ]);
  await page.goto('./#/rennsetups?open=rig-a');
  await page.reload();
  await settle(page);
  const card = page.locator('[data-rs-card="rig-a"]');
  await expect(card.locator('[data-rs-part]')).toHaveCount(2);

  // 1: paste a list: the window says what it understood, one step takes all, one Undo takes all back
  await card.locator('[data-rs-liste]').click();
  const liste = page.locator('[data-rs-liste-dialog]');
  await liste.locator('[data-rs-liste-text]').fill('Lenkertasche:\ntest_data_gtp_ Powerbank 240 g\ntest_data_gtp_ Regenjacke; Rahmentasche; 1,2 kg');
  await expect(liste.locator('[data-rs-liste-preview]')).toContainText('2');
  await liste.locator('[data-rs-liste-save]').click();
  await expect(page.locator('[data-rs-liste-dialog]')).toHaveCount(0);
  await expect(card.locator('[data-rs-part]')).toHaveCount(4);
  const links = await setting(page, 'rigLinks');
  expect(links[0].teile.find((x) => x.name === 'test_data_gtp_ Powerbank')).toMatchObject({ bag: 'Lenkertasche', g: 240, area: 'elec' });
  expect(links[0].teile.find((x) => x.name === 'test_data_gtp_ Regenjacke')).toMatchObject({ bag: 'Rahmentasche', g: 1200 });
  await page.getByRole('button', { name: T('Undo') }).first().click();
  await expect(card.locator('[data-rs-part]')).toHaveCount(2);

  // 3: tie the setup to the race; the race page has one quiet line
  await card.locator('[data-rs-race]').selectOption('gtp-tessin');
  await expect.poll(async () => (await setting(page, 'rigLinks'))[0].tripId).toBe('gtp-tessin');
  // 2: compare the two setups
  await page.locator('[data-rs-compare]').click();
  const v = page.locator('[data-rs-vergleich-dialog]');
  await expect(v.locator('[data-rs-vergleich]')).toBeVisible();
  await expect(v.locator('[data-rs-vergleich-area="sleep"]')).toContainText('850 g');
  await expect(v.locator('[data-rs-vergleich-only-a]')).toContainText('Kocher');
  await expect(v.locator('[data-rs-vergleich-only-b]')).toContainText('Biwaksack');
  expect(await noScroll(page)).toBeLessThanOrEqual(0);
  await v.getByRole('button', { name: T('Done') }).click();

  await page.goto('./#/racecheck/gtp-tessin');
  await expect(page.locator('[data-race-setup="rig-a"]')).toContainText('Setup A');
  await expect(page.locator('[data-race-setup="rig-a"]')).toContainText('2');
  expect(await noScroll(page)).toBeLessThanOrEqual(0);

  // 4: the sum of what is on the wishlist: 300 francs for the tent, the stove has no price
  await page.goto('./#/bestes-material');
  await expect(page.locator('[data-bestes-sum]')).toContainText('CHF');
  await expect(page.locator('[data-bestes-sum]')).toContainText('300');
  await expect(page.locator('[data-bestes-sum]')).toContainText(T('{n} without a price').replace('{n}', '1'));
  expect(await noScroll(page)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});
