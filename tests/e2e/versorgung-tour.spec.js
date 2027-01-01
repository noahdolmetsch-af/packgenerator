// Bereich: Unterwegs und Karte
// «Versorgung an der Strecke» (Noah «1d 2d» 29.12.2026): one search along the tour finds water, shops to eat from, petrol stations, places
// to sit down and bike shops; five chips; every row says whether the place is open when you get there. Fictional data only (home0460-fixture);
// Overpass is mocked, nothing leaves the test.
import { test, expect } from './clock.js';
import { openHome, homeFixture, trip, day } from './home0460-fixture.js';

const km = 62;
const loopLine = (n) => Array.from({ length: n }, (_, i) => [47.36 + Math.sin((i / (n - 1)) * Math.PI * 2) * 0.05, 7.15 + (Math.cos((i / (n - 1)) * Math.PI * 2) - 1) * 0.07]);
const profile = Array.from({ length: 63 }, (_, k) => [k, Math.round(450 + (k > 24 && k < 32 ? Math.sin(((k - 24) / 8) * Math.PI) * 400 : 0))]);
const line = loopLine(61);
const ROUTE = { name: 'test_data_gtp_ Versorgungs-Runde', km, gainM: 400, lossM: 400, start: { lat: line[0][0], lon: line[0][1] }, end: { lat: line.at(-1)[0], lon: line.at(-1)[1] }, line, profile };
const PLAN = 'test_data_gtp_Versorgung-Tour';
const at = (i, id, tags) => ({ type: 'node', id, lat: line[i][0] + 0.0004, lon: line[i][1], tags });
const ANSWER = {
  elements: [
    at(8, 9301, { amenity: 'drinking_water', name: 'test_data_gtp_ Dorfbrunnen' }),
    at(12, 9302, { shop: 'bakery', name: 'test_data_gtp_ Baeckerei Morgen', opening_hours: 'Mo-Sa 06:00-18:00' }),
    at(30, 9303, { shop: 'supermarket', name: 'test_data_gtp_ Dorfmarkt', opening_hours: 'Mo-Sa 08:00-19:00' }),
    at(36, 9304, { amenity: 'fuel', name: 'test_data_gtp_ Tankstelle Mitte', shop: 'convenience', opening_hours: 'Mo-Su 05:00-23:00' }),
    at(46, 9305, { amenity: 'restaurant', name: 'test_data_gtp_ Gasthof Sonne', opening_hours: 'Mo-Su 11:30-14:00,17:30-22:00' }),
    at(52, 9306, { amenity: 'cafe', name: 'test_data_gtp_ Cafe Spaet' }),
    at(56, 9307, { shop: 'bicycle', name: 'test_data_gtp_ Velo Werkstatt', opening_hours: 'Mo-Fr 08:00-18:00' }),
  ],
};

test('the supplies card: one search, five chips, rows with the kind and open or closed when you get there', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  let asked = 0;
  await page.route(/overpass/, (route) => {
    asked++;
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ANSWER) });
  });
  await context.route(/tile|openstreetmap|opentopomap/, (route) => route.abort());
  const d = homeFixture();
  d.tables.trips = [trip('Versorgung-Tour', day(4), { days: 1, route: ROUTE }), ...d.tables.trips.filter((x) => !/Herbstrunde|TEST-Runde/.test(x.title))];
  await context.addInitScript((id) => localStorage.setItem('pack.currentTrip', id), PLAN);
  await openHome(page, context, info, { data: d, hour: 9 });
  await page.goto('./#/pack');
  const rc = page.locator('section.rc');
  const box = rc.locator('[data-route-pois]');
  await expect(box.getByRole('heading', { name: 'Versorgung an der Strecke' })).toBeVisible();
  expect(asked).toBe(0); // nothing loads by itself
  await box.getByRole('button', { name: 'Versorgung entlang der Strecke suchen' }).click();
  await expect(box.locator('.rp-list li')).toHaveCount(7);

  // five chips with their numbers
  const chips = box.getByRole('group', { name: 'Arten von Orten' });
  await expect(chips.getByRole('button')).toHaveCount(5);
  for (const [name, n] of [['Wasser', 1], ['Läden', 2], ['Tankstellen', 1], ['Essen', 2], ['Velo', 1]]) await expect(chips.getByRole('button', { name: new RegExp(`^${name} ${n}$`) })).toBeVisible();

  // the rows say what the place is, from what OpenStreetMap says
  const row = (id) => box.locator(`.rp-list a[href$="node/${id}"]`);
  await expect(row(9302)).toContainText('Bäckerei · test_data_gtp_ Baeckerei Morgen');
  await expect(row(9303)).toContainText('Supermarkt');
  await expect(row(9304)).toContainText('Tankstelle mit Shop');
  await expect(row(9305)).toContainText('Restaurant');
  await expect(row(9306)).toContainText('Café');

  // «open when you get there»: the tour starts at 8:00; the cafe has no hours, so it says nothing; the restaurant opens at 11:30
  await expect(row(9302).locator('[data-rp-arrive="open"]')).toHaveCount(1);
  await expect(row(9306).locator('[data-rp-arrive]')).toHaveCount(0);
  const arr = box.locator('[data-rp-arrive]');
  expect(await arr.count()).toBeGreaterThanOrEqual(4);
  await expect(box.locator('[data-rp-arrive="closed"], [data-rp-arrive="open"]').first()).toContainText(/wenn du ankommst/);

  // a chip off hides its places
  await chips.getByRole('button', { name: /^Tankstellen/ }).click();
  await expect(box.locator('.rp-list li')).toHaveCount(6);
  await expect(row(9304)).toHaveCount(0);
  await chips.getByRole('button', { name: /^Tankstellen/ }).click();
  await expect(box.locator('.rp-list li')).toHaveCount(7);

  // the profile shows the same places
  await expect(rc.locator('[data-route-climbs] [data-profile-poi]')).toHaveCount(7);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);

  // after a reload: the list is there without asking again
  const before = asked;
  await page.reload();
  await expect(page.locator('section.rc [data-route-pois] .rp-list li')).toHaveCount(7);
  expect(asked).toBe(before);
  expect(errors).toEqual([]);
});
