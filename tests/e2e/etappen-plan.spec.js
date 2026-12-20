// Bereich: Touren
// «Etappen planen» und die grosse Karte (Noah «1-5a» 18.12.2026): the small map of the route opens big, the window plans the days by riding time
// and shows beds at the end of each day; «Plan übernehmen» writes days and stages. Invented trip; the free map servers are mocked.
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

test('The big map: a tap on the small map opens it with zoom, the nights and the way to the stages', async ({ page, context }) => {
  const errors = [];
  await open(page, context, errors);
  const small = page.locator('[data-route-map]');
  await expect(small).toBeVisible();
  await page.locator('[data-route-map-big]').click();
  const big = page.locator('[data-karte-gross]');
  await expect(big).toBeVisible();
  await expect(big.locator('[data-kg-map] svg.over')).toBeVisible();
  await expect(big.locator('[data-tour-fit]')).toBeVisible(); // «whole tour», the zoom buttons of the map
  await expect(big.locator('button.dot.night')).toHaveCount(1); // two days: one night, a dark dot N1 (a tap on it: tests/e2e/etappen-punkte.spec.js)
  const dayLines = await big.locator('[data-kg-map] path.line').count();
  expect(dayLines).toBe(2); // one coloured line per day
  await big.locator('[data-kg-map] .ctl button').first().click(); // «+»: zooming works and does not break the map
  await expect(big.locator('[data-kg-map] svg.over')).toBeVisible();
  await big.locator('[data-kg-close]').click();
  await expect(big).toBeHidden();
  // a tap on the map itself opens it as well
  await small.click({ position: { x: 10, y: 10 } });
  await expect(page.locator('[data-karte-gross]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Plan the stages: days by riding time, beds at the end of the day, the plan is stored', async ({ page, context }) => {
  const errors = [];
  await open(page, context, errors);
  await context.route(/overpass/, (r) => {
    // one hotel at each place the app asks about (the query names the points as around:3000,lat,lon)
    const q = decodeURIComponent(r.request().postData() ?? r.request().url());
    const at = [...q.matchAll(/around:\d+,(-?[\d.]+),(-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
    const els = at.map(([lat, lon], i) => ({ type: 'node', id: 100 + i, lat: lat + 0.003, lon, tags: { tourism: 'hotel', name: `Hotel Fiktiv ${i + 1}`, phone: '+41 71 000 00 0' + i } }));
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements: els }) });
  });
  await page.locator('[data-stages-plan]').click();
  const win = page.locator('[data-etappen-fenster]');
  await expect(win).toBeVisible();
  await expect(win.locator('[data-etf-n]')).toHaveText('2');
  await expect(win.locator('[data-etf-day]')).toHaveCount(2);
  const km1 = await win.locator('[data-etf-day="1"] .dh .num').innerText();
  expect(km1).toMatch(/km/);
  await expect(win.locator('[data-etf-apply]')).toBeEnabled(); // an even split is not a plan of the person yet: the suggestion can be used
  // three days
  await win.locator('[data-etf-plus]').click();
  await expect(win.locator('[data-etf-n]')).toHaveText('3');
  await expect(win.locator('[data-etf-day]')).toHaveCount(3);
  await expect(win.locator('[data-etf-map] svg.over')).toBeVisible();
  // beds only after a tap
  await expect(win.locator('[data-etf-beds]')).toHaveCount(0);
  await win.locator('[data-etf-search]').click();
  await expect(win.locator('[data-etf-beds="1"] [data-etf-bed]').first()).toBeVisible();
  await expect(win.locator('[data-etf-beds="2"] [data-etf-bed]').first()).toBeVisible();
  const bed = win.locator('[data-etf-beds="1"] [data-etf-bed]').first();
  const name = (await bed.locator('b').innerText()).trim();
  await bed.click();
  await expect(win.locator('[data-etf-day="1"] .night')).toContainText(name);
  // changing the days asks for a new search instead of showing places of the old ends
  await win.locator('[data-etf-minus]').click();
  await expect(win.locator('[data-etf-beds]')).toHaveCount(0);
  await win.locator('[data-etf-plus]').click();
  await win.locator('[data-etf-apply]').click();
  await expect(win).toBeHidden();
  const kept = await idb(page, (db, id) => new Promise((res, rej) => { const r = db.transaction('trips').objectStore('trips').get(id); r.onsuccess = () => res({ days: r.result.days, stages: r.result.stages }); r.onerror = () => rej(r.error); }), 'etappen-trip-1');
  expect(kept.days).toBe(3);
  expect(kept.stages.days).toHaveLength(3);
  expect(kept.stages.days[0].km).toBeGreaterThan(0);
  expect(kept.stages.days[1].km).toBeGreaterThan(kept.stages.days[0].km);
  expect(kept.stages.days[2].km).toBeNull();
  expect(errors).toEqual([]);
});
