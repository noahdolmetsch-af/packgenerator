// Bereich: Rennen
// «Erfahrungen zurück in den Rennatlas» (Noah 02.12.2026 «1b dann c»): a race of the list that you rode in an earlier year says
// «gefahren 2026» and shows «Deine Erfahrung» in its window (year, days, note, learnings, link to «Danach»). Fictional data only.
import { test, expect } from './clock.js';
import { openHome, homeFixture } from './home0460-fixture.js';

const FILE = {
  format: 'rennatlas',
  asOf: '2026-10-09',
  races: [
    { name: 'test_data_gtp_ Rigi 2027', date: '2027-03-20', days: '1', km: 90, land: 'Schweiz', surface: 'Strasse', status: 'Anmeldung offen', fav: true },
    { name: 'Nie gefahren Beispiel', date: '2027-04-10', days: '1', km: 120, land: 'Schweiz', surface: 'Strasse', status: 'Anmeldung offen' },
  ],
};
const BUF = { name: 'meine-rennen.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(FILE)) };

const noSideways = async (page) => {
  const d = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(d).toBeLessThanOrEqual(1);
};

test('Race atlas experience: a race you rode shows the year, your note and your learnings', async ({ page, context }, info) => {
  const data = homeFixture();
  const T0 = data.tables;
  const rigi = T0.trips.find((x) => x.id === 'test_data_gtp_Rigi');
  T0.settings.push({ key: 'races', value: { races: { [rigi.id]: { createdAt: '2026-01-01T00:00:00.000Z', yearNote: 'test_data_gtp_ Cold start, thin gloves', route: { km: 88.6 } } } } });
  T0.learnings = [
    { id: 'test_data_gtp_l1', rule: 'test_data_gtp_ Thicker gloves', action: 'Pack the winter pair', topic: 'race', tripId: rigi.id, itemIds: [], appliesTo: ['all'], confirmed: 0, createdAt: '2026-04-10T10:00:00.000Z' },
    { id: 'test_data_gtp_l2', rule: 'test_data_gtp_ Not about the Rigi', action: '', topic: 'race', tripId: 'other', itemIds: [], appliesTo: ['all'], confirmed: 0, createdAt: '2026-04-11T10:00:00.000Z' },
  ];
  const T = await openHome(page, context, info, { data });
  await page.goto('./#/race');
  await page.locator('[data-race-to-list]').first().click();
  await page.locator('[data-race-atlas-input]').first().setInputFiles(BUF);
  await expect(page.locator('[data-atlas-row]')).toHaveCount(2);

  // the race you rode says so in the list, the other does not
  const rigiRow = page.locator('[data-atlas-row]', { hasText: 'Rigi' });
  await expect(rigiRow.locator('[data-atlas-rode]')).toContainText('2026');
  await expect(page.locator('[data-atlas-row]', { hasText: 'Nie gefahren' }).locator('[data-atlas-rode]')).toHaveCount(0);

  // its window: your experience with the note and the learning of THIS race only
  await rigiRow.locator('.al-hit').click();
  const exp = page.locator('[data-atlas-exp]');
  await expect(exp).toBeVisible();
  await expect(exp).toContainText(T('Your experience'));
  await expect(exp.locator('[data-atlas-exp-item]')).toHaveCount(1);
  await expect(exp).toContainText('2026');
  await expect(exp).toContainText('89 km');
  await expect(exp).toContainText('Cold start, thin gloves');
  await expect(exp).toContainText('Thicker gloves');
  await expect(exp).not.toContainText('Not about the Rigi');
  await noSideways(page);
  await exp.locator('[data-atlas-exp-link]').click();
  await expect(page).toHaveURL(/#\/race\/.+\/after/);
});

test('Race atlas experience: a race you never rode has no section', async ({ page, context }, info) => {
  await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-to-list]').first().click();
  await page.locator('[data-race-atlas-input]').first().setInputFiles(BUF);
  await expect(page.locator('[data-atlas-row]')).toHaveCount(2);
  await page.locator('[data-atlas-row] .al-hit').first().click();
  await expect(page.locator('[data-atlas-detail]')).toBeVisible();
  await expect(page.locator('[data-atlas-exp]')).toHaveCount(0);
});
