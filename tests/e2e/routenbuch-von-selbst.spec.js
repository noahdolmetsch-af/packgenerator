// Bereich: Rennen
// The route book makes itself when a route is loaded (Noah 20.12.2026 «ja»): in the window New race and under Prepare.
// Made-up route file near 47.55 N 9.55 E and made-up places; Overpass is answered by the test. German UI.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';

const element = (id, lat, lon, tags) => ({ type: 'node', id, lat, lon, tags });
const PLACES = [
  element(1, 47.551, 9.551, { shop: 'bakery', name: 'Bäckerei Erfunden' }),
  element(2, 47.552, 9.552, { amenity: 'drinking_water' }),
];
// about 30 km to the south-west with a hill in the middle
function gpx(n = 40) {
  const pts = Array.from({ length: n }, (_, i) => {
    const lat = 47.55 - i * 0.005;
    const lon = 9.55 - i * 0.005 + (i % 2) * 0.003; // a zigzag, so the line keeps its points
    const ele = 400 + Math.round(300 * Math.sin((i / (n - 1)) * Math.PI));
    return `<trkpt lat="${lat.toFixed(5)}" lon="${lon.toFixed(5)}"><ele>${ele}</ele></trkpt>`;
  }).join('');
  return Buffer.from(`<?xml version="1.0"?><gpx version="1.1" creator="test"><trk><name>Erfunden</name><trkseg>${pts}</trkseg></trk></gpx>`);
}
const FILE = { name: 'test_data_erfunden_sektor_1.gpx', mimeType: 'application/gpx+xml', buffer: gpx() };

test('New race with its route: the route book makes itself', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info);
  await context.route(/overpass/, (r) => r.fulfill({ json: { elements: PLACES } }));
  await page.goto('./#/race');
  await page.locator('[data-race-new]').click();
  await page.locator('[data-race-title]').fill('Erfundenes Rennen');
  await page.locator('[data-race-new-route] input').setInputFiles(FILE);
  await expect(page.locator('[data-race-new-files]')).toContainText('test_data_erfunden_sektor_1.gpx');
  await page.locator('[data-sheet-save]').click();
  await expect(page).toHaveURL(/#\/race\/[^/]+/);
  const id = page.url().split('#/race/')[1].split('/')[0];
  await page.goto(`./#/race/${id}/routenbuch`);
  await expect(page.locator('[data-bk-page]')).toBeVisible();
  await expect(page.locator('[data-bk-sec="food"]')).toContainText('Bäckerei Erfunden', { timeout: 30_000 });
  expect(errors).toEqual([]);
});

test('Loading a route under Prepare makes the route book and says so', async ({ page, context }, info) => {
  await openHome(page, context, info);
  await context.route(/overpass/, (r) => r.fulfill({ json: { elements: PLACES } }));
  await page.goto('./#/race');
  await page.locator('[data-race-new]').click();
  await page.locator('[data-race-title]').fill('Zweites Rennen');
  await page.locator('[data-sheet-save]').click();
  await expect(page).toHaveURL(/#\/race\/[^/]+/);
  const id = page.url().split('#/race/')[1].split('/')[0];
  await page.goto(`./#/race/${id}/prepare`);
  await page.locator('[data-race-route-file] input').setInputFiles(FILE);
  await expect(page.locator('[data-race-book-auto]')).toBeVisible();
  await expect(page.locator('[data-race-book-auto]')).toContainText('Das Routenbuch ist aus dieser Strecke gebaut', { timeout: 30_000 });
  await page.locator('[data-race-book-auto] a').click();
  await expect(page.locator('[data-bk-page]')).toBeVisible();
});
