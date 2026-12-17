// Bereich: Touren
// «Meine Route wie ein Vorschlag» (Noah «1 2 4 5» 16.12.2026, Idee 1): the route of a trip opens on the page of a suggestion
// (weather, places to eat, ground and technique from OpenStreetMap). Invented trip, invented Overpass and forecast answers.
import { test, expect } from './clock.js';
import FIRST200 from '../../src/lib/vorschlaege/data/netz.js';
import { addDays } from '../../src/lib/vorschlaege/wetter.js';
import { ready } from './settle.js';

const SRC = FIRST200.find((x) => x.km >= 20 && x.km <= 60 && x.line.length > 40);
const LINE = SRC.line;
const PROFILE = SRC.ele.map((m, i) => [Math.round((i * SRC.km * 100) / (SRC.ele.length - 1)) / 100, m]);
const TRIP = {
  id: 'eigene-trip-1',
  name: 'Beispielrunde',
  title: 'Beispielrunde',
  domain: 'bike',
  status: 'planned',
  startDate: '2099-01-01',
  days: 1,
  route: { name: 'Beispielrunde', km: SRC.km, gainM: SRC.up, lossM: SRC.down, line: LINE, profile: PROFILE, start: { lat: LINE[0][0], lon: LINE[0][1] }, end: { lat: LINE.at(-1)[0], lon: LINE.at(-1)[1] }, file: 'beispiel.gpx' },
};

const put = (page, rows) =>
  page.evaluate(async (rows) => {
    const db = await new Promise((res, rej) => {
      const r = indexedDB.open('pack-generator');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    await new Promise((res, rej) => {
      const tx = db.transaction(Object.keys(rows), 'readwrite');
      for (const [t, list] of Object.entries(rows)) for (const x of list) tx.objectStore(t).put(x);
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
    db.close();
  }, rows);

test('Own route: the page of a suggestion with ground from OpenStreetMap, and the way back to the trip', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/');
  const today = await page.evaluate(() => new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Zurich' }));
  const times = Array.from({ length: 19 }, (_, i) => addDays(today, i - 2));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)(?!api\.open-meteo\.com\/v1\/forecast)/, (r) => r.abort());
  await context.route(/api\.open-meteo\.com\/v1\/forecast/, (route) => {
    const q = new URL(route.request().url()).searchParams;
    if (q.get('hourly')) return route.abort();
    const n = q.get('latitude').split(',').length;
    const place = () => ({ elevation: 400, daily: { time: times, weather_code: times.map(() => 3), temperature_2m_max: times.map(() => 18), temperature_2m_min: times.map(() => 9), precipitation_sum: times.map(() => 0), precipitation_probability_max: times.map(() => 10), wind_gusts_10m_max: times.map(() => 20), snowfall_sum: times.map(() => 0) } });
    return route.fulfill({ json: Array.from({ length: n }, () => place()) });
  });
  let asked = 0;
  await page.route(/overpass/, (route) => {
    asked++;
    const q = decodeURIComponent(route.request().postData() ?? '');
    if (q.includes('["highway"]')) {
      // one way along the whole line: a path with mtb:scale 2
      const geometry = LINE.map(([lat, lon]) => ({ lat, lon }));
      return route.fulfill({ json: { elements: [{ type: 'way', id: 1, tags: { highway: 'path', 'mtb:scale': '2' }, geometry }] } });
    }
    if (q.includes('"cafe"')) {
      const mid = LINE[Math.floor(LINE.length / 2)];
      return route.fulfill({ json: { elements: [{ type: 'node', id: 7, lat: mid[0], lon: mid[1], tags: { amenity: 'cafe', name: 'Café Beispiel' } }] } });
    }
    return route.fulfill({ json: { elements: [] } });
  });
  await put(page, { trips: [TRIP] });
  await page.goto(`./#/trips/vorschlaege/own-${TRIP.id}`);
  await page.reload();
  await ready(page);

  await expect(page.locator('h1').first()).toContainText('Beispielrunde');
  await expect(page.locator('[data-vs-facts]')).toBeVisible();
  await expect(page.locator('[data-vs-einkehr]')).toBeVisible();
  await expect(page.locator('[data-vs-technik]')).toBeVisible();
  // the ground comes from OpenStreetMap: the share of single trail shows when the answer is there
  await expect(page.locator('[data-vs-facts]')).toContainText('Singletrail');
  // an own route is not a suggestion: no «keep», «dream», «not for me»
  await expect(page.locator('[data-vs-save]')).toHaveCount(0);
  await expect(page.locator('[data-vs-hide]')).toHaveCount(0);
  await expect(page.locator('[data-vs-dream]')).toHaveCount(0);
  await expect(page.locator('[data-vs-gpx]')).toBeVisible();
  expect(asked).toBeGreaterThan(0);
  // «An den Edge schicken» (Idee 5): the whole route as a FIT course with the café as a course point
  await expect(page.locator('[data-edge-course-save]')).toBeVisible();
  const dl = page.waitForEvent('download');
  await page.locator('[data-edge-course-save]').click();
  expect((await dl).suggestedFilename()).toMatch(/\.fit$/);

  await page.locator('[data-vs-own-trip]:visible').first().click();
  await expect(page).toHaveURL(/#\/pack/);

  // the link under the route of the trip
  await expect(page.locator('[data-route-own]')).toHaveAttribute('href', `#/trips/vorschlaege/own-${TRIP.id}`);
  expect(errors).toEqual([]);
});
