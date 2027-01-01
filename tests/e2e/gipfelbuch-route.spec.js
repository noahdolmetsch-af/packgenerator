// Bereich: Gipfelbuch und Rückblick
// «Offene Orte auf der geplanten Route» (Noah «alles umsetzen» 01.01.2027, Idee a): under the map of a planned tour one line names the
// places of a collection the route passes and the summit book does not have; a place the book has is left out; a tour that is over
// and a route without a gap show no line. Real passes (Furka, Grimsel), fictional tour, German.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { TODAY, D0, addDays, put } from './aktiv-fixture.js';

const T = (en, vars) => {
  const s = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};

async function open(page, context, hash) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    localStorage.setItem('lang', 'de');
    localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`./${hash}`);
  return errors;
}

// a line over the Grimselpass (46.5611, 8.3381) and the Furkapass (46.5726, 8.4153), on the road
const LINE = [[46.56, 8.25], [46.5611, 8.3381], [46.565, 8.38], [46.5726, 8.4153], [46.58, 8.5]];
const trip = (id, startDate, days, line) => ({ id, title: `Test Route ${id}`, domain: 'bikepacking', startDate, days, status: 'planned', entries: [], ready: [], route: { km: 60, line } });

test('Gipfelbuch route: a planned tour names the passes on its route that the book does not have', async ({ page, context }, info) => {
  const errors = await open(page, context, '#/flow/gipfelbuch');
  await expect(page.locator('main')).toBeVisible();
  const book = { places: [{ id: 'gbp_g', name: 'Grimselpass', sport: 'bike', ele: 2164, lat: 46.5611, lon: 8.3381, label: '', note: '', createdAt: '2020-01-01T10:00:00.000Z' }], visits: [{ id: 'gbv_g', placeId: 'gbp_g', day: addDays(TODAY, -300), ref: 'hand', hm: null }], dismissed: [] };
  await put(page, {
    settings: [{ key: 'gipfelbuch', value: book }],
    trips: [trip('test_data_rg1', addDays(TODAY, 12), 1, LINE), trip('test_data_rg2', addDays(TODAY, 14), 1, [[46.0, 7.0], [46.05, 7.1]]), trip('test_data_rg3', addDays(TODAY, -9), 1, LINE)],
  });
  await page.goto(`./#/tour/${encodeURIComponent('t:test_data_rg1')}`);
  await page.reload();
  const line = page.locator('[data-route-gaps]');
  // Grimselpass is in the book, Furkapass is not
  await expect(line).toContainText('Furkapass');
  await expect(line).not.toContainText('Grimselpass');
  await expect(line).toContainText(T('{n} place on this route is missing in «{coll}»: {names}.', { n: 1, coll: T('Passes over 2000 m'), names: 'Furkapass' }));
  await expect(line.locator('[data-route-gaps-link]')).toHaveAttribute('href', '#/flow/gipfelbuch?view=colls');
  const w = page.viewportSize().width;
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);

  // a route far from every place: no line
  await page.goto(`./#/tour/${encodeURIComponent('t:test_data_rg2')}`);
  await expect(page.locator('main').getByRole('heading', { level: 1 }).first()).toBeVisible();
  await expect(page.locator('[data-route-gaps]')).toHaveCount(0);

  // the tour is over: no line
  await page.goto(`./#/tour/${encodeURIComponent('t:test_data_rg3')}`);
  await expect(page.locator('main').getByRole('heading', { level: 1 }).first()).toBeVisible();
  await expect(page.locator('[data-route-gaps]')).toHaveCount(0);
  expect(errors).toEqual([]);
  void info;
});
