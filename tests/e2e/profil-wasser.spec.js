// Bereich: Unterwegs und Karte
// Wasser und Zahlen im Profil (Noah 29.12.2026 «1a 2a 5a», best practice wie Strava und komoot): the line under the profile
// names the next fountain from the cursor with km and metres up; the longest stretch without a known fountain is a band at the
// bottom of the profile and a line in the card; a zoomed stretch says its mean gradient and its riding time.
// Fictional data only (home0460-fixture); no network.
import { test, expect } from './clock.js';
import { openHome, homeFixture, trip, day } from './home0460-fixture.js';

const phone = (info) => info.project.name === 'phone';
const km = 62;
const loopLine = (n) => Array.from({ length: n }, (_, i) => [47.36 + Math.sin((i / (n - 1)) * Math.PI * 2) * 0.05, 7.15 + (Math.cos((i / (n - 1)) * Math.PI * 2) - 1) * 0.07]);
const profile = Array.from({ length: 63 }, (_, k) => [k, Math.round(450 + (k > 24 && k < 32 ? Math.sin(((k - 24) / 8) * Math.PI) * 400 : 0))]);
const line = loopLine(61);
const ROUTE = { name: 'test_data_gtp_ Profil-Runde', km, gainM: 400, lossM: 400, start: { lat: line[0][0], lon: line[0][1] }, end: { lat: line.at(-1)[0], lon: line.at(-1)[1] }, line, profile };
const PLAN = 'test_data_gtp_Profil-Wasser';

test('the profile names the next fountain, the longest stretch without one and the numbers of a zoomed stretch', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // two fountains, at about km 10 and km 21: from there to the end (62 km) no fountain is known
  const ANSWER = {
    elements: [
      { type: 'node', id: 9201, lat: line[10][0], lon: line[10][1], tags: { amenity: 'drinking_water', name: 'test_data_gtp_ Brunnen eins' } },
      { type: 'node', id: 9202, lat: line[20][0], lon: line[20][1], tags: { amenity: 'drinking_water', name: 'test_data_gtp_ Brunnen zwei' } },
    ],
  };
  await page.route(/overpass/, (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ANSWER) }));
  await context.route(/tile|openstreetmap|opentopomap/, (route) => route.abort());
  const d = homeFixture();
  d.tables.trips = [trip('Profil-Wasser', day(4), { days: 1, route: ROUTE }), ...d.tables.trips.filter((x) => !/Herbstrunde|TEST-Runde/.test(x.title))];
  await context.addInitScript((id) => localStorage.setItem('pack.currentTrip', id), PLAN);
  await openHome(page, context, info, { data: d, hour: 9 });
  await page.goto('./#/pack');
  const rc = page.locator('section.rc');
  await rc.locator('[data-route-pois]').getByRole('button', { name: 'Versorgung entlang der Strecke suchen' }).click();
  await expect(rc.locator('[data-route-climbs] [data-profile-poi]')).toHaveCount(2);

  // 2a: the card and the profile name the same stretch
  // (Noah «4d» 29.12.2026: the card counts shops and petrol stations too and says whether the bottles last; the band in the profile is the same stretch)
  await expect(rc.locator('[data-rp-gap]')).toContainText(/^Längste Strecke ohne Wasser, Laden oder Tankstelle: km 2\d bis 62 \(4\d km, etwa /);
  await expect(rc.locator('[data-route-climbs] [data-profile-dry]')).toHaveCount(1);

  // 1a: the cursor near the start: the next fountain at about km 10, with the riding time (the tour's pace); metres up only when it climbs
  const box = rc.locator('[data-route-climbs] [data-profile-box]');
  await box.scrollIntoViewIfNeeded();
  const b = await box.boundingBox();
  const x = b.x + b.width * (3 / km);
  if (phone(info)) await page.touchscreen.tap(x, b.y + b.height / 2);
  else await page.mouse.move(x, b.y + b.height / 2);
  await expect(rc.locator('[data-profile-nextwater]')).toHaveText(/^nächster Brunnen in \d+(\.\d)? km( · \+\d+ m)? · ca\.\s\d+\smin$/);

  // 5a: zoomed in, the stretch line says its mean gradient and its riding time
  await rc.locator('[data-route-climbs] [data-profile-zoomin]').click();
  await expect(rc.locator('[data-route-climbs] [data-profile-mean]')).toHaveText(/^Ø [+−-]?\d+([.,]\d)? %$/);
  await expect(rc.locator('[data-route-climbs] [data-profile-spantime]')).toHaveText(/^ca\.\s.+ Fahrzeit$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  expect(errors).toEqual([]);
});
