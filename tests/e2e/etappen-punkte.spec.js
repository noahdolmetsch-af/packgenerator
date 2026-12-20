// Bereich: Touren
// Etappen-Karte: nights and beds as dots you can tap, and about when each day ends (Noah «ja» 20.12.2026). Invented trip; the free map servers are mocked.
import { test, expect } from './clock.js';
import FIRST200 from '../../src/lib/vorschlaege/data/netz.js';
import { ready } from './settle.js';

const SRC = FIRST200.find((x) => x.km >= 40 && x.km <= 90 && x.line.length > 40);
const LINE = SRC.line;
const PROFILE = SRC.ele.map((m, i) => [Math.round((i * SRC.km * 100) / (SRC.ele.length - 1)) / 100, m]);
const TRIP = {
  id: 'etappen-trip-1',
  name: 'Beispieltour',
  title: 'Beispieltour',
  domain: 'bike',
  status: 'planned',
  startDate: '2099-01-01',
  days: 2,
  route: { name: 'Beispieltour', km: SRC.km, gainM: SRC.up, lossM: SRC.down, line: LINE, profile: PROFILE, start: { lat: LINE[0][0], lon: LINE[0][1] }, end: { lat: LINE.at(-1)[0], lon: LINE.at(-1)[1] }, file: 'beispiel.gpx' },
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

async function open(page, context, errors) {
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());
  await page.goto('./#/');
  await ready(page);
  await idb(page, (db, trip) => new Promise((res, rej) => { const tx = db.transaction('trips', 'readwrite'); tx.objectStore('trips').put(trip); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }), TRIP);
  await page.evaluate(() => localStorage.setItem('pack.currentTrip', 'etappen-trip-1'));
  await page.goto('./#/pack');
  await page.reload();
}


test('The big map: a tap on a night opens the planning window at that day', async ({ page, context }) => {
  const errors = [];
  await open(page, context, errors);
  await page.locator('[data-route-map-big]').click();
  const big = page.locator('[data-karte-gross]');
  await expect(big).toBeVisible();
  const dot = big.locator('button.dot.night');
  await expect(dot).toHaveCount(1);
  await expect(dot).toHaveText('N1');
  await expect(big.locator('[data-kg-night="1"]')).toBeVisible(); // the same night as a button with its km
  await dot.click();
  await expect(big).toBeHidden();
  const win = page.locator('[data-etappen-fenster]');
  await expect(win).toBeVisible();
  await expect(win.locator('[data-etf-day="1"]')).toHaveClass(/lit/);
  expect(errors).toEqual([]);
});

test('The window: about when each day ends, nights and beds are dots on its map', async ({ page, context }) => {
  const errors = [];
  await open(page, context, errors);
  await context.route(/overpass/, (r) => {
    const q = decodeURIComponent(r.request().postData() ?? r.request().url());
    const at = [...q.matchAll(/around:\d+,(-?[\d.]+),(-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
    const els = at.map(([lat, lon], i) => ({ type: 'node', id: 100 + i, lat: lat + 0.003, lon, tags: { tourism: 'hotel', name: `Hotel Fiktiv ${i + 1}` } }));
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements: els }) });
  });
  await page.locator('[data-stages-plan]').click();
  const win = page.locator('[data-etappen-fenster]');
  await expect(win).toBeVisible();
  await win.locator('[data-etf-plus]').click(); // three days
  await expect(win.locator('[data-etf-day]')).toHaveCount(3);
  // arrival: a clock time on every day, and it moves with the start
  const arrive = (n) => win.locator(`[data-etf-day="${n}"] .dh .num`);
  await expect(arrive(1)).toContainText(/\d\d:\d\d/);
  const timeOf = async (n) => ((await arrive(n).innerText()).match(/(\d\d):(\d\d)\s*$/) ?? []).slice(1).map(Number);
  const [h8] = await timeOf(1);
  await win.locator('[data-etf-start]').fill('06:00');
  await expect.poll(async () => (await timeOf(1))[0]).toBe(h8 - 2);
  await expect(win.locator('[data-etf-arrive]')).toBeVisible();
  // the nights are dots on the map, a tap shows the day
  await expect(win.locator('[data-etf-map] button.dot.night')).toHaveCount(2);
  await win.locator('[data-etf-map] button.dot.night').nth(1).click();
  await expect(win.locator('[data-etf-day="2"]')).toHaveClass(/lit/);
  // the beds after the search: dots as well; a tap on a bed dot chooses it
  await expect(win.locator('[data-etf-map] button.dot.bed')).toHaveCount(0);
  await win.locator('[data-etf-search]').click();
  await expect(win.locator('[data-etf-beds="1"] [data-etf-bed]').first()).toBeVisible();
  expect(await win.locator('[data-etf-map] button.dot.bed').count()).toBeGreaterThan(0);
  const bedDot = win.locator('[data-etf-map] button.dot.bed').first();
  const label = await bedDot.getAttribute('aria-label');
  const name = label.replace(/^[^:]*:\s*/, '').trim();
  await bedDot.click();
  await expect(win.locator('[data-etf-bed][aria-pressed="true"]').first()).toContainText(name);
  await expect(win.locator('[data-etf-map] button.dot.bed.on')).toHaveCount(1);
  expect(errors).toEqual([]);
});
