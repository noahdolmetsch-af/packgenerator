// Bereich: Unterwegs und Karte
// «Orte aus dem Roadbook auf der Versorgungs-Karte» (Noah «a) ja» 31.12.2026): die Orte, die «Roadbook einlesen» ins Rennen geschrieben hat,
// stehen auf der Karte der Tour; ein Ort, den auch OpenStreetMap kennt, bleibt einer. Erfundene Daten (home0460-fixture), Overpass ist ersetzt.
import { test, expect } from './clock.js';
import { openHome, homeFixture, trip, day } from './home0460-fixture.js';

const km = 62;
const loopLine = (n) => Array.from({ length: n }, (_, i) => [47.36 + Math.sin((i / (n - 1)) * Math.PI * 2) * 0.05, 7.15 + (Math.cos((i / (n - 1)) * Math.PI * 2) - 1) * 0.07]);
const profile = Array.from({ length: 63 }, (_, k) => [k, Math.round(450 + (k > 24 && k < 32 ? Math.sin(((k - 24) / 8) * Math.PI) * 400 : 0))]);
const line = loopLine(61);
const ROUTE = { name: 'test_data_gtp_ Roadbook-Runde', km, gainM: 400, lossM: 400, start: { lat: line[0][0], lon: line[0][1] }, end: { lat: line.at(-1)[0], lon: line.at(-1)[1] }, line, profile };
const PLAN = 'test_data_gtp_Roadbook-Tour';
const at = (i, id, tags) => ({ type: 'node', id, lat: line[i][0] + 0.0004, lon: line[i][1], tags });
const ANSWER = {
  elements: [
    at(8, 9601, { amenity: 'drinking_water', name: 'test_data_gtp_ Dorfbrunnen' }),
    at(30, 9602, { shop: 'supermarket', name: 'test_data_gtp_ Dorfmarkt', opening_hours: 'Mo-Sa 08:00-19:00' }),
  ],
};
const rb = (id, kind, k, extra = {}) => ({ id: `rb-${id}`, kind, name: `test_data_gtp_ ${id}`, lat: line[Math.round((k * 60) / km)][0], lon: line[Math.round((k * 60) / km)][1], km: k, offKm: 0, sym: 'roadbook', desc: '', hours: '', own: true, ...extra });
const RACE = { pois: [rb('Laden-Mitte', 'shop', 40, { hours: 'Mo-Su 09:00-20:30' }), rb('Brunnen-Eins', 'water', 8.3, { hours: 'Mo-Su 06:00-22:00' }), rb('Dorfmarkt-Buch', 'shop', 31, { hours: 'Mo-Su 05:00-23:00' }), rb('Bett', 'sleep', 50, { hours: '' })] };

async function open(page, context, info) {
  await page.route(/overpass/, (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ANSWER) }));
  await context.route(/tile|openstreetmap|opentopomap/, (route) => route.abort());
  const d = homeFixture();
  d.tables.trips = [trip('Roadbook-Tour', day(4), { days: 1, route: ROUTE }), ...d.tables.trips.filter((x) => !/Herbstrunde|TEST-Runde/.test(x.title))];
  d.tables.settings = [...(d.tables.settings ?? []).filter((r) => r.key !== 'races'), { key: 'races', value: { races: { [PLAN]: RACE } } }];
  await context.addInitScript((id) => localStorage.setItem('pack.currentTrip', id), PLAN);
  await openHome(page, context, info, { data: d, hour: 9 });
  await page.goto('./#/pack');
  const box = page.locator('section.rc [data-route-pois]');
  await box.getByRole('button', { name: 'Versorgung entlang der Strecke suchen' }).click();
  return box;
}

test('places of the road book show on the supplies card, merged with what OpenStreetMap knows', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const box = await open(page, context, info);
  // OSM: fountain + supermarket; road book: shop at km 40 (new), fountain at km 8 (same place as OSM, gives hours), shop at km 30 (same place as OSM, OSM has hours); the bed is no supply
  await expect(box.locator('.rp-list li')).toHaveCount(3);
  const mid = box.locator('.rp-list li', { hasText: 'Laden-Mitte' });
  await expect(mid).toContainText('Aus dem Roadbook');
  await expect(mid).toContainText('Mo-Su 09:00-20:30');
  await expect(mid.locator('a')).toHaveCount(0);
  const fountain = box.locator('.rp-list li', { hasText: 'Dorfbrunnen' });
  await expect(fountain).toContainText('Zeiten aus dem Roadbook');
  await expect(fountain.locator('a')).toHaveCount(1);
  const market = box.locator('.rp-list li', { hasText: 'Dorfmarkt' });
  await expect(market).toContainText('Mo-Sa 08:00-19:00');
  await expect(market).not.toContainText('Roadbook');
  await expect(box.locator('.rp-list')).not.toContainText('Bett');
  // the chips count the road book place
  await expect(box.getByRole('button', { name: /^Läden 2$/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  expect(errors).toEqual([]);
});

test('without a road book the card is as before', async ({ page, context }, info) => {
  await page.route(/overpass/, (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ANSWER) }));
  await context.route(/tile|openstreetmap|opentopomap/, (route) => route.abort());
  const d = homeFixture();
  d.tables.trips = [trip('Roadbook-Tour', day(4), { days: 1, route: ROUTE }), ...d.tables.trips.filter((x) => !/Herbstrunde|TEST-Runde/.test(x.title))];
  await context.addInitScript((id) => localStorage.setItem('pack.currentTrip', id), PLAN);
  await openHome(page, context, info, { data: d, hour: 9 });
  await page.goto('./#/pack');
  const box = page.locator('section.rc [data-route-pois]');
  await box.getByRole('button', { name: 'Versorgung entlang der Strecke suchen' }).click();
  await expect(box.locator('.rp-list li')).toHaveCount(2);
  await expect(box.locator('.rp-list')).not.toContainText('Roadbook');
});
