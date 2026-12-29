// Bereich: Packen
// Widersprüche-Jagd Runde 7 (Noah «a» 29.12.2026): a tour with a route but no place gets the forecast of the route start;
// Packen no longer says «by the month» next to a forecast. Made-up data (tests/e2e/fixture.json); Open-Meteo is mocked.
import { test, expect } from './clock.js';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { openData, settle } from './settle.js';

const base = JSON.parse(readFileSync(fileURLToPath(new URL('./fixture.json', import.meta.url)), 'utf8'));
const TRIP = 'trip-test_data_gtp_routewx';
const zurich = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });
const plusDays = (day, n) => {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

function fixture(path) {
  const data = structuredClone(base);
  const bike = data.tables.bikes[0];
  const day = plusDays(zurich(), 4);
  data.tables.trips.push({
    id: TRIP, domain: 'bikepacking', title: 'test_data_gtp_ Routentour', startDate: day, days: 1, bikeId: bike.id, bike: bike.name, setup: { ...bike.setup },
    entries: [{ itemId: 'EL01', slot: 'top', qty: 1, packed: false }], ready: [], charge: {}, ride: null, hours: null, sets: {}, purpose: {}, status: 'planned', copiedFrom: null, createdAt: '2026-10-01T08:00:00.000Z',
    route: { name: 'test_data_gtp_ Runde', km: 60, gainM: 800, lossM: 800, start: { lat: 47.1, lon: 8.1 }, end: { lat: 47.1, lon: 8.1 }, line: [[47.1, 8.1], [47.2, 8.2]], profile: [] },
  });
  const today = zurich();
  data.tables.settings.push({ key: 'homeWindows', value: { eve: { done: today }, week: { done: today } } });
  writeFileSync(path, JSON.stringify(data));
}

/** Open-Meteo answer: 16 days from today (Zurich), 5–12 °C and dry. */
function meteo() {
  const day0 = new Date(`${zurich()}T00:00:00Z`);
  const time = Array.from({ length: 16 }, (_, n) => new Date(day0.getTime() + n * 864e5).toISOString().slice(0, 10));
  return { daily: { time, temperature_2m_min: time.map(() => 5), temperature_2m_max: time.map(() => 12), precipitation_sum: time.map(() => 0), precipitation_probability_max: time.map(() => 5) } };
}

const readTrip = (page) =>
  page.evaluate((id) => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const g = r.result.transaction('trips').objectStore('trips').get(id);
      g.onsuccess = () => ok(g.result);
    };
  }), TRIP);

test('A tour with a route but no place gets the forecast of the route start', async ({ page, context }, info) => {
  const file = info.outputPath('packen-route-wetter.json');
  fixture(file);
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await page.route(/api\.open-meteo\.com\/v1\/forecast/, (route) => route.fulfill({ json: meteo() }));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  page.on('dialog', (d) => d.accept());
  await page.goto('./');
  const panel = await openData(page);
  await panel.getByLabel('Backup importieren').setInputFiles(file);
  await panel.getByRole('button', { name: 'Alle Daten ersetzen' }).press('Enter');
  await settle(page);
  await page.evaluate((id) => localStorage.setItem('pack.currentTrip', id), TRIP);
  await page.goto('./#/pack');
  await page.reload();
  await expect(page.locator('main')).toBeVisible();
  await expect.poll(async () => (await readTrip(page))?.forecast?.days?.length ?? 0, { timeout: 30_000 }).toBeGreaterThan(0);
  const trip = await readTrip(page);
  expect(trip.place).toMatchObject({ lat: 47.1, lon: 8.1 });
  expect(trip.wxFrom).toBe('forecast');
  expect(trip.wx).toMatchObject({ min: 5, max: 12 });
  await expect(page.locator('main')).not.toContainText('Nach dem Monat');
});
