// Bereich: Rennen
// «Aus der Rennplanung» auf der Packliste (Noah 10.12.2026 «3 … packliste»): die Listen des Reiters «Planung» (Flaschen, Halterungen,
// Hygiene) stehen als Zeile auf der Packliste des Rennens, mit Haken aus demselben Eintrag. Erfundene Daten.
import { test, expect } from './clock.js';
import { openHome, homeFixture, trip, day, base } from './home0460-fixture.js';

const PLAN = 'test_data_gtp_Rennzeile';

test('Packliste: die Zeile «Aus der Rennplanung» nennt die Listen und hakt im selben Eintrag ab', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const d = homeFixture();
  const gear = base.tables.items.filter((i) => !/^TA/.test(i.id)).slice(0, 6).map((i) => ({ itemId: i.id, slot: 'cage1', qty: 1, packed: false }));
  d.tables.trips = [trip('Rennzeile', day(10), { days: 1, hours: 8, rideStart: ['07:00'], title: 'test_data_gtp_ Rennzeile', entries: gear }), ...d.tables.trips.filter((x) => !/Herbstrunde|TEST-Runde/.test(x.title))];
  d.tables.settings.push({
    key: 'races',
    value: { races: { [PLAN]: { planung: { lists: { bottles: [{ id: 'b1', text: 'test_data_gtp_ Flasche', l: 0.75, done: false }, { id: 'b2', text: 'test_data_gtp_ Reserve', l: null, done: true }], mounts: [], hygiene: [] } } } } },
  });
  await context.addInitScript((id) => localStorage.setItem('pack.currentTrip', id), PLAN);
  const T = await openHome(page, context, info, { data: d, hour: 9 });
  await page.goto('./#/pack');
  await expect(page.locator('section.rc')).toBeVisible();
  const line = page.locator('[data-planung-line]');
  await expect(line).toBeVisible();
  await expect(line).toContainText(T('{a} of {b} ready', { a: 1, b: 2 }));
  // open it: the two bottles with their ticks, one of them ticked; tick the other
  await line.locator('[data-planung-line-toggle]').click();
  await expect(line.locator('input[type="checkbox"]')).toHaveCount(2);
  await expect(line.locator('[data-planung-line-tick="b2"]')).toBeChecked();
  await line.locator('[data-planung-line-tick="b1"]').check();
  await expect(line.locator('[data-planung-line-tick="b1"]')).toBeChecked();
  await expect(line).toContainText(T('{a} of {b} ready', { a: 2, b: 2 })); // saved: the count follows from the race record
  // the tick is in the race record (the same one the tab «Planung» reads), it stays after reloading
  await page.reload();
  await page.locator('[data-planung-line-toggle]').click();
  await expect(page.locator('[data-planung-line-tick="b1"]')).toBeChecked();
  // nothing pushes the page sideways
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(over).toBeLessThanOrEqual(1);
  expect(errors).toEqual([]);
});
