// Bereich: Unterwegs und Karte
// «Nacht auf der Tour» (Noah «5d» 29.12.2026): bringt dich der Plan nachts auf die Strecke, zeigt die Versorgungs-Karte den Chip «24 h offen»;
// Orte, die zu sind, wenn du ankommst, sind auf der Karte und im Profil markiert. Erfundene Daten (home0460-fixture), Overpass ist ersetzt.
import { test, expect } from './clock.js';
import { openHome, homeFixture, trip, day } from './home0460-fixture.js';

const km = 62;
const loopLine = (n) => Array.from({ length: n }, (_, i) => [47.36 + Math.sin((i / (n - 1)) * Math.PI * 2) * 0.05, 7.15 + (Math.cos((i / (n - 1)) * Math.PI * 2) - 1) * 0.07]);
const profile = Array.from({ length: 63 }, (_, k) => [k, Math.round(450 + (k > 24 && k < 32 ? Math.sin(((k - 24) / 8) * Math.PI) * 400 : 0))]);
const line = loopLine(61);
const ROUTE = { name: 'test_data_gtp_ Nacht-Runde', km, gainM: 400, lossM: 400, start: { lat: line[0][0], lon: line[0][1] }, end: { lat: line.at(-1)[0], lon: line.at(-1)[1] }, line, profile };
const PLAN = 'test_data_gtp_Nacht-Tour';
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

async function open(page, context, info, startHour) {
  await page.route(/overpass/, (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ANSWER) }));
  await context.route(/tile|openstreetmap|opentopomap/, (route) => route.abort());
  const d = homeFixture();
  d.tables.trips = [trip('Nacht-Tour', day(4), { days: 1, route: ROUTE }), ...d.tables.trips.filter((x) => !/Herbstrunde|TEST-Runde/.test(x.title))];
  d.tables.settings = [...(d.tables.settings ?? []).filter((r) => r.key !== 'fuel'), { key: 'fuel', value: { startHour } }];
  await context.addInitScript((id) => localStorage.setItem('pack.currentTrip', id), PLAN);
  await openHome(page, context, info, { data: d, hour: 9 });
  await page.goto('./#/pack');
  const rc = page.locator('section.rc');
  const box = rc.locator('[data-route-pois]');
  await box.getByRole('button', { name: 'Versorgung entlang der Strecke suchen' }).click();
  await expect(box.locator('.rp-list li')).toHaveCount(6);
  return { rc, box };
}

test('a plan that rides at night shows the chip 24 h offen and marks the closed places', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const { rc, box } = await open(page, context, info, 21); // start 21:00: km 36 is reached after 23:00
  const chip = box.locator('[data-rp-night]').getByRole('button');
  await expect(chip).toHaveText('24 h offen 2');
  await expect(chip).toHaveAttribute('aria-pressed', 'false');
  // the bakery (until 12:00), the supermarket (until 19:00) and the restaurant (until 22:00) are closed when you get there: marked on the map and in the profile
  await expect(rc.locator('[data-map-stop][data-shut]')).toHaveCount(3);
  await expect(rc.locator('[data-route-climbs] .ps-poi.shut')).toHaveCount(3);
  // the chip keeps only the places that never close
  await chip.click();
  await expect(chip).toHaveAttribute('aria-pressed', 'true');
  await expect(box.locator('.rp-list li')).toHaveCount(2);
  await expect(box.locator('.rp-list')).toContainText('Tankstelle Mitte');
  await expect(box.locator('.rp-list')).toContainText('Tankstelle Nord');
  await chip.click();
  await expect(box.locator('.rp-list li')).toHaveCount(6);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  expect(errors).toEqual([]);
});

test('a plan that rides by day shows no night chip, and nothing is marked closed that is open', async ({ page, context }, info) => {
  const { rc, box } = await open(page, context, info, 8);
  await expect(box.locator('[data-rp-night]')).toHaveCount(0);
  // by day the bakery (km 12 at about 8:40) and the supermarket (km 30 at about 10:00) are open
  await expect(rc.locator('[data-map-stop][data-shut]')).toHaveCount(0);
});
