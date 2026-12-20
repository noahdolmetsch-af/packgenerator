// Bereich: Touren
// «Einkehr entlang der ganzen Strecke», Schritt 3 (Noah «4a» 20.12.2026): dieselbe Verteilung auch im Fenster «Als Fahrt planen»
// («Wo willst du einkehren?») und unter «Entlang der Strecke» beim Rennen: die kurze Liste zeigt Orte über die ganze Strecke,
// nicht nur die ersten nach km. Overpass und die Orte des Beispielrennens sind erfunden.
import { test, expect } from './clock.js';
import FIRST200 from '../../src/lib/vorschlaege/data/netz.js';
import { fileURLToPath } from 'node:url';
import { ready, settle, importAndSettle } from './settle.js';

const FIX = fileURLToPath(new URL('../fixtures/gesamttest/test_data_gtp_daten.json', import.meta.url));

const TOUR = FIRST200.find((x) => x.km >= 35 && x.km <= 60 && x.line.length > 60 && !x.days && x.et > 0);
const at = (f) => TOUR.line[Math.round((TOUR.line.length - 1) * f)];

test('Plan as a trip: the places to tick are spread over the whole tour, show all opens the rest', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  // made-up data with a bike: the window «Plan as a trip» needs one
  await page.goto('./');
  await importAndSettle(page, FIX);
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  // 30 restaurants, one every thirtieth of the line: the first eight would all lie in the first quarter
  const els = Array.from({ length: 30 }, (_, i) => {
    const p = at(0.02 + (i / 30) * 0.96);
    return { type: 'node', id: 500 + i, lat: p[0], lon: p[1], tags: { amenity: 'restaurant', name: `Beiz ${String(i + 1).padStart(2, '0')}` } };
  });
  await context.route(/overpass/, (r) => {
    if (!(r.request().postData() ?? '').includes('alpine_hut')) return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements: [] }) });
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements: els }) });
  });
  await page.goto(`./#/trips/vorschlaege/${TOUR.id}`);
  await ready(page);
  await expect(page.locator('[data-vs-einkehr] [data-vs-ek-stop]').first()).toBeVisible();
  await page.locator('[data-vs-plan]:visible').first().click();
  const sheet = page.locator('dialog.plansheet');
  await expect(sheet).toBeVisible();
  const rows = sheet.locator('[data-pl-stops] [data-ea-place]');
  await expect(rows.first()).toBeAttached();
  const n = await rows.count();
  expect(n).toBeGreaterThanOrEqual(6);
  expect(n).toBeLessThanOrEqual(10);
  const short = await sheet.locator('[data-pl-stops] .nm b').allTextContents();
  // a tick stays where it is, «show all» opens every place the window has for the tour (the ones up to its end)
  await rows.nth(1).check();
  await expect(rows.nth(1)).toBeChecked();
  await sheet.locator('[data-ea-all]').click();
  await expect(sheet.locator('[data-ea-all]')).toHaveText('Weniger zeigen');
  await expect.poll(() => rows.count()).toBeGreaterThanOrEqual(20);
  const all = await sheet.locator('[data-pl-stops] .nm b').allTextContents();
  // the short list reaches the last fifth of the tour, and at least three of its places lie in the second half
  const pos = short.map((x) => all.indexOf(x));
  expect(Math.max(...pos), `${short.join('/')} :: ${all.length}`).toBeGreaterThanOrEqual(Math.floor(all.length * 0.75));
  expect(pos.filter((i) => i >= all.length / 2).length).toBeGreaterThanOrEqual(3);
  expect(errors).toEqual([]);
});

async function keepPlaces(page, id, list) {
  await page.evaluate(([key, data]) => new Promise((done, fail) => {
    const req = indexedDB.open('pack-generator');
    req.onerror = fail;
    req.onsuccess = () => {
      const tx = req.result.transaction('meta', 'readwrite');
      tx.objectStore('meta').put({ key, at: new Date().toISOString(), data });
      tx.oncomplete = () => (req.result.close(), done());
      tx.onerror = () => fail(tx.error);
    };
  }), [`race-poi:${id}`, list]);
}

test('Race along the route: the food list is spread over the whole race, not its first 25 places', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await page.goto('./#/race');
  await ready(page);
  await page.locator('[data-race-sample-open]').click();
  await expect(page.locator('[data-race-sample]')).toBeVisible();
  // 40 shops in the first 20 km, then one shop every 50 km to the end
  const pois = [
    ...Array.from({ length: 40 }, (_, i) => ({ id: `a${i}`, kind: 'shop', sub: 'supermarket', name: `Laden ${i + 1}`, lat: 47.5, lon: 9.5, km: 1 + i * 0.5, offKm: 0.1, hours: '', src: 'osm' })),
    ...Array.from({ length: 19 }, (_, i) => ({ id: `b${i}`, kind: 'shop', sub: 'supermarket', name: `Fern ${i + 1}`, lat: 47.0, lon: 9.0, km: 50 + i * 50, offKm: 0.1, hours: '', src: 'osm' })),
  ];
  await keepPlaces(page, 'race-sample', pois);
  await page.reload();
  await settle(page);
  await page.goto('./#/race/race-sample/route');
  const box = page.locator('[data-race-box="food"]');
  await expect(box).toBeVisible();
  const rows = box.locator('.rc-list .rc-row');
  await expect(rows).toHaveCount(25);
  // the short list reaches far into the race: a place beyond km 500 stands in it
  await expect(box.locator('.rc-list')).toContainText('Fern 19');
  await box.locator('[data-race-food-all]').click();
  await expect.poll(() => rows.count()).toBeGreaterThanOrEqual(59);
  expect(errors).toEqual([]);
});
