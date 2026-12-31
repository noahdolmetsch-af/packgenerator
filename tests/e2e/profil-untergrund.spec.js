// Bereich: Unterwegs und Karte
// Untergrund unter dem Profil (Noah 29.12.2026 «3a», best practice wie komoot): the fountain search asks the ways of the route in the
// same pieces; under the profile of the tour a strip shows the ground and a line its shares («78 % befestigt»); zoomed in, the line
// names the ground of that stretch. Fictional data only (home0460-fixture); no network.
import { test, expect } from './clock.js';
import { openHome, homeFixture, trip, day } from './home0460-fixture.js';

const km = 62;
const loopLine = (n) => Array.from({ length: n }, (_, i) => [47.36 + Math.sin((i / (n - 1)) * Math.PI * 2) * 0.05, 7.15 + (Math.cos((i / (n - 1)) * Math.PI * 2) - 1) * 0.07]);
const profile = Array.from({ length: 63 }, (_, k) => [k, Math.round(450 + (k > 24 && k < 32 ? Math.sin(((k - 24) / 8) * Math.PI) * 400 : 0))]);
const line = loopLine(241);
const ROUTE = { name: 'test_data_gtp_ Untergrund-Runde', km, gainM: 400, lossM: 400, start: { lat: line[0][0], lon: line[0][1] }, end: { lat: line.at(-1)[0], lon: line.at(-1)[1] }, line, profile };
const PLAN = 'test_data_gtp_Profil-Untergrund';
const geom = (a, b) => line.slice(a, b + 1).map(([lat, lon]) => ({ lat, lon }));

test('the profile of a tour shows its ground as a strip and in percent, also for a zoomed stretch', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // three quarters of the loop on asphalt, the last quarter on a gravel track; one fountain
  const ANSWER = {
    elements: [
      { type: 'node', id: 9301, lat: line[40][0], lon: line[40][1], tags: { amenity: 'drinking_water', name: 'test_data_gtp_ Brunnen' } },
      { type: 'way', id: 9311, tags: { highway: 'tertiary', surface: 'asphalt' }, geometry: geom(0, 180) },
      { type: 'way', id: 9312, tags: { highway: 'track', surface: 'gravel' }, geometry: geom(180, 240) },
    ],
  };
  await page.route(/overpass/, (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ANSWER) }));
  await context.route(/tile|openstreetmap|opentopomap/, (route) => route.abort());
  const d = homeFixture();
  d.tables.trips = [trip('Profil-Untergrund', day(4), { days: 1, route: ROUTE }), ...d.tables.trips.filter((x) => !/Herbstrunde|TEST-Runde/.test(x.title))];
  await context.addInitScript((id) => localStorage.setItem('pack.currentTrip', id), PLAN);
  await openHome(page, context, info, { data: d, hour: 9 });
  await page.goto('./#/pack');
  const rc = page.locator('section.rc');
  const climbs = rc.locator('[data-route-climbs]');
  // before the search: no strip
  await expect(climbs.locator('[data-profile-box]')).toBeVisible();
  await expect(climbs.locator('[data-profile-ground]')).toHaveCount(0);
  await rc.locator('[data-route-pois]').getByRole('button', { name: 'Versorgung entlang der Strecke suchen' }).click();
  await expect(climbs.locator('[data-profile-poi]')).toHaveCount(1);

  // the strip and the line of the whole tour: about three quarters paved, a quarter gravel
  await expect(climbs.locator('[data-profile-ground] rect.ps-g-p').first()).toBeAttached();
  await expect(climbs.locator('[data-profile-ground] rect.ps-g-u').first()).toBeAttached();
  const gl = climbs.locator('[data-profile-groundline]');
  await expect(gl).toHaveText(/^Untergrund: (7\d|8\d) % befestigt (1\d|2\d) % Schotter oder Weg\s*$/);

  // zoomed in around km 5: only asphalt there
  const box = climbs.locator('[data-profile-box]');
  await box.scrollIntoViewIfNeeded();
  const b = await box.boundingBox();
  if (info.project.name === 'phone') await page.touchscreen.tap(b.x + b.width * (5 / km), b.y + b.height / 2);
  else await page.mouse.move(b.x + b.width * (5 / km), b.y + b.height / 2);
  await climbs.locator('[data-profile-zoomin]').click();
  await expect(gl).toHaveText(/^Untergrund dieses Stücks: 100 % befestigt\s*$/);

  // after a reload the strip comes from the stored answer (no second question)
  let asked = 0;
  await page.unroute(/overpass/);
  await page.route(/overpass/, (route) => (asked++, route.abort()));
  await page.reload();
  await expect(page.locator('section.rc [data-route-climbs] [data-profile-groundline]')).toHaveText(/^Untergrund: (7\d|8\d) % befestigt/);
  expect(asked).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  expect(errors).toEqual([]);
});
