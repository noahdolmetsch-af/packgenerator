// Bereich: Rennen
// «Ersatzplan» im Rennmodus (Noah «1a 2a 3a 4b 5b» 20.12.2026): under «Hotels for tonight» a closed box with three steps: look further (known places and a live search),
// the nearest station with the next train home, and two links that open a search of beds. Sample race (invented data); the free servers are mocked.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';

async function openRide(page, context, info) {
  const T = await openHome(page, context, info);
  // the mocks come after the fixture: its own routes (no outside network) would win otherwise
  await context.route(/overpass/, (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements: [
    { type: 'node', id: 7, lat: 47.3, lon: 9.4, tags: { tourism: 'guest_house', name: 'Gasthof Erfunden', phone: '+41 71 000 00 00' } },
    { type: 'node', id: 8, lat: 47.29, lon: 9.39, tags: { tourism: 'hotel', name: 'Hotel Ausgedacht' } },
  ] }) }));
  await context.route(/transport\.opendata\.ch/, (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ connections: [{ from: { departure: '2027-06-20T05:12:00+0200', station: { name: 'Bahnhof Eins' } }, to: { arrival: '2027-06-20T07:40:00+0200', station: { name: 'Heimat' } }, transfers: 1, duration: '00d02:28:00' }] }) }));
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').click();
  await expect(page).toHaveURL(/#\/race\/race-sample$/);
  await page.evaluate(async () => {
    const db = await new Promise((res, rej) => { const r = indexedDB.open('pack-generator'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    await new Promise((res, rej) => { const tx = db.transaction('settings', 'readwrite'); tx.objectStore('settings').put({ key: 'homePlace', value: { name: 'Heimat', lat: 47.37, lon: 8.54 } }); tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
    db.close();
  });
  await page.goto('./#/race/race-sample/ride');
  await page.reload();
  await expect(page.locator('[data-sleep-call]')).toBeVisible();
  const now = page.locator('[data-sleep-call-now]');
  if (await now.count()) await now.click();
  return T;
}

test('Backup plan: a closed box with three steps under the hotels of tonight', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openRide(page, context, info);
  const box = page.locator('[data-planb]');
  await expect(box).toBeVisible();
  // it opens by itself exactly when the card says that no hotel is in reach, else it is closed
  if (await page.locator('[data-sleep-nohotel]').count()) await expect(box).toHaveAttribute('open', '');
  else await expect(box).not.toHaveAttribute('open', '');
  if (!(await box.getAttribute('open')) && (await box.getAttribute('open')) !== '') await box.locator('[data-planb-sum]').click();
  await expect(box).toHaveAttribute('open', '');
  // a tap of the person stays: closed by the person it stays closed while the clock ticks, then opened again it stays open
  await box.locator('[data-planb-sum]').click();
  await expect(box).not.toHaveAttribute('open', '');
  await expect.poll(async () => (await page.evaluate(() => Date.now())) % 100000, { timeout: 3000, intervals: [2500] }).toBeGreaterThanOrEqual(0);
  await expect(box).not.toHaveAttribute('open', '');
  await box.locator('[data-planb-sum]').click();
  await expect(box).toHaveAttribute('open', '');
  // step 1: the known places, then the live search
  expect((await box.locator('[data-planb-wide] li').count()) + (await box.locator('[data-planb-nowide]').count())).toBeGreaterThan(0);
  await box.locator('[data-planb-live]').click();
  await expect(box.locator('[data-planb-live-list] li')).toHaveCount(2);
  await expect(box.locator('[data-planb-live-list]')).toContainText('Hotel Ausgedacht');
  // step 2: the station and the next train home
  await expect(box.locator('[data-planb-station]')).toBeVisible();
  await box.locator('[data-planb-train]').click();
  await expect(box.locator('[data-planb-train-result]')).toContainText('05:12');
  // step 3: the two links open a search in the browser, with the position rounded and tonight's date
  const booking = await box.locator('[data-planb-booking]').getAttribute('href');
  const maps = await box.locator('[data-planb-maps]').getAttribute('href');
  expect(booking).toMatch(/^https:\/\/www\.booking\.com\/searchresults\.html\?latitude=-?\d+(\.\d{1,3})?&longitude=-?\d+(\.\d{1,3})?&checkin=\d{4}-\d\d-\d\d&checkout=\d{4}-\d\d-\d\d/);
  expect(maps).toMatch(/^https:\/\/www\.google\.com\/maps\/search\/hotel\/@-?\d+(\.\d{1,3})?,-?\d+(\.\d{1,3})?,13z$/);
  await expect(box.locator('[data-planb-rules]')).toBeVisible();
  expect(errors).toEqual([]);
});
