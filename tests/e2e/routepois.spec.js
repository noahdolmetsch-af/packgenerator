// «Brunnen und Velo-Werkstätten an der Strecke» (Noah 19.10.2026): on Plan, the route card searches
// OpenStreetMap only after a tap, lists the places by km with a link to openstreetmap.org, filters by
// kind, and keeps the list offline. Overpass is mocked (fictional answer); nothing leaves the test.
import { test, expect } from './clock.js';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import DE from '../../src/lib/i18n/de/index.js';
import { importAndSettle } from './settle.js';
import { tapMin } from './tapmin.js';

const FIX = fileURLToPath(new URL('../fixtures/gesamttest/test_data_gtp_daten.json', import.meta.url));
const T = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const wide = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const ANSWER = {
  elements: [
    { type: 'node', id: 9001, lat: 47.2005, lon: 7.5005, tags: { amenity: 'drinking_water', name: 'test_data_gtp_ Dorfbrunnen' } },
    { type: 'way', id: 9002, center: { lat: 47.202, lon: 7.503 }, tags: { shop: 'bicycle', name: 'test_data_gtp_ Velo Werkstatt', opening_hours: 'Mo-Fr 08:00-18:00' } },
    { type: 'node', id: 9003, lat: 47.203, lon: 7.5045, tags: { amenity: 'bicycle_repair_station' } },
  ],
};

test('route card: search on tap, rows by km with OSM links, chips filter, the list stays offline', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  let asked = 0;
  let bodies = [];
  await page.route(/overpass/, (route) => {
    asked++;
    bodies.push(route.request().postData() ?? '');
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ANSWER) });
  });
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  page.on('dialog', (d) => d.accept());
  await page.goto('./');
  await importAndSettle(page, FIX);
  await page.evaluate(() => localStorage.setItem('pack.currentTrip', 'test_data_gtp_trip26'));
  await page.goto('./#/pack');
  await page.reload();
  await expect(page.locator('.calm-pack')).toBeVisible();

  const box = page.locator('section.rc [data-route-pois]');
  await expect(box.getByRole('heading', { name: T('Supplies along the route') })).toBeVisible();
  // nothing loads by itself
  expect(asked).toBe(0);
  await box.getByRole('button', { name: T('Search supplies along the route') }).click();
  await expect(box.locator('.rp-list li')).toHaveCount(3);
  // the fictional route is between 22.5 and 30 km long: it is asked in two pieces of about 15 km (SECTION_KM, Noah 21.12.2026,
  // La Gloria 291 km gave no answer as one question); both pieces answer the same three places, the list keeps each once
  expect(asked).toBe(2);
  for (const b of bodies) expect(decodeURIComponent(b.replace(/^data=/, ''))).toContain('around:250,');
  await expect(box.getByText(T('{n} places within {m} m of the route', { n: 3, m: 250 }))).toBeVisible();
  const first = box.locator('.rp-list a').first();
  await expect(first).toHaveText(new RegExp(`^\\s*km \\d+(\\.\\d)? · ${T('Fountain|poi')} · test_data_gtp_ Dorfbrunnen\\s*$`));
  await expect(first).toHaveAttribute('href', 'https://www.openstreetmap.org/node/9001');
  await expect(first).toHaveAttribute('target', '_blank');
  await expect(first).toHaveAttribute('rel', /noopener/);
  await expect(box.getByText('Mo-Fr 08:00-18:00')).toBeVisible();
  await expect(box.getByText(T('Data: OpenStreetMap, as of {when}. Opening hours and water can change; check on the spot.', { when: 'X' }).split('X')[0])).toBeVisible();

  // chips (Noah «1d» 29.12.2026: five chips; the bike shop and the pump are both under «Velo»): water off leaves the two places for the bike
  const chips = box.getByRole('group', { name: T('Kinds of places|poi') });
  await expect(chips.getByRole('button')).toHaveCount(5);
  await chips.getByRole('button', { name: new RegExp(`^${T('Water|poi')}`) }).click();
  await expect(box.locator('.rp-list li')).toHaveCount(2);
  await expect(box.locator('.rp-list a').first()).toHaveAttribute('href', 'https://www.openstreetmap.org/way/9002');
  for (const a of await box.locator('.rp-list a, button').all()) expect((await a.boundingBox()).height).toBeGreaterThanOrEqual(Math.min(40, await tapMin(page)));
  expect(await wide(page)).toBeLessThanOrEqual(0);

  // Paket X: the route with the shown stops as one GPX for the Garmin (waypoints in km order)
  const dl = page.waitForEvent('download');
  await box.locator('[data-gpx-stops-save]').click();
  const file = await dl;
  expect(file.suggestedFilename()).toMatch(/\.gpx$/);
  const gpx = readFileSync(await file.path(), 'utf8');
  expect((gpx.match(/<wpt /g) ?? []).length).toBe(2);
  expect(gpx).toContain('test_data_gtp_ Velo Werkstatt');
  expect(gpx).toContain('<trkpt ');
  await expect(box.getByRole('status')).toContainText(T('Saved. On the Garmin: copy it with Garmin Express or the Connect app; on the Wahoo: import it in the app.'));

  // P1 «Kurspunkte für den Garmin»: the same stops as a FIT course with course points
  const dlFit = page.waitForEvent('download');
  await box.locator('[data-gpx-fit]').click();
  const fit = await dlFit;
  expect(fit.suggestedFilename()).toMatch(/\.fit$/);
  const bytes = readFileSync(await fit.path());
  expect(bytes.subarray(8, 12).toString('latin1')).toBe('.FIT');
  expect(bytes.includes(Buffer.from('test_data_gtp_'))).toBe(true); // the course point of the workshop (the name is cut at 15 bytes)
  // Abbiegepunkte: the test route is a straight line, so there is no turn and no «Mit Abbiegepunkten» chip
  await expect(box.locator('[data-gpx-turns]')).toHaveCount(0);

  // after a reload the list is there without asking again
  await page.reload();
  await expect(page.locator('.calm-pack')).toBeVisible();
  await expect(page.locator('section.rc [data-route-pois] .rp-list li')).toHaveCount(3);
  expect(asked).toBe(2); // still the two questions of before
  expect(errors).toEqual([]);
});

