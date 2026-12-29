// Bereich: Packen
// Anstiege zum Wischen am Handy (Noah 29.12.2026 «4a», best practice wie komoot): above the profile of a tour a row of small cards,
// «Ganze Strecke» and then every climb; the card in the middle zooms the profile to its climb and the map above shows the same stretch.
// A tap on the chosen card opens its whole card in the list. On a wide screen the row is hidden (the list sits beside).
// Fictional data only (home0460-fixture); no network.
import { test, expect } from './clock.js';
import { openHome, homeFixture, trip, day } from './home0460-fixture.js';

const km = 62;
const loopLine = (n) => Array.from({ length: n }, (_, i) => [47.36 + Math.sin((i / (n - 1)) * Math.PI * 2) * 0.05, 7.15 + (Math.cos((i / (n - 1)) * Math.PI * 2) - 1) * 0.07]);
const hump = (k, a, b, h) => (k < a || k > b ? 0 : h * Math.sin(((k - a) / (b - a)) * Math.PI) ** 1.1);
const profile = Array.from({ length: 63 }, (_, k) => [k, Math.round(450 + hump(k, 6, 12, 300) + hump(k, 24, 32, 500) + hump(k, 47, 53, 300))]);
const line = loopLine(61);
const ROUTE = { name: 'test_data_gtp_ Wisch-Runde', km, gainM: 1100, lossM: 1100, start: { lat: line[0][0], lon: line[0][1] }, end: { lat: line.at(-1)[0], lon: line.at(-1)[1] }, line, profile };
const PLAN = 'test_data_gtp_Anstiege-Wischen';

test('the climbs of a tour can be swiped through on the phone; profile and map follow', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/overpass|tile|openstreetmap|opentopomap/, (route) => route.abort());
  const d = homeFixture();
  d.tables.trips = [trip('Anstiege-Wischen', day(4), { days: 1, route: ROUTE }), ...d.tables.trips.filter((x) => !/Herbstrunde|TEST-Runde/.test(x.title))];
  await context.addInitScript((id) => localStorage.setItem('pack.currentTrip', id), PLAN);
  await openHome(page, context, info, { data: d, hour: 9 });
  await page.goto('./#/pack');
  const rc = page.locator('section.rc');
  const climbs = rc.locator('[data-route-climbs]');
  const row = climbs.locator('[data-climb-swipe]');
  await expect(climbs.locator('[data-route-climb]')).toHaveCount(3);

  if (info.project.name !== 'phone') {
    await expect(row).toBeHidden();
    expect(errors).toEqual([]);
    return;
  }
  await expect(row).toBeVisible();
  await expect(row.locator('[data-swipe-key]')).toHaveCount(4);
  await expect(row.locator('[data-swipe-key="whole"]')).toContainText('Ganze Strecke');
  await expect(row.locator('[data-swipe-key="whole"]')).toContainText('3 Anstiege: wischen');
  const range = climbs.locator('[data-profile-range]');
  const map = rc.locator('.smap');
  await expect(map.locator('[data-map-part]')).toHaveCount(0);

  // swipe to the second climb (about km 24 to 32): the profile zooms there, the map shows the stretch
  const card = row.locator('[data-climb-swipe-card="2"]');
  await row.evaluate((el, n) => {
    const c = el.querySelector(`[data-climb-swipe-card="${n}"]`);
    el.scrollLeft = c.offsetLeft - (el.clientWidth - c.clientWidth) / 2;
  }, 2);
  await expect(card).toHaveClass(/\bon\b/);
  await expect.poll(async () => Number(await range.getAttribute('data-from'))).toBeGreaterThan(20);
  await expect.poll(async () => Number(await range.getAttribute('data-to'))).toBeLessThan(36);
  await expect(map.locator('[data-map-part]')).toHaveCount(1);
  await expect(map.locator('[data-map-cursor]')).toHaveCount(1);

  // a tap on the chosen card opens its whole card in the list below
  await card.tap();
  await expect(climbs.locator('[data-route-climb-card="2"]')).toBeVisible();

  // «Ganze Strecke» of the profile: the row goes back to its first card
  await climbs.locator('[data-profile-whole]').tap();
  await expect(row.locator('[data-swipe-key="whole"]')).toHaveClass(/\bon\b/);
  await expect(map.locator('[data-map-part]')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  expect(errors).toEqual([]);
});
