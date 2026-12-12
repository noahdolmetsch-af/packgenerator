// Bereich: Rennen
// «Routenbuch» (Noah 12.12.2026): the race part with the next food, water and beds by kilometre and the comfort hotels.
// The sample race (made up) with three made-up hotels in the kept list «race-poi:<id>»; German UI. No network.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';
import { settle } from './settle.js';

const HOTELS = [
  { id: 'n1', kind: 'sleep', sub: 'hotel', name: 'Hotel Seeblick', lat: 47.0, lon: 9.4, km: 200, offKm: 0.4, hours: '', phone: '+41 55 000 00 01', stars: 5, spa: true, src: 'osm' },
  { id: 'n2', kind: 'sleep', sub: 'hotel', name: 'Gasthof Krone', lat: 46.9, lon: 9.0, km: 230, offKm: 0.2, hours: '', phone: '+41 55 000 00 02', src: 'osm' },
  { id: 'n3', kind: 'sleep', sub: 'hotel', name: 'Hotel Alpenrose', lat: 46.8, lon: 8.6, km: 260, offKm: 0.3, hours: '', phone: '+41 55 000 00 03', stars: 4, src: 'osm' },
];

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

test('Route book: where am I, next stops and comfort hotels of the sample race', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const T = await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').click();
  await expect(page.locator('[data-race-sample]')).toBeVisible();
  await keepPlaces(page, 'race-sample', HOTELS);
  await page.reload();
  await settle(page);
  await page.goto('./#/race/race-sample/routenbuch');
  await expect(page.locator('h1')).toHaveText(T('Sample race 1000'));
  // the box «Where am I?»: food, water, beds for kilometre 0
  const where = page.locator('[data-rb-km]');
  await expect(where).toBeVisible();
  await expect(page.getByText(T('Food: next 5'))).toBeVisible();
  await expect(page.getByText(T('Water: next 3'))).toBeVisible();
  await expect(page.getByText(T('Beds: next 3'))).toBeVisible();
  // from kilometre 190 the hotel with five stars and spa shows as a comfort hotel of the top step
  await page.locator('input[type="number"]').first().fill('190');
  await page.locator('input[type="number"]').first().blur();
  const comfort = page.locator('li[data-rb-comfort="3"]').first();
  await expect(comfort).toContainText('Hotel Seeblick');
  await expect(comfort).toContainText('★★★★★');
  await expect(page.locator('[data-rb-supply]')).toBeVisible();
  // on the phone nothing runs over the right edge
  if (info.project.name === 'phone') {
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(over).toBeLessThanOrEqual(1);
  }
  expect(errors).toEqual([]);
});
