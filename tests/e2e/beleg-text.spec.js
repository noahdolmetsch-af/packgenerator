// Bereich: Velos und Pflege
// «Quittung als Text» (Noah 01.12.2026 «1a 2a 3a 4a 5b») in the browser, German UI: a visit with a receipt photo is
// read (a test reader gives an invented text, no internet), the window shows the lines with their sum check, a wrong
// digit is marked, «Übernehmen» saves the text, the amount and the jobs for the parts, Undo takes it back; the km come
// from the km book with one tap. Fictional fixture; nothing leaves the preview server; service workers blocked (config).
import { test, expect } from './clock.js';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { openData, settle } from './settle.js';

const T = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const base = JSON.parse(readFileSync(fileURLToPath(new URL('./fixture.json', import.meta.url)), 'utf8'));
const BIKE = base.tables.bikes[0];
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });
const day = (n) => ((d) => (d.setUTCDate(d.getUTCDate() + n), d.toISOString().slice(0, 10)))(new Date(`${today()}T12:00:00Z`));
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

// an invented receipt: a chain, pads, sealant, a check and small material; the lines add up to 214.00
const TEXT = `Velowerkstatt Muster
Rechnung R-1234
Rechnungsnr. R-1234 Belegdatum ${day(-3).split('-').reverse().join('.')}
Auftragsnummer 7001
Ich erlaube mir, Dir wie folgt in Rechnung zu stellen:
Art. Nr. Beschreibung Menge Preis Preis CHF
Kette, Testmarke 12-fach 1 Stk. 45.00 45.00
Artikel: 1 Stk. 29.90 29.90
Bremsbeläge hinten, organisch
Tubelessmilch 2 Stk. 4.50 9.00
-Vorne und hinten nachgefüllt
Funktions- & Sicherheitskontrolle 60 Min 120.00 /Std. 120.00
-Alle Schrauben geprüft
Reinigungs- & Kleinmaterial 1 Stk. 10.10 10.10
Total 214.00
`;

base.tables.visits = [{ id: 'test_data_gtp_v9', bikeId: BIKE.id, date: day(-3), shop: 'test_data_gtp_ Velo Muster', km: null, totalChf: 250, photos: [PNG], parts: [] }];
base.tables.kmBook = [{ id: 'test_data_gtp_k1', bikeId: BIKE.id, date: day(-5), km: 2480, kind: 'start', state: 'counted', source: 'hand', at: `${day(-5)}T08:00:00.000Z` }];
base.schemaVersion = 22;

const table = (page, name) =>
  page.evaluate((n) => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const q = r.result.transaction(n).objectStore(n).getAll();
      q.onsuccess = () => { r.result.close(); ok(q.result); };
    };
  }), name);
const noSideways = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test.beforeEach(async ({ page, context }, info) => {
  page.on('dialog', (d) => { throw new Error(`browser dialog: ${d.message()}`); });
  const file = info.outputPath('beleg-text.json');
  writeFileSync(file, JSON.stringify(base));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  // the test reader: the text of the page as the reader would give it (no 15 MB download in a test)
  await context.addInitScript((text) => { globalThis.__belegText = async () => text; }, TEXT);
  await page.goto('./');
  const data = await openData(page);
  await data.getByLabel(T('Import backup')).setInputFiles(file);
  await data.getByRole('button', { name: T('Replace all data') }).press('Enter');
  await settle(page);
});

