// Strecken-Karte beim Planen, zweiter Teil (Noah 29.11.2026 «a»): Start und Ziel sind auf der Karte beschriftet, jeder Anstieg
// ist ein nummerierter Punkt, ein Tipp darauf öffnet den Anstieg in der Liste; im Anstieg stehen Höhe unten, Fahrzeit und
// (nach dem Laden von «Brunnen und Velo-Werkstätten») Wasser und Läden am Fuss und oben. Overpass ist erfunden.
// Bereich: Packen
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { openHome, homeFixture, trip, day } from './home0460-fixture.js';

const T = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const phone = (info) => info.project.name === 'phone';
const tap = (loc, info) => (phone(info) ? loc.tap() : loc.click());

// A round tour of 62 km with three real climbs (about 5 to 6 % on average) and one long drift (0.5 %) that is no climb.
const km = 62;
const loopLine = (n) => Array.from({ length: n }, (_, i) => [47.36 + Math.sin((i / (n - 1)) * Math.PI * 2) * 0.05, 7.15 + (Math.cos((i / (n - 1)) * Math.PI * 2) - 1) * 0.07]);
const hump = (k, a, b, h) => (k < a || k > b ? 0 : h * Math.sin(((k - a) / (b - a)) * Math.PI) ** 1.1);
const profile = Array.from({ length: 63 }, (_, k) => [k, Math.round(450 + hump(k, 6, 12, 300) + hump(k, 24, 32, 500) + hump(k, 47, 53, 300) + (k > 36 && k < 47 ? (k - 36) * 8 : 0))]);
const line = loopLine(61);
const ROUTE = { name: 'test_data_gtp_ Jura-Runde', km, gainM: 1180, lossM: 1180, start: { lat: line[0][0], lon: line[0][1] }, end: { lat: line.at(-1)[0], lon: line.at(-1)[1] }, line, profile };
const PLAN = 'test_data_gtp_Strecke-B';
const ANSWER = {
  elements: [
    { type: 'node', id: 9101, lat: line[10][0], lon: line[10][1], tags: { amenity: 'drinking_water', name: 'test_data_gtp_ Dorfbrunnen' } },
    { type: 'way', id: 9102, center: { lat: line[46][0], lon: line[46][1] }, tags: { shop: 'bicycle', name: 'test_data_gtp_ Velo Werkstatt' } },
  ],
};

test('Strecken-Karte: ein Punkt Start und Ziel, Anstiege ab 4 Prozent nummeriert, Tipp oeffnet den Anstieg mit Zeit, Hoehe und Brunnen', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(/overpass/, (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ANSWER) }));
  const d = homeFixture();
  d.tables.trips = [trip('Strecke-B', day(4), { days: 1, route: ROUTE }), ...d.tables.trips.filter((x) => !/Herbstrunde|TEST-Runde/.test(x.title))];
  d.tables.settings = d.tables.settings.filter((s) => s.key !== 'pg-way-memory');
  await context.addInitScript((id) => localStorage.setItem('pack.currentTrip', id), PLAN);
  await openHome(page, context, info, { data: d, hour: 9 });
  await page.goto('./#/pack');
  const rc = page.locator('section.rc');
  await expect(rc).toBeVisible();

  // a round tour ends where it starts: one dot with one label (not two on top of each other)
  const map = rc.locator('.smap');
  await expect(map).toBeVisible();
  await expect(map.locator('g.mk.start text')).toHaveText(T('Start and finish'));
  await expect(map.locator('g.mk.end')).toHaveCount(0);

  // three climbs on the list and three numbered dots on the map; the long drift of 0.5 % does not count
  const rows = rc.locator('[data-route-climb]');
  await expect(rows.first()).toBeVisible();
  await expect(rows).toHaveCount(3);
  const dots = map.locator('[data-map-climb]');
  await expect(dots).toHaveCount(3);
  await expect(dots.first()).toHaveAttribute('aria-label', T('Climb {n}', { n: 1 }));
  expect(await dots.first().textContent()).toContain('1');
  await expect(rc.locator('[data-route-climbs-count]')).toContainText('3');

  // a tap on a dot opens that climb: bottom height, riding time and, without a search, the hint to load fountains
  await tap(dots.nth(1), info);
  const card = rc.locator('[data-route-climb-card="2"]');
  await expect(card).toBeVisible();
  await expect(card.getByText(T('bottom height'))).toBeVisible();
  await expect(card.locator('[data-route-climb-time]')).toContainText(T('riding time up (estimate)'));
  await expect(card.locator('[data-route-climb-time] b')).toHaveText(/\d/);
  await expect(card.locator('[data-route-climb-supplies="2"]')).toContainText(T('Fountains and bike shops at the foot and at the top show here once «Water and bike workshops on the way» (under the climbs) has been loaded.'));

  // after the search the first climb names the fountain at its foot
  await rc.locator('[data-route-pois]').getByRole('button', { name: T('Search fountains and workshops') }).click();
  await expect(rc.locator('[data-route-pois] .rp-list li')).toHaveCount(2);
  await tap(rows.first().locator('[data-route-climb-open]'), info);
  const one = rc.locator('[data-route-climb-card="1"]');
  await expect(one).toBeVisible();
  await expect(one.locator('[data-route-climb-supplies="1"]')).toContainText('test_data_gtp_ Dorfbrunnen');
  await expect(one.locator('[data-route-climb-supplies="1"]')).toContainText('Am Fuss');

  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  expect(errors).toEqual([]);
});
