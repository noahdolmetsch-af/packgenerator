// Bereich: Touren
// Touren impeccable 4b (Noah 24.11.2026 «1-5a»): the route card of a planned tour like the page of a suggestion:
// a larger map on the phone, the four numbers, «Wie neu ist diese Route für mich?» as a link line.
// Fictional data only (test_data_gtp_).
import { test, expect } from './clock.js';
import { openHome, homeFixture, tr, trip, day } from './home0460-fixture.js';

const T = tr('de');
const PLAN = 'test_data_gtp_Strecke-K';
const phone = (info) => info.project.name === 'phone';
const tap = (loc, info) => (phone(info) ? loc.tap() : loc.click());

const line = Array.from({ length: 31 }, (_, i) => [47.36 + i * 0.0019, 7.15 + i * 0.0039]);
const route = { name: 'test_data_gtp_ Jura-Runde', km: 12, gainM: 320, lossM: 320, start: { lat: line[0][0], lon: line[0][1] }, end: { lat: line.at(-1)[0], lon: line.at(-1)[1] }, line, profile: Array.from({ length: 20 }, (_, k) => [k * (12 / 19), 450 + k * 8]) };

test('Route card: large map, four numbers before the details, the link line with its question mark', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const d = homeFixture();
  d.tables.trips = [trip('Strecke-K', day(4), { days: 1, route }), ...d.tables.trips.filter((x) => !/Herbstrunde|TEST-Runde/.test(x.title))];
  d.tables.settings = d.tables.settings.filter((s) => s.key !== 'pg-way-memory');
  await context.addInitScript((id) => localStorage.setItem('pack.currentTrip', id), PLAN);
  await openHome(page, context, info, { data: d, hour: 9 });
  await page.goto('./#/pack');
  const rc = page.locator('section.rc');
  await expect(rc).toBeVisible();

  // the map is clearly taller than before on the phone (it was about 160 px at 390), and not a thin strip on the computer
  const map = rc.locator('.smap');
  await expect(map).toBeVisible();
  const box = await map.boundingBox();
  if (phone(info)) expect(box.height).toBeGreaterThan(200);
  else expect(box.height).toBeGreaterThan(250);

  // four numbers: distance, ascent, climbs, riding time; all under the map and above the profile
  const nums = rc.locator('[data-route-nums]');
  await expect(nums).toBeVisible();
  await expect(nums.locator('li')).toHaveCount(4);
  await expect(nums.locator('[data-route-num="km"]')).toContainText('12');
  await expect(nums.locator('[data-route-num="km"]')).toContainText(T('Distance'));
  await expect(nums.locator('[data-route-num="gain"]')).toContainText('320');
  await expect(nums.locator('[data-route-num="gain"]')).toContainText(T('Ascent'));
  await expect(nums.locator('[data-route-num="climbs"] b')).toHaveText(/^\d+$/);
  await expect(nums.locator('[data-route-num="time"] b')).toHaveText(/\d/);
  await expect(nums.locator('[data-route-num="time"]')).toContainText(T('Riding time'));
  const mapBottom = box.y + box.height;
  const numsTop = (await nums.boundingBox()).y;
  expect(numsTop).toBeGreaterThanOrEqual(mapBottom - 1);
  await expect(rc.locator('[data-route-climbs]')).toBeVisible();
  expect((await rc.locator('[data-route-climbs]').boundingBox()).y).toBeGreaterThan(numsTop);

  // «Wie neu ist diese Route für mich?» is a link line with a «?»; nothing falls away: the sentence is behind the «?»
  const known = rc.locator('[data-route-known]');
  await expect(known.locator('[data-route-known-compare]')).toHaveText(T('How new is this route for me?'));
  await expect(known.locator('[data-route-known-compare]')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(known.locator('[data-help]')).toHaveCount(0);
  await tap(known.locator('[data-route-known-hint] button'), info);
  await expect(known.locator('[data-help]')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  expect(errors).toEqual([]);
});
