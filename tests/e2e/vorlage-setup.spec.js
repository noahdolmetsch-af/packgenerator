// Bereich: Touren
// «Taschen-Setup und Vorlage sind eine Sache» (Packvorlagen auffindbar, Schritt 7; Noah «ja» 20.12.2026): unter «Velo und
// Taschen» wählt die Vorlage ein Taschen-Setup des Velos, Mein Setup zeigt bei jedem Setup seine Vorlagen, eine Änderung
// des Setups erreicht die Vorlage. Erfundene Daten (test_data_gtp_).
import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { openData, settle } from './settle.js';

const FIX = fileURLToPath(new URL('./templates-fixture.json', import.meta.url));
const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');

const SETUP = { id: 'test_data_gtp_light', name: 'test_data_gtp_ Leicht', bags: { seat: 'bag-TA01' }, items: [], createdAt: '2026-10-01T10:00:00Z' };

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
  const bike = await idb(page, 'bikes', 'bike-test');
  await put(page, 'bikes', { ...bike, setups: [SETUP] });
  return errors;
}
// read one row of the browser's database, or put one back
const idb = (page, store, key) =>
  page.evaluate(({ store, key }) => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const g = r.result.transaction(store).objectStore(store).get(key);
      g.onsuccess = () => { r.result.close(); ok(g.result); };
    };
  }), { store, key });
const put = (page, store, row) =>
  page.evaluate(({ store, row }) => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const tx = r.result.transaction(store, 'readwrite');
      tx.objectStore(store).put(row);
      tx.oncomplete = () => { r.result.close(); ok(); };
    };
  }), { store, row });
const tplOf = async (page, id) => (await idb(page, 'settings', 'templates')).value.find((x) => x.id === id);

test('Vorlage waehlt ein Taschen-Setup, Mein Setup zeigt die Vorlagen je Setup', async ({ page, context }) => {
  const errors = await start(page, context);
  await page.goto('./#/pack/templates/tpl-jura');
  const row = page.locator('[data-tpl-bike]');
  await expect(row).toContainText(T('Standard|setup'));
  await row.click();
  const group = page.locator('[data-tpl-setups]');
  await expect(group.getByRole('radio', { name: new RegExp(T('Standard|setup')) })).toHaveAttribute('aria-checked', 'true');
  await group.getByRole('radio', { name: /Leicht/ }).click();
  await expect.poll(async () => (await tplOf(page, 'tpl-jura')).setupId).toBe(SETUP.id);
  await expect(row).toContainText('Leicht');
  await expect(page.locator('[data-tpl-to-rig]')).toHaveAttribute('href', /tab=rig/);

  // Mein Setup: each setup names its templates; a tap opens the template
  await page.goto('./#/bikes?tab=rig&bike=bike-test');
  await expect(page.locator(`[data-setup-tpls="${SETUP.id}"]`)).toContainText('Jura-Wochenende');
  await expect(page.locator('[data-setup-tpls="std"]')).toContainText('Feierabendrunde');
  await expect(page.locator('[data-setup-tpls="std"]')).not.toContainText('Jura-Wochenende');

  // a change of the setup reaches the template: one more bag, the line counts it
  const b = await idb(page, 'bikes', 'bike-test');
  await put(page, 'bikes', { ...b, setups: [{ ...b.setups[0], bags: { seat: 'bag-TA01', top: 'bag-TA03' } }] });
  await page.locator(`[data-setup-tpls="${SETUP.id}"] a`).first().click();
  await expect(page).toHaveURL(/#\/pack\/templates\/tpl-jura/);
  await expect(page.locator('[data-tpl-bike]')).toContainText(/Leicht · 2/);
  expect(errors).toEqual([]);
});
