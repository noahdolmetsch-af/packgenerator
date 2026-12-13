// Bereich: Heute
// «Das brauchst du heute» (Noah «1-5a» 13.12.2026, Idee 6): bei Regen im heutigen Wetter steht unter «Heute abhaken» der Chip Regenjacke; Tipp öffnet «Was ziehe ich an?». Erfundene Daten (Gesamttest).
import { test, expect } from './clock.js';
import { start } from './gesamttest/lib.js';
import { settle } from './settle.js';

// the saved home forecast (and a home place) become a rainy one (all hours 85 %), so the strip has a reason to appear
const RAINY = `(async () => {
  const d = await new Promise((res, rej) => { const r = indexedDB.open('pack-generator'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const get = (tx, name, key) => new Promise((res) => { const q = tx.objectStore(name).get(key); q.onsuccess = () => res(q.result); });
  const tx = d.transaction(['settings', 'meta'], 'readwrite');
  let place = (await get(tx, 'settings', 'homePlace'))?.value;
  if (!place) { place = { name: 'Bern', lat: 46.95, lon: 7.45 }; tx.objectStore('settings').put({ key: 'homePlace', value: place }); }
  const days = [];
  for (let n = 0; n < 10; n++) {
    const dt = new Date(Date.now() + n * 864e5);
    const date = dt.toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });
    days.push({ date, min: 6, max: 11, rainMm: 6, rainPct: 90, hourly: { t: Array(24).fill(8), p: Array(24).fill(85) } });
  }
  tx.objectStore('meta').put({ key: 'homeForecast', fetchedAt: new Date().toISOString(), place: { name: place.name, lat: place.lat, lon: place.lon }, days });
  await new Promise((res) => (tx.oncomplete = res));
  return true;
})()`;

test('Heute: bei Regen steht der Streifen Das brauchst du heute mit der Regenjacke', async ({ page, context }, info) => {
  test.setTimeout(150_000);
  await start(page, context, info);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./#/');
  await page.locator('main').waitFor();
  await settle(page);
  expect(await page.evaluate(RAINY)).toBe(true);
  await page.reload();
  await page.locator('main').waitFor();
  await settle(page);
  const strip = page.locator('[data-brauchst]');
  await expect(strip.locator('[data-brauchst-chip="rain"]')).toBeVisible();
  expect(await strip.locator('[data-brauchst-chip]').count()).toBeLessThanOrEqual(3);
  await strip.locator('[data-brauchst-chip="rain"]').click();
  await expect(page.locator('dialog.wear')).toBeVisible();
});
