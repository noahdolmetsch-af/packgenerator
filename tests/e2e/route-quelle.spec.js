// Bereich: Touren
// «Quelle und Link» of an imported route (Noah 17.12.2026, Baustein E): an own route that came from a Ride with GPS link says so on its page
// and links back; a route without a source shows no such link. Invented trips, every outside address blocked.
import { test, expect } from './clock.js';
import FIRST200 from '../../src/lib/vorschlaege/data/netz.js';
import { ready } from './settle.js';

const SRC = FIRST200.find((x) => x.km >= 20 && x.km <= 60 && x.line.length > 40);
const LINE = SRC.line;
const PROFILE = SRC.ele.map((m, i) => [Math.round((i * SRC.km * 100) / (SRC.ele.length - 1)) / 100, m]);
const TRIP = {
  id: 'quelle-trip-1',
  name: 'Quellrunde',
  title: 'Quellrunde',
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

const WITH = { ...TRIP, route: { ...TRIP.route, name: 'Quellrunde', origin: { name: 'Ride with GPS', url: 'https://ridewithgps.com/routes/12345' } } };
const WITHOUT = { ...TRIP, id: 'quelle-trip-2', title: 'Ohne Quelle', name: 'Ohne Quelle', route: { ...TRIP.route, name: 'Ohne Quelle' } };

test('Own route: the page says where an imported route came from, and links back', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());
  await page.goto('./#/');
  await put(page, { trips: [WITH, WITHOUT] });
  await page.goto(`./#/trips/vorschlaege/own-${WITH.id}`);
  await page.reload();
  await ready(page);
  const link = page.locator('[data-vs-source]');
  await expect(link).toBeVisible();
  await expect(link).toContainText('Quelle: Ride with GPS');
  await expect(link).toHaveAttribute('href', 'https://ridewithgps.com/routes/12345');
  expect(await link.getAttribute('target')).toBe('_blank');
  expect(await link.getAttribute('rel')).toContain('noopener');

  await page.goto(`./#/trips/vorschlaege/own-${WITHOUT.id}`);
  await ready(page);
  await expect(page.locator('[data-vs-gpx]')).toBeVisible();
  await expect(page.locator('[data-vs-source]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
