// Bereich: Velos und Pflege
// «Verschleiss ruhiger» (Noah «1-5a» 01.01.2027), German UI, fictional fixture:
// - the parts stand first, each with the one ⋯ menu instead of three links;
// - the counter names the last service from the parts;
// - «start point missing» is one line and one window for all parts;
// - chain rotation, noises, brands and reminders sit in the closed line «Mehr zum Verschleiss»;
// - the cost card shows only when a part runs out, and its buttons are styled.
import { test, expect } from './clock.js';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { openData, settle } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
const base = JSON.parse(readFileSync(fileURLToPath(new URL('./fixture.json', import.meta.url)), 'utf8'));
const BIKE = base.tables.bikes[0];
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });
const day = (n) => ((d) => (d.setUTCDate(d.getUTCDate() + n), d.toISOString().slice(0, 10)))(new Date(`${today()}T12:00:00Z`));
const rep = (date, km) => ({ date, km, value: null, action: 'replace', result: 'done', by: 'self', note: '' });

// chain changed at 1800 km and oiled at 2500 km (a «service» of the part); the other wear parts have no start point
Object.assign(BIKE, {
  km: 2600,
  life: {},
  parts: [
    { key: 'chain', model: 'Test chain', history: [rep(day(-60), 1800), { date: day(-5), km: 2500, value: null, action: 'service', result: 'done', by: 'self', note: '' }] },
    { key: 'cassette', model: '', history: [] },
    { key: 'rotorF', model: '', history: [] },
    { key: 'tyres', model: '', history: [] },
  ],
});
delete BIKE.service; // no whole-bike service: the counter has to read the parts

test.beforeEach(async ({ page, context }, info) => {
  page.on('dialog', (d) => { throw new Error(`browser dialog: ${d.message()}`); });
  const file = info.outputPath('wear.json');
  writeFileSync(file, JSON.stringify(base));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  const data = await openData(page);
  await data.getByLabel(T('Import backup')).setInputFiles(file);
  await data.getByRole('button', { name: T('Replace all data') }).press('Enter');
  await settle(page);
});

const top = (loc) => loc.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);

test('parts first, one menu per part, counter from the parts, one line for missing start points', async ({ page }) => {
  await page.goto(`./#/bikes?tab=care&view=wear&bike=${BIKE.id}`);
  const parts = page.locator('[data-wear-parts]');
  await expect(parts).toBeVisible();
  // the parts stand above the counter and above every helper card
  expect(await top(parts)).toBeLessThan(await top(page.locator('[data-wear-counter]')));
  // no three links per part any more
  await expect(page.locator('[data-wear-edit], [data-wear-flag], [data-wear-hide]')).toHaveCount(0);
  await expect(page.locator('[data-wear="chain"] [data-item-menu]')).toHaveCount(1);
  // the counter names the last service from the part history, not «no service yet»
  await expect(page.locator('[data-wear-since-part]')).toContainText(T('Chain'));
  // several parts without start point: one sentence and one button, no link per row
  await expect(page.locator('[data-wear-missing]')).toBeVisible();
  await expect(page.locator('[data-wear-start]')).toHaveCount(0);
  await page.locator('[data-wear-start-run]').click();
  await expect(page.locator('[data-start-run-step]')).toBeVisible();
  await expect(page.locator('[data-start-skip]')).toBeVisible();
});

test('the fold «More for wear» is closed and holds chain rotation, noises, brands and reminders', async ({ page }) => {
  await page.goto(`./#/bikes?tab=care&view=wear&bike=${BIKE.id}`);
  const fold = page.locator('[data-morefold="wear-more"]');
  await expect(fold).toBeVisible();
  await expect(fold).not.toHaveAttribute('open', '');
  await expect(page.locator('[data-noises]')).toBeHidden();
  await fold.locator('summary').click();
  await expect(page.locator('[data-noises]')).toBeVisible();
  await expect(page.locator('[data-brands]')).toBeVisible();
});

test('the chain row points at chain rotation and «what lasts longest» and opens the closed line', async ({ page }) => {
  await page.goto(`./#/bikes?tab=care&view=wear&bike=${BIKE.id}`);
  const fold = page.locator('[data-morefold="wear-more"]');
  await expect(fold).not.toHaveAttribute('open', '');
  await page.locator('[data-wear="chain"] [data-wear-more-rotation]').click();
  await expect(fold).toHaveAttribute('open', '');
  await expect(page.locator('[data-brands]')).toBeVisible();
});

test('the cost card stays away while nothing runs out and shows styled buttons when a part is due', async ({ page }) => {
  await page.goto(`./#/bikes?tab=care&view=wear&bike=${BIKE.id}`);
  await expect(page.locator('[data-wear-parts]')).toBeVisible();
  await expect(page.locator('[data-wear-costs]')).toHaveCount(0);
  // a chain at 1800 km with a limit of 700 km is used up
  await page.evaluate((id) => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const tx = r.result.transaction('bikes', 'readwrite');
      const s = tx.objectStore('bikes');
      s.get(id).onsuccess = (e) => { const b = e.target.result; b.life = { chain: 700 }; s.put(b); };
      tx.oncomplete = () => { r.result.close(); ok(); };
    };
  }), BIKE.id);
  await page.reload();
  const costs = page.locator('[data-wear-costs]');
  await expect(costs).toBeVisible();
  const chip = costs.locator('[data-wear-costs-months]').first();
  const box = await chip.boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(30);
  expect(await chip.evaluate((el) => getComputedStyle(el).borderTopWidth)).not.toBe('0px');
});
