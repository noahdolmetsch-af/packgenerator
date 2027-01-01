// Bereich: Unterwegs und Karte
// «Strecke ohne Versorgung» (Noah «4d» 29.12.2026): die Tour-Karte nennt die längste Strecke ohne Wasser, offenen Laden und Tankstelle,
// sagt, ob die Flaschen des Verpflegungsplans reichen, und das Höhenprofil färbt dieselben Strecken. Erfundene Daten (home0460-fixture),
// Overpass ist ersetzt, nichts verlässt den Test.
import { test, expect } from './clock.js';
import { openHome, homeFixture, trip, day } from './home0460-fixture.js';

const km = 62;
const loopLine = (n) => Array.from({ length: n }, (_, i) => [47.36 + Math.sin((i / (n - 1)) * Math.PI * 2) * 0.05, 7.15 + (Math.cos((i / (n - 1)) * Math.PI * 2) - 1) * 0.07]);
const profile = Array.from({ length: 63 }, (_, k) => [k, Math.round(450 + (k > 24 && k < 32 ? Math.sin(((k - 24) / 8) * Math.PI) * 400 : 0))]);
const line = loopLine(61);
const ROUTE = { name: 'test_data_gtp_ Luecken-Runde', km, gainM: 400, lossM: 400, start: { lat: line[0][0], lon: line[0][1] }, end: { lat: line.at(-1)[0], lon: line.at(-1)[1] }, line, profile };
const PLAN = 'test_data_gtp_Luecken-Tour';
const at = (i, id, tags) => ({ type: 'node', id, lat: line[i][0] + 0.0004, lon: line[i][1], tags });
// fill-up places at km 8, 12, 30 and 36; the restaurant and the bike shop do not fill a bottle: so km 36 to the end is the longest stretch
const ANSWER = {
  elements: [
    at(8, 9401, { amenity: 'drinking_water', name: 'test_data_gtp_ Dorfbrunnen' }),
    at(12, 9402, { shop: 'bakery', name: 'test_data_gtp_ Baeckerei Morgen' }),
    at(30, 9403, { shop: 'supermarket', name: 'test_data_gtp_ Dorfmarkt' }),
    at(36, 9404, { amenity: 'fuel', name: 'test_data_gtp_ Tankstelle Mitte', shop: 'convenience' }),
    at(46, 9405, { amenity: 'restaurant', name: 'test_data_gtp_ Gasthof Sonne' }),
    at(56, 9406, { shop: 'bicycle', name: 'test_data_gtp_ Velo Werkstatt' }),
  ],
};

async function open(page, context, info, fuel) {
  await page.route(/overpass/, (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ANSWER) }));
  await context.route(/tile|openstreetmap|opentopomap/, (route) => route.abort());
  const d = homeFixture();
  d.tables.trips = [trip('Luecken-Tour', day(4), { days: 1, route: ROUTE }), ...d.tables.trips.filter((x) => !/Herbstrunde|TEST-Runde/.test(x.title))];
  if (fuel) d.tables.settings = [...(d.tables.settings ?? []).filter((r) => r.key !== 'fuel'), { key: 'fuel', value: fuel }];
  await context.addInitScript((id) => localStorage.setItem('pack.currentTrip', id), PLAN);
  await openHome(page, context, info, { data: d, hour: 9 });
  await page.goto('./#/pack');
  const rc = page.locator('section.rc');
  const box = rc.locator('[data-route-pois]');
  await box.getByRole('button', { name: 'Versorgung entlang der Strecke suchen' }).click();
  await expect(box.locator('.rp-list li')).toHaveCount(6);
  return { rc, box };
}

