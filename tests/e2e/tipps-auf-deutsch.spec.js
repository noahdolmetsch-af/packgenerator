// Bereich: Packen
// Klicktest Tour-Reise 4.2 (Noah «a) Einmal pro Gruppe + Auf Deutsch» 22.12.2026): the same English tip of an imported list stands once under the bag
// with its source and the pieces it is for, and «Auf Deutsch» translates it on the device (stubbed here) and keeps it. Fictional fixture.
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
const RULE = 'Too much food, powder and gels; buy in shops every hour and eat right away.';
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });


function fixture(path) {
  const data = structuredClone(base);
  for (const [id, name] of [['RV90', 'test_data_gtp_ Gel'], ['RV91', 'test_data_gtp_ Snack'], ['RV92', 'test_data_gtp_ Pulver']])
    data.tables.items.push({ id, name, category: 'lux', weightG: 20, qty: 1, weightStatus: 'measured', defaultBag: 'top', ownership: 'owned', role: null, sets: [], kits: [], domains: ['bikepacking'] });
  (data.tables.learnings ??= []).push({ id: 99001, topic: 'Food', rule: RULE, action: '', itemIds: ['RV90', 'RV91', 'RV92'], source: 'Hope 1000 (2025); Hope 1000 (2026)', appliesTo: ['all'], priority: 'high', confirmed: 0, createdAt: '2026-01-01T00:00:00.000Z' });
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


const addEntries = (page, title) =>
  page.evaluate((t) => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const tx = r.result.transaction('trips', 'readwrite');
      const st = tx.objectStore('trips');
      st.getAll().onsuccess = (e) => {
        const trip = e.target.result.find((x) => x.title === t);
        trip.entries = trip.entries.concat(['RV90', 'RV91', 'RV92'].map((itemId) => ({ itemId, slot: 'body', qty: 1, packed: false })));
        st.put(trip);
      };
      tx.oncomplete = () => { r.result.close(); ok(); };
    };
  }), title);

test('the same English tip stands once under the bag with its source, and the German button translates and keeps it', async ({ page, context }, info) => {
  const T = tr('de');
  await context.addInitScript(() => {
    globalThis.Translator = { availability: async () => 'available', create: async () => ({ translate: async (x) => `Auf Deutsch: ${x}`, destroy() {} }) };
  });
  await start(page, context, info, 'de');
  const title = 'test_data_gtp_ Tipps';
  await newTrip(page, T, title);
  await addEntries(page, title);
  await page.reload();
  await page.getByRole('button', { name: /Weiter mit Packen/ }).or(page.getByRole('link', { name: /Weiter mit Packen/ })).first().click();
  await page.locator('button.bagh', { hasText: 'Anziehen und tragen' }).first().click(); // the pieces sit in the body bag
  const grp = page.locator('[data-tip-group]');
  await expect(grp).toHaveCount(1);
  await expect(grp).toContainText('Too much food');
  await expect(grp).toContainText('Aus Hope 1000 · 2025, 2026');
  await expect(grp).toContainText('Gel');
  await expect(grp).toContainText('Pulver');
  // the rows themselves no longer repeat the sentence
  await expect(page.locator('.pbag.cur .nm small', { hasText: 'Too much food' })).toHaveCount(0);
  await grp.locator('[data-tip-translate]').click();
  await expect(grp).toContainText('Auf Deutsch: Too much food');
  await expect(grp.locator('[data-tip-translate]')).toHaveCount(0);
});
