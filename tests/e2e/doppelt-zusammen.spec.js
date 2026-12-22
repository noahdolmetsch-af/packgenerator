// Bereich: Packen
// Klicktest Tour-Reise 3.3 (Noah «a» 22.12.2026): the same piece twice on a tour's list shows one line «Merge»; a tap leaves it once
// (the packed one stays), the wardrobe keeps both pieces, «Undo» brings the list back. Fictional fixture (test_data_gtp_ items).
import { test, expect } from './clock.js';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { openData, settle } from './settle.js';

const tr = (lang) => (en, vars) => {
  const text = (lang === 'de' ? DE[en] : null) ?? en.replace(/\|[a-z]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const base = JSON.parse(readFileSync(fileURLToPath(new URL('./fixture.json', import.meta.url)), 'utf8'));
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });


function fixture(path) {
  const data = structuredClone(base);
  for (const id of ['RV90', 'RV91'])
    data.tables.items.push({ id, name: 'test_data_gtp_ Weste', category: 'lux', weightG: 20, qty: 1, weightStatus: 'measured', defaultBag: 'top', ownership: 'owned', role: null, sets: [], kits: [], domains: ['bikepacking'] });
  writeFileSync(path, JSON.stringify(data));
}

async function start(page, context, info, lang) {
  const file = info.outputPath('pack-calm-fixture.json');
  fixture(file);
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript((l) => localStorage.setItem('lang', l), lang);
  page.on('dialog', (d) => d.accept());
  await page.goto('./');
  // the start page may still render, and it opens this panel by itself on an empty start: openData waits, then opens it
  const data = await openData(page);
  await data.getByLabel(tr(lang)('Import backup')).setInputFiles(file);
  await data.getByRole('button', { name: tr(lang)('Replace all data') }).press('Enter');
  await settle(page); // the tidy-up after the import done, Today decided
  await expect(data.getByText(/importiert|Imported/)).toBeVisible();
}

async function newTrip(page, T, title, days = 1) {
  await page.getByRole('button', { name: T('New'), exact: true }).filter({ visible: true }).click();
  await page.getByRole('dialog', { name: T('New') }).getByRole('button', { name: T('Plan a trip') }).click();
  const dlg = page.getByRole('dialog', { name: T('Conditions|newtrip') });
  await dlg.getByLabel(T('Name')).fill(title);
  await dlg.getByLabel(T('Start date')).fill(today());
  // v0.40.0: the days field only after "More".
  if (days > 1) await dlg.getByRole('button', { name: T('More'), exact: true }).click();
  if (days > 1) await dlg.getByLabel(T('Days')).fill(String(days));
  await dlg.getByRole('button', { name: T('Create trip') }).click();
  await expect(dlg).toBeHidden();
  await expect(page).toHaveURL(/#\/pack/);
}

/** The stored trip, read straight from IndexedDB. */
const stored = (page, title) =>
  page.evaluate((t) => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const q = r.result.transaction('trips').objectStore('trips').getAll();
      q.onsuccess = () => { r.result.close(); ok(q.result.find((x) => x.title === t) ?? null); };
    };
  }), title);


// put two pieces with the same name on the stored trip (raw IndexedDB; the page is reloaded after it)
const addTwice = (page, title) =>
  page.evaluate((t) => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const tx = r.result.transaction('trips', 'readwrite');
      const st = tx.objectStore('trips');
      st.getAll().onsuccess = (e) => {
        const trip = e.target.result.find((x) => x.title === t);
        trip.entries = trip.entries.filter((x) => x.itemId !== 'RV90' && x.itemId !== 'RV91').concat([{ itemId: 'RV90', slot: 'body', qty: 1, packed: false }, { itemId: 'RV91', slot: 'body', qty: 1, packed: true }]);
        st.put(trip);
      };
      tx.oncomplete = () => { r.result.close(); ok(); };
    };
  }), title);

test('the same piece twice on the list: one line merges it, the packed one stays, Undo brings it back', async ({ page, context }, info) => {
  const T = tr('de');
  await start(page, context, info, 'de');
  const title = 'test_data_gtp_ Doppelt';
  await newTrip(page, T, title);
  await expect(page.locator('[data-merge-doubles]')).toHaveCount(0);
  await addTwice(page, title);
  await page.reload();
  const line = page.locator('[data-merge-doubles]');
  await expect(line).toBeVisible();
  await expect(line).toContainText('test_data_gtp_ Weste');
  await line.click();
  await expect(line).toHaveCount(0);
  const merged = await stored(page, title);
  const left = merged.entries.filter((e) => e.itemId === 'RV90' || e.itemId === 'RV91');
  expect(left.map((e) => e.itemId)).toEqual(['RV91']);
  expect(left[0].packed).toBe(true);
  await page.getByRole('button', { name: T('Undo'), exact: true }).filter({ visible: true }).click();
  await expect(line).toBeVisible();
  expect((await stored(page, title)).entries.filter((e) => e.itemId === 'RV90' || e.itemId === 'RV91')).toHaveLength(2);
});