test('beleg-text the receipt is read, checked and taken over; Undo takes it back', async ({ page }) => {
  await page.goto(`./#/bikes?tab=shop&bike=${BIKE.id}&visit=test_data_gtp_v9`);
  await page.locator('[data-visit-fold="text"]').evaluate((d) => { d.open = true; }); // the line is closed in the visit window (Werkstatt-Seite 01.01.2027)
  await page.locator('[data-visit-text]').click();
  const w = page.locator('[data-receipt-text]');
  await expect(w).toBeVisible();
  await expect(w.locator('[data-rt-row]')).toHaveCount(5);
  await expect(w.locator('[data-rt-sum]')).toHaveAttribute('data-rt-sum-ok', 'true');
  await expect(w.locator('[data-rt-invoice]')).toHaveValue('R-1234');
  await expect(w.locator('[data-rt-row="1"] [data-rt-text]')).toHaveValue('Bremsbeläge hinten, organisch');
  // a misread digit: the line is marked and the sum no longer fits
  await w.locator('[data-rt-row="0"] [data-rt-chf]').fill('46.00');
  await w.locator('[data-rt-row="0"] [data-rt-chf]').blur();
  await expect(w.locator('[data-rt-row="0"]')).toHaveAttribute('data-rt-fits', 'false');
  await expect(w.locator('[data-rt-sum]')).toHaveAttribute('data-rt-sum-ok', 'false');
  await w.locator('[data-rt-row="0"] [data-rt-chf]').fill('45.00');
  await w.locator('[data-rt-row="0"] [data-rt-chf]').blur();
  await expect(w.locator('[data-rt-sum]')).toHaveAttribute('data-rt-sum-ok', 'true');
  expect(await noSideways(page)).toBe(0);
  // the reading is kept as a draft while the window is open
  await expect.poll(async () => (await table(page, 'visits'))[0].receiptDraft?.rows?.length).toBe(5);
  await w.locator('[data-rt-save]').click();
  await expect(w).toBeHidden();
  await expect.poll(async () => (await table(page, 'visits'))[0].receipt?.rows?.length).toBe(5);
  const v = (await table(page, 'visits'))[0];
  expect(v.totalChf).toBe(214); // the amount of the visit follows the receipt
  expect(v.invoice).toBe('R-1234');
  expect(v.receiptDraft).toBeUndefined();
  expect(v.parts.length).toBe(5); // one job per line for the parts
  await expect(page.locator('[data-visit-receipt-rows] li')).toHaveCount(5);
  await expect(page.locator('[data-visit-receipt-sum]')).toHaveText(T('The lines add up to the total.'));
  // Undo
  await page.locator('[data-visit-receipt-undo]').click();
  await expect.poll(async () => (await table(page, 'visits'))[0].receipt).toBeUndefined();
  expect((await table(page, 'visits'))[0].totalChf).toBe(250);
  expect((await table(page, 'visits'))[0].parts).toEqual([]);
});

test('beleg-text the km of the visit come from the km book with one tap', async ({ page }) => {
  await page.goto(`./#/bikes?tab=shop&bike=${BIKE.id}&visit=test_data_gtp_v9`);
  await page.locator('[data-visit-kmbook]').click();
  await expect.poll(async () => (await table(page, 'visits'))[0].km).toBe(2480);
  await expect(page.locator('[data-visit-kmbook]')).toHaveCount(0);
});

test('beleg-text a receipt that cannot be read says so and lets you type the lines', async ({ page }) => {
  await page.evaluate(() => { globalThis.__belegText = async () => ''; });
  await page.goto(`./#/bikes?tab=shop&bike=${BIKE.id}&visit=test_data_gtp_v9`);
  await page.locator('[data-visit-fold="text"]').evaluate((d) => { d.open = true; }); // the line is closed in the visit window (Werkstatt-Seite 01.01.2027)
  await page.locator('[data-visit-text]').click();
  const w = page.locator('[data-receipt-text]');
  await expect(w.locator('[data-receipt-failed]')).toBeVisible();
  await w.locator('[data-rt-add]').click();
  await w.locator('[data-rt-text]').fill('test_data_gtp_ Kette');
  await w.locator('[data-rt-chf]').fill('45');
  await w.locator('[data-rt-chf]').blur();
  await w.locator('[data-rt-total]').fill('45');
  await w.locator('[data-rt-total]').blur();
  await expect(w.locator('[data-rt-sum]')).toHaveAttribute('data-rt-sum-ok', 'true');
  await w.locator('[data-rt-save]').click();
  await expect.poll(async () => (await table(page, 'visits'))[0].receipt?.rows?.[0]?.text).toBe('test_data_gtp_ Kette');
});
