// Bereich: Touren
// «Route ändern» (Noah «1 2 4 5» 16.12.2026, Idee 2): tap the map, the router plans the way over the place, the trip takes the new route.
// Invented trip; brouter.de is mocked (the answer is the three points asked for).
import { test, expect } from './clock.js';
import FIRST200 from '../../src/lib/vorschlaege/data/netz.js';
import { ready } from './settle.js';

const SRC = FIRST200.find((x) => x.km >= 20 && x.km <= 60 && x.line.length > 40);
const LINE = SRC.line;
const PROFILE = SRC.ele.map((m, i) => [Math.round((i * SRC.km * 100) / (SRC.ele.length - 1)) / 100, m]);
const TRIP = {
  id: 'aendern-trip-1',
  name: 'Beispielrunde',
  title: 'Beispielrunde',
  domain: 'bike',
  status: 'planned',
  startDate: '2099-01-01',
  days: 1,
  route: { name: 'Beispielrunde', km: SRC.km, gainM: SRC.up, lossM: SRC.down, line: LINE, profile: PROFILE, start: { lat: LINE[0][0], lon: LINE[0][1] }, end: { lat: LINE.at(-1)[0], lon: LINE.at(-1)[1] }, file: 'beispiel.gpx' },
};

const idb = (page, fn, arg) =>
  page.evaluate(
    async ({ fn, arg }) => {
      const db = await new Promise((res, rej) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      });
      const out = await new Function('db', 'arg', `return (${fn})(db, arg)`)(db, arg);
      db.close();
      return out;
    },
    { fn: fn.toString(), arg },
  );

test('Change the route: a tapped place, the way over it, the trip takes it', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  let asked = [];
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)(?!brouter\.de)/, (r) => r.abort());
  await context.route(/brouter\.de/, (r) => {
    const url = new URL(r.request().url());
    asked.push(url.searchParams.get('lonlats'));
    const pts = url.searchParams.get('lonlats').split('|').map((s) => s.split(',').map(Number));
    // a little detour: the three points with heights
    return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ features: [{ geometry: { coordinates: pts.map(([lon, lat], i) => [lon, lat, 900 + i * 20]) }, properties: { 'track-length': 6000, 'filtered ascend': 120, 'total-time': 1500 } }] }) });
  });
  await page.goto('./#/');
  await ready(page);
  await idb(page, (db, trip) => new Promise((res, rej) => { const tx = db.transaction('trips', 'readwrite'); tx.objectStore('trips').put(trip); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }), TRIP);
  await page.evaluate(() => localStorage.setItem('pack.currentTrip', 'aendern-trip-1'));
  await page.goto('./#/pack');
  await page.reload();
  const open = page.locator('[data-route-aendern-open]');
  await expect(open).toBeVisible();
  await open.click();
  const dlg = page.locator('[data-route-aendern]');
  await expect(dlg).toBeVisible();
  await expect(dlg.locator('[data-ra-hint]')).toBeVisible();
  const map = dlg.locator('[data-ra-map]');
  await expect(map.locator('svg').first()).toBeVisible();
  // tap a place beside the route (the corner of the map is never on the line)
  const box = await map.boundingBox();
  await page.mouse.click(box.x + box.width * 0.12, box.y + box.height * 0.2);
  await expect(dlg.locator('[data-ra-plan], [data-ra-problem]').first()).toBeVisible();
  await dlg.locator('[data-ra-plan]').click();
  await expect(dlg.locator('[data-ra-result]')).toContainText(/km \(/);
  expect(asked.length).toBe(1);
  expect(asked[0].split('|')).toHaveLength(3);
  const via = asked[0].split('|')[1].split(',').map(Number); // lon, lat
  await dlg.locator('[data-ra-take]').click();
  await expect(dlg.locator('[data-ra-applied]')).toBeVisible();
  const kept = await idb(page, (db, id) => new Promise((res, rej) => { const r = db.transaction('trips').objectStore('trips').get(id); r.onsuccess = () => res(r.result.route); r.onerror = () => rej(r.error); }), TRIP.id);
  expect(kept.line.some((p) => Math.abs(p[0] - via[1]) < 2e-4 && Math.abs(p[1] - via[0]) < 2e-4)).toBe(true);
  expect(kept.name).toBe('Beispielrunde');
  expect(kept.file).toBe('beispiel.gpx');
  expect(errors).toEqual([]);
});