test('route card: the map service fails, a plain message and a retry', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  let ok = false;
  await page.route(/overpass/, (route) => (ok ? route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ANSWER) }) : route.fulfill({ status: 504, body: 'busy' })));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await importAndSettle(page, FIX);
  await page.evaluate(() => localStorage.setItem('pack.currentTrip', 'test_data_gtp_trip26'));
  await page.goto('./#/pack');
  await page.reload();
  const box = page.locator('section.rc [data-route-pois]');
  await box.getByRole('button', { name: T('Search supplies along the route') }).click();
  await expect(box.getByRole('alert')).toHaveText(T('The map service did not answer right now. It is often busy; try again in a minute.'));
  ok = true;
  await box.getByRole('button', { name: T('Search supplies along the route') }).click();
  await expect(box.locator('.rp-list li')).toHaveCount(3);
  await expect(box.getByRole('alert')).toHaveCount(0);
});

// Noah 21.12.2026 (live test with his data, La Gloria): 18 of 19 pieces got no answer and the card said «Nichts gefunden» and
// «für einen Teil der Strecke». A piece without an answer: the card names the km without an answer and offers «Nochmals suchen».
test('route card: a piece without an answer, the card names the km, and asks again when opened later', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  const seen = [];
  let fix = false;
  await page.route(/overpass/, (route) => {
    const q = route.request().postData() ?? '';
    if (!seen.includes(q)) seen.push(q);
    // the second piece gets no answer from any server until «Nochmals suchen»
    if (!fix && seen.indexOf(q) === 1) return route.fulfill({ status: 504, body: 'busy' });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ANSWER) });
  });
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await importAndSettle(page, FIX);
  await page.evaluate(() => localStorage.setItem('pack.currentTrip', 'test_data_gtp_trip26'));
  await page.goto('./#/pack');
  await page.reload();
  const box = page.locator('section.rc [data-route-pois]');
  await box.getByRole('button', { name: T('Search supplies along the route') }).click();
  const line = box.locator('[data-rp-partial]');
  // two pieces, one without an answer: half of the 135 km of the trip
  await expect(line).toContainText(T('The map service did not answer for {miss} of {total} km of the route: places may be missing there. The app asks again the next time you open the tour.', { miss: 68, total: 135 }));
  // opened again soon after: no new question (busy servers are not asked on every visit)
  const before = seen.length;
  let asked = 0;
  page.on('request', (r) => /overpass/.test(r.url()) && asked++);
  await page.reload();
  await expect(box.locator('[data-rp-partial]')).toBeVisible();
  expect(asked).toBe(0);
  // opened again later (the answer is older than ten minutes): the app asks again by itself, without a tap
  fix = true;
  await page.evaluate(
    (key) =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const tx = r.result.transaction('meta', 'readwrite');
          const store = tx.objectStore('meta');
          const get = store.get(key);
          get.onsuccess = () => store.put({ ...get.result, value: { ...get.result.value, fetchedAt: new Date(Date.now() - 3600e3).toISOString() } });
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => bad(tx.error);
        };
      }),
    'pois.test_data_gtp_trip26',
  );
  await page.reload();
  // first the card (the list of the saved answer stands there while the app asks again), then the line goes: «no line» alone is true before the card is drawn
  await expect(box.locator('.rp-list li')).toHaveCount(3);
  await expect(box.locator('[data-rp-partial]')).toHaveCount(0);
  expect(asked).toBeGreaterThan(0);
  expect(seen.length).toBe(before);
});

