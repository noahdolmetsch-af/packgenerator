// Bereich: Unterwegs und Karte
// «Stern Muss auf der Tour-Seite» (Noah «7d» 29.12.2026): jeder Ort der Versorgungs-Karte hat den Stern des Routenbuchs; Orte mit Stern kommen zuerst in GPX und FIT-Kurs. Erfundene Daten (home0460-fixture), Overpass ist ersetzt.
import { test, expect } from './clock.js';
import { openHome, homeFixture, trip, day } from './home0460-fixture.js';

const km = 62;
const loopLine = (n) => Array.from({ length: n }, (_, i) => [47.36 + Math.sin((i / (n - 1)) * Math.PI * 2) * 0.05, 7.15 + (Math.cos((i / (n - 1)) * Math.PI * 2) - 1) * 0.07]);
const profile = Array.from({ length: 63 }, (_, k) => [k, Math.round(450 + (k > 24 && k < 32 ? Math.sin(((k - 24) / 8) * Math.PI) * 400 : 0))]);
const line = loopLine(61);
const ROUTE = { name: 'test_data_gtp_ Stern-Runde', km, gainM: 400, lossM: 400, start: { lat: line[0][0], lon: line[0][1] }, end: { lat: line.at(-1)[0], lon: line.at(-1)[1] }, line, profile };
const PLAN = 'test_data_gtp_Stern-Tour';
const at = (i, id, tags) => ({ type: 'node', id, lat: line[i][0] + 0.0004, lon: line[i][1], tags });
const ANSWER = {
  elements: [
    at(8, 9501, { amenity: 'drinking_water', name: 'test_data_gtp_ Dorfbrunnen' }),
    at(12, 9502, { shop: 'bakery', name: 'test_data_gtp_ Baeckerei Morgen', opening_hours: 'Mo-Sa 06:00-12:00' }),
    at(30, 9503, { shop: 'supermarket', name: 'test_data_gtp_ Dorfmarkt', opening_hours: 'Mo-Sa 08:00-19:00' }),
    at(36, 9504, { amenity: 'fuel', name: 'test_data_gtp_ Tankstelle Mitte', shop: 'convenience', opening_hours: '24/7' }),
    at(46, 9505, { amenity: 'fuel', name: 'test_data_gtp_ Tankstelle Nord', opening_hours: 'Mo-Su 00:00-24:00' }),
    at(52, 9506, { amenity: 'restaurant', name: 'test_data_gtp_ Gasthof Sonne', opening_hours: 'Mo-Su 07:00-22:00' }),
  ],
};

async function open(page, context, info) {
  await page.route(/overpass/, (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ANSWER) }));
  await context.route(/tile|openstreetmap|opentopomap/, (route) => route.abort());
  const d = homeFixture();
  d.tables.trips = [trip('Stern-Tour', day(4), { days: 1, route: ROUTE }), ...d.tables.trips.filter((x) => !/Herbstrunde|TEST-Runde/.test(x.title))];
  await context.addInitScript((id) => localStorage.setItem('pack.currentTrip', id), PLAN);
  await openHome(page, context, info, { data: d, hour: 9 });
  await page.goto('./#/pack');
  const box = page.locator('section.rc [data-route-pois]');
  await box.getByRole('button', { name: 'Versorgung entlang der Strecke suchen' }).click();
  await expect(box.locator('.rp-list li')).toHaveCount(6);
  return box;
}

test('a star on a place of the supplies card is kept, counts for the course, and goes first', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const box = await open(page, context, info);
  await expect(box.locator('[data-gpx-star-note]')).toHaveCount(0);
  const star = box.locator('.rp-list li', { hasText: 'Tankstelle Mitte' }).locator('button.ost');
  await expect(star).toHaveAttribute('aria-pressed', 'false');
  await star.click();
  await expect(star).toHaveAttribute('aria-pressed', 'true');
  await expect(box.locator('[data-gpx-star-note]')).toContainText('1 Ort mit Stern kommt zuerst hinein');
  // a starred place goes in whatever the kind chips say: switch the petrol stations off, the star stays counted
  await box.getByRole('button', { name: /^Tankstellen/ }).click();
  await expect(box.locator('.rp-list')).not.toContainText('Tankstelle Mitte');
  await expect(box.locator('[data-gpx-star-note]')).toContainText('1 Ort mit Stern');
  // kept once: after a reload the star is still on
  await page.reload();
  const box2 = page.locator('section.rc [data-route-pois]');
  await expect(box2.locator('.rp-list li', { hasText: 'Tankstelle Mitte' }).locator('button.ost')).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  expect(errors).toEqual([]);
});
