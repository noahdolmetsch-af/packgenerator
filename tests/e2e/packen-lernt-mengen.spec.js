// Bereich: Packen
// «Packen lernt Mengen» (Noah 05.12.2026 «5a»): the debrief may say how many of a food item were used (optional); from three
// answers «Packen lernt» suggests the amount, the user confirms, Undo brings the old one back. Fictional data, German.
import { test, expect } from './clock.js';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { importAndSettle } from './settle.js';
import { openHome, homeFixture } from './home0460-fixture.js';

const T = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const tap = (loc, info) => (info.project.name === 'phone' ? loc.tap() : loc.click());
const base = JSON.parse(readFileSync(fileURLToPath(new URL('./fixture.json', import.meta.url)), 'utf8'));
const day = (n) => ((d) => (d.setUTCDate(d.getUTCDate() + n), d.toISOString().slice(0, 10)))(new Date(`${new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' })}T12:00:00Z`));
const ID = 'test_data_gtp_mg1';
const BAR = 'test_data_gtp_bars';

test('Debrief amounts: the question shows for food packed twice or more and the answer is saved', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  const data = structuredClone(base);
  const bike = data.tables.bikes[0];
  const gear = data.tables.items.slice(3, 6);
  data.tables.items = [...data.tables.items, { ...data.tables.items[3], id: BAR, name: 'test_data_gtp_ Bars', nameDe: 'test_data_gtp_ Riegel', category: 'food', weightG: 50, ownership: 'owned' }];
  const entries = [...gear.map((i) => ({ itemId: i.id, slot: 'seat', qty: 1, packed: true })), { itemId: BAR, slot: 'seat', qty: 6, packed: true }];
  data.tables.trips = [{ id: ID, domain: 'bikepacking', title: 'test_data_gtp_ Jura Runde', startDate: day(-2), days: 2, bikeId: bike.id, bike: bike.name, setup: bike.setup, entries, ready: [], status: 'planned' }];
  data.tables.debriefs = [];
  const file = info.outputPath('mengen-fixture.json');
  writeFileSync(file, JSON.stringify(data));
  await page.goto('./');
  await importAndSettle(page, file);
  await page.goto(`./#/debrief/${ID}`);

  const fold = page.locator('[data-debrief-menge]');
  await expect(fold).toBeVisible({ timeout: 30_000 });
  await tap(fold.locator('summary'), info);
  const row = fold.locator(`[data-menge-item="${BAR}"]`);
  await expect(row.locator('output')).toHaveText('6'); // nothing answered: the amount packed, greyed
  await tap(row.getByRole('button', { name: T('One less used: {name}', { name: 'test_data_gtp_ Riegel' }) }), info);
  await tap(row.getByRole('button', { name: T('One less used: {name}', { name: 'test_data_gtp_ Riegel' }) }), info);
  await expect(row.locator('output')).toHaveText('4');
  await expect(fold.locator('summary')).toContainText(T('{n} answered', { n: 1 }));
  // saved in the debrief (optional field, an old debrief has none)
  await expect.poll(async () => page.evaluate(async (id) => {
    const open = indexedDB.open('pack-generator');
    return await new Promise((resolve) => {
      open.onsuccess = () => {
        const db = open.result;
        const r = db.transaction('debriefs').objectStore('debriefs').get(id);
        r.onsuccess = () => resolve(r.result?.amounts?.['test_data_gtp_bars'] ?? null);
        r.onerror = () => resolve(null);
      };
      open.onerror = () => resolve(null);
    });
  }, ID)).toBe(4);
  expect(errors).toEqual([]);
});

function packData() {
  const d = homeFixture();
  const T0 = d.tables;
  T0.items = [...T0.items, { ...T0.items[3], id: BAR, name: 'test_data_gtp_ Bars', nameDe: 'test_data_gtp_ Riegel', category: 'food', weightG: 50, ownership: 'owned' }];
  const past = ['test_data_gtp_Napf', 'test_data_gtp_Jura', 'test_data_gtp_Emmental'];
  T0.trips = T0.trips.map((x) => {
    if (x.id === 'test_data_gtp_Herbstrunde') return { ...x, days: 1, entries: [...x.entries, { itemId: BAR, slot: x.entries[0]?.slot ?? 'seat', qty: 2, packed: false }] };
    if (past.includes(x.id)) return { ...x, days: 1, entries: [...(x.entries ?? []), { itemId: BAR, slot: x.entries?.[0]?.slot ?? 'seat', qty: 6, packed: true }] };
    return x;
  });
  T0.debriefs = T0.debriefs.map((b) => (past.includes(b.tripId) ? { ...b, items: {}, missing: [], amounts: { [BAR]: 4 } } : b));
  return d;
}

test('Packing learns amounts: suggestion with Pack and Undo, Keep stops it', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { data: packData(), hour: 9 });
  await page.evaluate(() => localStorage.setItem('pack.currentTrip', 'test_data_gtp_Herbstrunde'));
  await page.goto('./#/pack');
  await page.reload();
  const card = page.locator('[data-packen-lernt]');
  await expect(card).toBeVisible({ timeout: 30_000 });
  const row = card.locator(`[data-lernt-menge="${BAR}"]`);
  await expect(row).toContainText('× 2');
  await expect(row).toContainText(T('Used about {rate} a day on your last {n} trips.', { rate: 4, n: 3 }));
  await tap(row.locator('[data-lernt-pack]'), info);
  await expect(card.locator(`[data-lernt-menge="${BAR}"]`)).toHaveCount(0);
  await expect(card.locator('[data-lernt-undo]')).toBeVisible();
  await tap(card.locator('[data-lernt-undo]'), info);
  await expect(card.locator(`[data-lernt-menge="${BAR}"]`)).toBeVisible();
  // keep: the amount stays and is not suggested again
  await tap(card.locator(`[data-lernt-menge="${BAR}"] [data-lernt-menge-keep]`), info);
  await expect(card.locator(`[data-lernt-menge="${BAR}"]`)).toHaveCount(0);
  expect(errors).toEqual([]);
});
