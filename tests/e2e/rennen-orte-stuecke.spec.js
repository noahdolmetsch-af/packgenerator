// Bereich: Rennen
// «Versorgung an der Strecke» in Stücken (Noah 29.12.2026 «3a»): Rennen › Strecke fragt die Orte Stück für Stück. Ein Stück ohne Antwort
// ist eine Lücke, die Seite sagt, wie viele km fehlen, und «Nochmals suchen» fragt nur dieses Stück. Erfundene Strecke und Orte; Overpass
// wird vom Test beantwortet.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';

const element = (id, lat, lon, tags) => ({ type: 'node', id, lat, lon, tags });
const FIRST = [element(1, 47.5505, 9.5505, { shop: 'bakery', name: 'Bäckerei Erfunden' })];
const SECOND = [element(2, 47.4105, 9.4105, { amenity: 'fuel', name: 'Tankstelle Erfunden', opening_hours: '24/7' })];

// about 30 km to the south-west
function gpx(n = 80) {
  const pts = Array.from({ length: n }, (_, i) => {
    const lat = 47.55 - i * 0.0025;
    const lon = 9.55 - i * 0.0025 + (i % 2) * 0.0015;
    return `<trkpt lat="${lat.toFixed(5)}" lon="${lon.toFixed(5)}"><ele>${400 + (i % 7)}</ele></trkpt>`;
  }).join('');
  return Buffer.from(`<?xml version="1.0"?><gpx version="1.1" creator="test"><trk><name>Erfunden</name><trkseg>${pts}</trkseg></trk></gpx>`);
}
const FILE = { name: 'test_data_erfunden_stuecke.gpx', mimeType: 'application/gpx+xml', buffer: gpx() };

/** The first latitude of the question: tells the first piece (north) from the second (south). */
const firstLat = (body) => Number(/around:\d+,(-?\d+\.\d+),/.exec(decodeURIComponent(body ?? ''))?.[1]);

test('Race route: a piece without an answer is a hole, Search again asks only that piece', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info);
  let southAnswers = false;
  const asked = [];
  await context.route(/overpass/, (r) => {
    const lat = firstLat(r.request().postData());
    const north = lat > 47.45;
    asked.push(north ? 'north' : 'south');
    if (north) return r.fulfill({ json: { elements: FIRST } });
    return southAnswers ? r.fulfill({ json: { elements: SECOND } }) : r.fulfill({ status: 504, body: 'busy' });
  });
  await page.goto('./#/race');
  await page.locator('[data-race-new]').click();
  await page.locator('[data-race-title]').fill('Erfundenes Rennen');
  await page.locator('[data-race-new-route] input').setInputFiles(FILE);
  await page.locator('[data-sheet-save]').click();
  await expect(page).toHaveURL(/#\/race\/[^/]+/);
  const id = page.url().split('#/race/')[1].split('/')[0];
  await page.goto(`./#/race/${id}/route`);
  await expect(page.locator('[data-race-load-pois]')).toBeVisible();

  // the first piece answers, the second does not: the place of the first is there, the hole is named in km
  await page.locator('[data-race-load-pois]').click();
  await expect(page.locator('[data-race-holes]')).toContainText('km der Strecke hat der Kartendienst nicht geantwortet', { timeout: 40_000 });
  await expect(page.locator('[data-race-food-kind]').first()).toBeVisible();
  await expect(page.locator('main')).toContainText('Bäckerei Erfunden');
  await expect(page.locator('main')).not.toContainText('Tankstelle Erfunden');

  // «Nochmals suchen»: only the south asks again, the hole goes, the north place stays
  asked.length = 0;
  southAnswers = true;
  await page.locator('[data-race-holes-again]').click();
  await expect(page.locator('[data-race-holes]')).toHaveCount(0, { timeout: 40_000 });
  await expect(page.locator('main')).toContainText('Tankstelle Erfunden');
  await expect(page.locator('main')).toContainText('Bäckerei Erfunden');
  expect(asked.every((a) => a === 'south')).toBe(true);
  expect(errors).toEqual([]);
});