test('the card names the longest stretch without water, shop or petrol station, and the bottles hold it', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const { rc, box } = await open(page, context, info, { bottles: 3, bottleL: 0.75 });
  const gap = box.locator('[data-rp-gap]');
  await expect(gap).toHaveCount(1);
  await expect(gap).toContainText(/Längste Strecke ohne Wasser, Laden oder Tankstelle: km 3\d bis 62/);
  await expect(gap).toContainText('Du brauchst etwa');
  await expect(gap).toContainText('deine Flaschen fassen');
  await expect(gap).toHaveAttribute('data-rp-gap', /^(ok|tight)$/);
  // the other stretch of 15 km or more (km 12 to 30) is named in a short line
  await expect(box.locator('[data-rp-gaps]')).toContainText(/km 1\d bis 3\d/);
  // the profile draws the same stretches, none of them red while the bottles hold
  await expect(rc.locator('[data-route-climbs] [data-profile-dry]')).toHaveCount(2);
  await expect(rc.locator('[data-route-climbs] [data-profile-dry-state="short"]')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  expect(errors).toEqual([]);
});

test('small bottles: the card warns and the profile colours the stretch red', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const { rc, box } = await open(page, context, info, { bottles: 1, bottleL: 0.5 });
  const gap = box.locator('[data-rp-gap]');
  await expect(gap).toHaveAttribute('data-rp-gap', 'short');
  await expect(gap).toContainText('deine Flaschen fassen nur 0.5 l');
  await expect(gap).toContainText('Fülle vorher auf oder nimm mehr mit.');
  await expect(rc.locator('[data-route-climbs] [data-profile-dry-state="short"]').first()).toBeVisible();
  expect(errors).toEqual([]);
});

// Noah 31.12.2026 (La Gloria on his phone: «Für 184 von 291 km der Strecke hat der Kartendienst nicht geantwortet»): km without an answer are
// «not known», never «without supplies»; «Search again» asks only the pieces that had no answer.
test('km without an answer are no stretch without supplies, and search again asks only those pieces', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  let calls = 0;
  let healthy = false;
  await page.route(/overpass/, (route) => {
    calls++;
    if (!healthy && calls > 2) return route.fulfill({ status: 504, contentType: 'text/plain', body: 'Gateway Timeout' });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ANSWER) });
  });
  await context.route(/tile|openstreetmap|opentopomap/, (route) => route.abort());
  const d = homeFixture();
  d.tables.trips = [trip('Luecken-Tour', day(4), { days: 1, route: ROUTE }), ...d.tables.trips.filter((x) => !/Herbstrunde|TEST-Runde/.test(x.title))];
  await context.addInitScript((id) => localStorage.setItem('pack.currentTrip', id), PLAN);
  await openHome(page, context, info, { data: d, hour: 9 });
  await page.goto('./#/pack');
  const box = page.locator('section.rc [data-route-pois]');
  await box.getByRole('button', { name: 'Versorgung entlang der Strecke suchen' }).click();
  await expect(box.locator('[data-rp-partial]')).toBeVisible({ timeout: 60_000 });
  // the end of the tour (km 37 to 62) lies in km nobody answered for: no warning about it, only the known stretch (km 12 to 30) is named
  await expect(box.locator('[data-rp-gap]')).toContainText(/km 1\d bis 3\d/);
  await expect(box.locator('[data-rp-gap]')).not.toContainText('bis 62');
  await expect(box.locator('[data-rp-gaps]')).toHaveCount(0);
  // the servers are fine again: only the pieces without an answer are asked
  healthy = true;
  const before = calls;
  await box.locator('[data-rp-partial]').getByRole('button', { name: 'Nochmals suchen' }).click();
  await expect(box.locator('[data-rp-partial]')).toHaveCount(0, { timeout: 60_000 });
  const asked = calls - before;
  expect(asked).toBeGreaterThanOrEqual(1);
  expect(asked).toBeLessThanOrEqual(3);
  // now the end is known too: the longest stretch runs to the end of the tour
  await expect(box.locator('[data-rp-gap]')).toContainText(/km 3\d bis 62/);
  expect(errors).toEqual([]);
});
