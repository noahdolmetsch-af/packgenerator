// Bereich: Rennen
// «Rennatlas Teil 2» (Noah 29.11.2026 «1a 2a»): filters «Art» (by length) and «Unterstuetzung», the goal of a race
// as a dashed line on the map, and a goal chosen in the window of one race. Fictional races, never a real list.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';

const FILE = {
  format: 'rennatlas',
  asOf: '2026-10-09',
  races: [
    { name: 'Talweg Test', date: '2027-06-12', days: '4', km: 640, hm: 9000, city: 'Beispielstadt', land: 'Schweiz', surface: 'Gravel / Mischbelag', support: 'Selbstversorgt', status: 'Anmeldung offen', registered: true, lat: 47.5, lon: 9.4, goalCity: 'Montreux', goalLat: 46.43, goalLon: 6.91, goalSource: 'Beispiel-Veranstalter', goalChecked: '2026-11-29' },
    { name: 'Rundum Beispiel', date: '2027-07-03', days: '2', km: 300, land: 'Schweiz', surface: 'Strasse', support: 'Siehe Ausschreibung', status: 'Anmeldung offen', fav: true, lat: 47.05, lon: 8.3, loop: true },
    { name: 'Ohne Ziel Test', date: '2027-08-21', days: '3', km: 1200, land: 'Italien', surface: 'MTB / Offroad', support: 'Selbstversorgt', status: 'Anmeldung offen', fav: true, lat: 46.2, lon: 9.0 },
    { name: 'Kurzer Test', date: '2027-09-04', days: '1', km: 180, land: 'Italien', surface: 'Strasse', status: 'Anmeldung offen', lat: 45.5, lon: 9.2 },
  ],
};
const BUF = { name: 'meine-rennen.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(FILE)) };

test('Race atlas part 2: kind by length, support, goal line on the map, goal chosen in the window', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-to-list]').click();
  await page.locator('[data-race-atlas-input]').first().setInputFiles(BUF);
  await expect(page.locator('[data-atlas-row]')).toHaveCount(4);

  const phone = await page.locator('[data-atlas-open-filter]').count();
  const filters = async (fn) => {
    if (phone) await page.locator('[data-atlas-open-filter]').click();
    await fn();
    if (phone) await page.locator('[data-sheet-save]').click();
  };

  // kind by length: the chips with their counts, one chip narrows the list, the pill takes it off
  await filters(async () => {
    await expect(page.locator('[data-atlas-art]')).toHaveCount(3);
    await expect(page.locator('[data-atlas-art="middle"]')).toContainText(T('250 to 800 km'));
    await page.locator('[data-atlas-art="long"]').click();
  });
  await expect(page.locator('[data-atlas-row]')).toHaveCount(1);
  await expect(page.locator('[data-atlas-row]')).toContainText('Ohne Ziel Test');
  await expect(page.locator('[data-atlas-pills]')).toContainText(T('800 to 2000 km'));
  await page.locator('[data-atlas-pills] button').first().click();
  await expect(page.locator('[data-atlas-row]')).toHaveCount(4);

  // support: two races say «Selbstversorgt»
  await filters(async () => {
    await page.locator('[data-atlas-support="Selbstversorgt"]').click();
  });
  await expect(page.locator('[data-atlas-row]')).toHaveCount(2);
  await page.locator('[data-atlas-pills] button').first().click();
  await expect(page.locator('[data-atlas-row]')).toHaveCount(4);

  // map: only the race with a goal away from its start has a line and a goal ring
  await page.locator('[data-race-atlas] [data-key="map"]').click();
  await expect(page.locator('[data-atlas-mapsvg="europe"]')).toBeVisible();
  await expect(page.locator('[data-atlas-line]').first()).toBeVisible();
  const lines = await page.locator('[data-atlas-mapsvg="europe"] [data-atlas-line]').count();
  expect(lines).toBe(1);
  await expect(page.locator('[data-atlas-mapsvg="europe"] [data-atlas-goal]')).toHaveCount(1);
  await page.locator('[data-atlas-map]').scrollIntoViewIfNeeded();
  await page.screenshot({ path: info.outputPath('rennatlas2-karte.png'), fullPage: false });

  // a goal chosen in the window of a race without one makes the second line; it stays when the map is shown again
  await page.locator('[data-race-atlas] [data-key="list"]').click();
  await page.locator('[data-atlas-row] .al-hit').filter({ hasText: 'Ohne Ziel Test' }).click();
  const sel = page.locator('[data-atlas-goal-select]');
  await expect(sel).toBeVisible();
  await expect(sel).toHaveValue('');
  await sel.selectOption('Zürich');
  await expect(sel).toHaveValue('Zürich');
  await page.screenshot({ path: info.outputPath('rennatlas2-ziel.png'), fullPage: false });
  await page.locator('dialog.rcs .vd-x').click();
  await page.locator('[data-race-atlas] [data-key="map"]').click();
  await expect(page.locator('[data-atlas-mapsvg="europe"] [data-atlas-line]')).toHaveCount(2);
});
