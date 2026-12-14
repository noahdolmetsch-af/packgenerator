// Bereich: Erinnerungen und Push
// «Der Abend davor» (Noah «1a 2a 3a» 13.12.2026): the tap on the evening message opens Pack of that trip with «Bereit zur Abfahrt?» open;
// the group with «Bereit für morgen?» (the night's sleep) opens with it. German UI, fictional data (tests/e2e/fixture.json), nothing leaves the preview server.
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
const TRIP = 'trip-test_data_abend_davor';
const OTHER = 'trip-test_data_abend_andere';

const zurich = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });
const plusDays = (day, n) => {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

function fixture(path) {
  const data = structuredClone(base);
  const bike = data.tables.bikes[0];
  const today = zurich();
  const ids = ['EL01', 'EL02', 'LI01', 'LI02', 'RA01', 'RA02', 'TO01', 'TO02', 'TO03', 'HY02'];
  const trip = (id, title, start) => ({
    id, domain: 'bikepacking', title, startDate: start, days: 1, bikeId: bike.id, bike: bike.name, setup: { ...bike.setup },
    entries: ids.map((itemId, i) => ({ itemId, slot: ['top', 'frame', 'seat'][i % 3], qty: 1, packed: i < 6 })),
    ready: [], charge: { EL01: true }, ride: null, hours: null, sets: {}, purpose: {}, status: 'planned', copiedFrom: null, createdAt: '2026-10-01T08:00:00.000Z',
    wx: { min: 15, max: 15, rain: 'none' },
  });
  // the one the message is for starts tomorrow; another one starts in 3 days and is the trip Pack would show without the address
  data.tables.trips.push(trip(TRIP, 'test_data_abend Jura Runde', plusDays(today, 1)), trip(OTHER, 'test_data_abend Andere Runde', plusDays(today, 0)));
  data.tables.settings.push({ key: 'homeWindows', value: { eve: { done: today }, week: { done: today } } });
  writeFileSync(path, JSON.stringify(data));
}

async function start(page, context, info, opts) {
  const file = info.outputPath('abend-davor.json');
  fixture(file, opts);
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  page.on('dialog', (d) => d.accept());
  await page.goto('./');
  const panel = await openData(page);
  await panel.getByLabel(T('Import backup')).setInputFiles(file);
  await panel.getByRole('button', { name: T('Replace all data') }).press('Enter');
  await settle(page);
  await page.evaluate((id) => localStorage.setItem('pack.currentTrip', id), OTHER);
}

test('Abend davor: the address of the message opens that trip with the card open, and goes back to #/pack', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, info);
  await page.goto(`./#/pack?abend=${TRIP}`);
  const card = page.locator('[data-ampel]');
  await expect(card).toBeVisible();
  await expect(card).toHaveJSProperty('open', true);
  await expect(card.locator('[data-ampel-row="pack"]')).toContainText(T('Packed {n} %', { n: '60' }));
  await expect(page.getByText('test_data_abend Jura Runde').first()).toBeVisible();
  // the tour starts tomorrow, so «Bereit für morgen?» (the night's sleep) is on the page
  await expect(page.getByRole('heading', { name: T('Ready for tomorrow?') }).first()).toBeVisible();
  await expect(page).toHaveURL(/#\/pack$/);
  expect(errors).toEqual([]);
});

test('Abend davor: without the address the card stays closed', async ({ page, context }, info) => {
  await start(page, context, info);
  await page.goto(`./#/pack?abend=${TRIP}`);
  await expect(page.locator('[data-ampel]')).toHaveJSProperty('open', true);
  await page.goto('./#/');
  await page.goto('./#/pack');
  await expect(page.locator('[data-ampel]')).toHaveJSProperty('open', false);
});