test('route card: search again asks the pieces without an answer again', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  const seen = [];
  let fix = false;
  await page.route(/overpass/, (route) => {
    const q = route.request().postData() ?? '';
    if (!seen.includes(q)) seen.push(q);
    if (!fix && seen.indexOf(q) === 1) return route.fulfill({ status: 504, body: 'busy' });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ANSWER) });
  });
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await importAndSettle(page, FIX);
  await page.evaluate(() => localStorage.setItem('pack.currentTrip', 'test_data_gtp_trip26'));
  await page.goto('./#/pack');
  await page.reload();
  const box = page.locator('section.rc [data-route-pois]');
  await box.getByRole('button', { name: T('Search supplies along the route') }).click();
  const line = box.locator('[data-rp-partial]');
  await expect(line).toBeVisible();
  fix = true;
  await line.getByRole('button', { name: T('Search again') }).click();
  await expect(line).toHaveCount(0);
  await expect(box.locator('.rp-list li')).toHaveCount(3);
});

// Noah 28.12.2026 (picture: the button stood at «Suche entlang der Strecke …» for minutes on La Gloria): on a tour asked in
// pieces the button says which piece is asked.
test('route card: the button says which piece is asked', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  const seen = [];
  let release;
  const gate = new Promise((ok) => (release = ok));
  await page.route(/overpass/, async (route) => {
    const q = route.request().postData() ?? '';
    if (!seen.includes(q)) seen.push(q);
    // the second piece answers only when the test has seen the button
    if (seen.indexOf(q) === 1) await gate;
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ANSWER) });
  });
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await importAndSettle(page, FIX);
  await page.evaluate(() => localStorage.setItem('pack.currentTrip', 'test_data_gtp_trip26'));
  await page.goto('./#/pack');
  await page.reload();
  const box = page.locator('section.rc [data-route-pois]');
  await box.getByRole('button', { name: T('Search supplies along the route') }).click();
  await expect(box.locator('.rp-go')).toHaveText(T('Searching along the route … part {i} of {n}', { i: 2, n: 2 }));
  release();
  await expect(box.locator('.rp-list li')).toHaveCount(3);
});

// Noah 29.12.2026 («Jetzt prüfen»): a tour that has a list already asks again with the list standing there; the counter
// shows above the list too, not only in the button of an empty card.
test('route card: asking again with a list, the counter shows above the list', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  const seen = [];
  let round = 1;
  let release;
  const gate = new Promise((ok) => (release = ok));
  await page.route(/overpass/, async (route) => {
    const q = route.request().postData() ?? '';
    if (!seen.includes(q)) seen.push(q);
    // first round: the second piece gets no answer; second round: it answers only when the test has seen the counter
    if (seen.indexOf(q) === 1) {
      if (round === 1) return route.fulfill({ status: 504, body: 'busy' });
      await gate;
    }
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ANSWER) });
  });
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await importAndSettle(page, FIX);
  await page.evaluate(() => localStorage.setItem('pack.currentTrip', 'test_data_gtp_trip26'));
  await page.goto('./#/pack');
  await page.reload();
  const box = page.locator('section.rc [data-route-pois]');
  await box.getByRole('button', { name: T('Search supplies along the route') }).click();
  await expect(box.locator('[data-rp-partial]')).toBeVisible();
  round = 2;
  await box.locator('[data-rp-partial]').getByRole('button', { name: T('Search again') }).click();
  await expect(box.locator('[data-rp-step]')).toHaveText(T('Searching along the route … part {i} of {n}', { i: 2, n: 2 }));
  await expect(box.locator('.rp-list li')).toHaveCount(3);
  release();
  await expect(box.locator('[data-rp-step]')).toHaveCount(0);
  await expect(box.locator('[data-rp-partial]')).toHaveCount(0);
});
