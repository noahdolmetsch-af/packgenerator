// Bereich: Rennen
// «Rennatlas aus der Strecke rechnen» (Noah «a) Aus der Strecke rechnen» 31.12.2026, La Gloria): a race of the app with its own route shows the
// km and the climb of THAT route in the race atlas (list and window), not the numbers of the file. A race without a route keeps the file. Fictional data only.
import { test, expect } from './clock.js';
import { openHome, homeFixture } from './home0460-fixture.js';

const FILE = {
  format: 'rennatlas',
  asOf: '2026-10-09',
  races: [
    { name: 'test_data_gtp_ Rigi 2027', date: '2027-03-20', days: '1', km: 300, hm: 7000, hmNote: 'ca., Vorjahr (2026, 300 km)', land: 'Schweiz', surface: 'Strasse', status: 'Anmeldung offen', fav: true },
    { name: 'Nie gefahren Beispiel', date: '2027-04-10', days: '1', km: 120, hm: 2500, land: 'Schweiz', surface: 'Strasse', status: 'Anmeldung offen' },
  ],
};
const BUF = { name: 'meine-rennen.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(FILE)) };

test('Race atlas route: the race with a route shows the route numbers, the other keeps the file', async ({ page, context }, info) => {
  const data = homeFixture();
  const rigi = data.tables.trips.find((x) => x.id === 'test_data_gtp_Rigi');
  rigi.startDate = '2027-03-20'; // the same day as the row of the list: that is what makes the row a race of the app
  rigi.title = 'test_data_gtp_ Rigi 2027';
  data.tables.settings.push({ key: 'races', value: { races: { [rigi.id]: { createdAt: '2026-01-01T00:00:00.000Z', route: { km: 264.6, gainM: 7421.3 } } } } });
  const T = await openHome(page, context, info, { data });
  await page.goto('./#/race');
  await page.locator('[data-race-to-list]').first().click();
  await page.locator('[data-race-atlas-input]').first().setInputFiles(BUF);
  await expect(page.locator('[data-atlas-row]')).toHaveCount(2);

  const rigiRow = page.locator('[data-atlas-row]', { hasText: 'Rigi' });
  await expect(rigiRow).toContainText('265 km');
  await expect(rigiRow).not.toContainText('300 km');
  const other = page.locator('[data-atlas-row]', { hasText: 'Nie gefahren' });
  await expect(other).toContainText('120 km');

  await rigiRow.locator('.al-hit').click();
  const win = page.locator('[data-atlas-detail]');
  await expect(win).toContainText('265 km');
  await expect(win).toContainText(/7.?421/);
  await expect(win).toContainText(T('from your route'));
  await expect(win).not.toContainText(/7.?000/);
});
