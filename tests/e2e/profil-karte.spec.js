// Höhenprofil und Karte gemeinsam bewegen (Noah 20.12.2026: «wenn ich im Höhenprofil entlang der Strecke die Maus bewege,
// soll sich auch der Punkt auf der Karte gleichzeitig mit verschieben … überall, auf allen Karten»).
// a) Planen: the mouse (computer) or a tap (phone) in the profile puts a dot on the map above; further along the route the dot
//    moves; a zoomed profile shows the same stretch stronger on the map, «Ganze Strecke» takes it away.
// b) Rückblick: the profile of the trip moves a dot on the drawn route above it.
// Fictional data only (home0460-fixture, sn2x-fixture); no network.
// Bereich: Unterwegs und Karte
import { test, expect } from './clock.js';
import { writeFileSync, mkdirSync } from 'node:fs';
import { openHome, homeFixture, trip, day } from './home0460-fixture.js';
import { sn2xData, D0, SEE } from './sn2x-fixture.js';
import { openData, settle } from './settle.js';

const phone = (info) => info.project.name === 'phone';

// a round tour of 62 km with one climb in the middle, the line a loop
const km = 62;
const loopLine = (n) => Array.from({ length: n }, (_, i) => [47.36 + Math.sin((i / (n - 1)) * Math.PI * 2) * 0.05, 7.15 + (Math.cos((i / (n - 1)) * Math.PI * 2) - 1) * 0.07]);
const profile = Array.from({ length: 63 }, (_, k) => [k, Math.round(450 + (k > 24 && k < 32 ? Math.sin(((k - 24) / 8) * Math.PI) * 400 : 0))]);
const line = loopLine(61);
const ROUTE = { name: 'test_data_gtp_ Profil-Runde', km, gainM: 400, lossM: 400, start: { lat: line[0][0], lon: line[0][1] }, end: { lat: line.at(-1)[0], lon: line.at(-1)[1] }, line, profile };
const PLAN = 'test_data_gtp_Profil-Karte';

/** Put the pointer on the profile box at a share (0…1) of its width: a mouse moves there, a phone taps there. */
async function pointAt(page, box, share, info) {
  await box.scrollIntoViewIfNeeded();
  const b = await box.boundingBox();
  const x = b.x + b.width * share;
  const y = b.y + b.height / 2;
  if (phone(info)) await page.touchscreen.tap(x, y);
  else await page.mouse.move(x, y);
}
const centre = async (loc) => {
  const b = await loc.boundingBox();
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
};

test('a) Planen: the profile moves a dot on the map, a zoomed stretch shows on the map', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/overpass|tile|openstreetmap|opentopomap/, (route) => route.abort());
  const d = homeFixture();
  d.tables.trips = [trip('Profil-Karte', day(4), { days: 1, route: ROUTE }), ...d.tables.trips.filter((x) => !/Herbstrunde|TEST-Runde/.test(x.title))];
  await context.addInitScript((id) => localStorage.setItem('pack.currentTrip', id), PLAN);
  await openHome(page, context, info, { data: d, hour: 9 });
  await page.goto('./#/pack');
  const rc = page.locator('section.rc');
  const map = rc.locator('.smap');
  await expect(map).toBeVisible();
  const box = rc.locator('[data-route-climbs] [data-profile-box]');
  await expect(box).toBeVisible();

  // nothing chosen yet: no dot on the map
  await expect(map.locator('[data-map-cursor]')).toHaveCount(0);

  // a quarter along the route: a dot on the map
  await pointAt(page, box, 0.25, info);
  const dot = map.locator('[data-map-cursor]');
  await expect(dot).toHaveCount(1);
  const first = await centre(dot);

  // three quarters along: the dot moved with it
  await pointAt(page, box, 0.75, info);
  await expect.poll(async () => {
    const p = await centre(dot);
    return Math.hypot(p.x - first.x, p.y - first.y);
  }).toBeGreaterThan(20);

  // zoom in: the map shows the stretch of the profile stronger; «Ganze Strecke» takes it away
  await expect(map.locator('[data-map-part]')).toHaveCount(0);
  await rc.locator('[data-route-climbs] [data-profile-zoomin]').click();
  await expect(map.locator('[data-map-part]')).toHaveCount(1);
  await rc.locator('[data-route-climbs] [data-profile-whole]').click();
  await expect(map.locator('[data-map-part]')).toHaveCount(0);

  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  expect(errors).toEqual([]);
});

test('b) Rueckblick: the profile of the trip moves a dot on the drawn route', async ({ page, context }, info) => {
  const DATA = sn2xData();
  mkdirSync(info.project.outputDir, { recursive: true });
  const file = `${info.project.outputDir}/profil-karte-${info.testId}.json`;
  writeFileSync(file, JSON.stringify(DATA));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.clock.setFixedTime(new Date(`${D0}T10:00:00+02:00`));
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto('./');
  const panel = await openData(page);
  await panel.getByLabel('Backup importieren').setInputFiles(file);
  await panel.getByRole('button', { name: 'Alle Daten ersetzen' }).press('Enter');
  await settle(page);
  await page.goto(`./#/debrief/${encodeURIComponent(SEE)}`);
  const tour = page.locator('section[data-group="tour"]');
  const map = tour.locator('[data-tour-map]');
  await expect(map.locator('svg')).toBeVisible();
  const prof = tour.locator('.prof svg.prof');
  await expect(prof).toBeVisible();
  await expect(map.locator('[data-map-cursor]')).toHaveCount(0);

  await pointAt(page, prof, 0.3, info);
  const dot = map.locator('[data-map-cursor]');
  await expect(dot).toHaveCount(1);
  const first = await centre(dot);
  await pointAt(page, prof, 0.8, info);
  await expect.poll(async () => {
    const p = await centre(dot);
    return Math.hypot(p.x - first.x, p.y - first.y);
  }).toBeGreaterThan(10);
  expect(errors).toEqual([]);
});

// Schritt 2 (Noah 20.12.2026 «zudem sollen auch andere Tourenplanungstools wie Verpflegungsstopps etc damit gekoppelt sein»):
// a planned place to eat and the fountains of the search stand in the profile and on the map; the cursor near a stop names it and
// lights it on the map; a tap on a fountain's sign in the list jumps there.
test('c) Planen: planned stops and fountains in the profile and on the map, the stop under the cursor lights up', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const ANSWER = { elements: [{ type: 'node', id: 9101, lat: line[10][0], lon: line[10][1], tags: { amenity: 'drinking_water', name: 'test_data_gtp_ Dorfbrunnen' } }] };
  // a page route wins over the network block of the fixture (a context route): the fountain answer is made up
  await page.route(/overpass/, (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ANSWER) }));
  await context.route(/tile|openstreetmap|opentopomap/, (route) => route.abort());
  const d = homeFixture();
  d.tables.trips = [trip('Profil-Karte', day(4), { days: 1, route: ROUTE }), ...d.tables.trips.filter((x) => !/Herbstrunde|TEST-Runde/.test(x.title))];
  await context.addInitScript((id) => localStorage.setItem('pack.currentTrip', id), PLAN);
  await openHome(page, context, info, { data: d, hour: 9 });
  // a planned place to eat at km about 31 (the shared places of the tour, as «Wo willst du einkehren?» keeps them)
  const place = { id: 'gasthof-1', kind: 'food', sub: 'restaurant', name: 'test_data_gtp_ Gasthof', lat: line[30][0], lon: line[30][1], km: 31, offKm: 0, planned: true };
  await page.evaluate(
    ({ key, place }) =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const tx = r.result.transaction('meta', 'readwrite');
          tx.objectStore('meta').put({ key, at: new Date().toISOString(), data: [place] });
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => bad(tx.error);
        };
      }),
    { key: `race-poi:${PLAN}`, place },
  );
  await page.goto('./#/pack');
  const rc = page.locator('section.rc');
  const map = rc.locator('.smap');
  await expect(map).toBeVisible();
  await expect(rc.locator('[data-route-climbs] [data-profile-stop="pl-gasthof-1"]')).toBeVisible();
  await expect(map.locator('[data-map-stop="pl-gasthof-1"]')).toHaveCount(1);

  // the cursor at km 31: the line names the place, the map lights it
  const box = rc.locator('[data-route-climbs] [data-profile-box]');
  await pointAt(page, box, 31 / km, info);
  await expect(rc.locator('[data-profile-stopname]')).toContainText('test_data_gtp_ Gasthof');
  await expect(map.locator('[data-map-stop="pl-gasthof-1"]')).toHaveAttribute('data-hot', '');

  // the fountain search: the fountain stands as a dot in the profile and on the map; its sign in the list jumps there
  await rc.locator('[data-route-pois]').getByRole('button', { name: 'Versorgung entlang der Strecke suchen' }).click();
  await expect(rc.locator('[data-route-climbs] [data-profile-poi="poi-node/9101"]')).toHaveCount(1);
  await expect(map.locator('[data-map-stop="poi-node/9101"]')).toHaveCount(1);
  const jump = rc.locator('[data-rp-jump="node/9101"]');
  if (phone(info)) await jump.tap();
  else await jump.click();
  await expect(rc.locator('[data-profile-stopname]')).toContainText('test_data_gtp_ Dorfbrunnen');
  await expect(map.locator('[data-map-stop="poi-node/9101"]')).toHaveAttribute('data-hot', '');
  await expect(map.locator('[data-map-cursor]')).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  expect(errors).toEqual([]);
});

// Live-Test mit Noahs Daten (21.12.2026): on a long tour the map stands far above the profile (laptop) or out of the screen
// (phone), so the dot on it was never seen. With the map out of view the profile shows a small map of its own in a corner.
test('d) Planen: the map out of view, the profile shows a small map with the dot', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/overpass|tile|openstreetmap|opentopomap/, (route) => route.abort());
  const d = homeFixture();
  d.tables.trips = [trip('Profil-Karte', day(4), { days: 1, route: ROUTE }), ...d.tables.trips.filter((x) => !/Herbstrunde|TEST-Runde/.test(x.title))];
  await context.addInitScript((id) => localStorage.setItem('pack.currentTrip', id), PLAN);
  await openHome(page, context, info, { data: d, hour: 9 });
  await page.goto('./#/pack');
  const rc = page.locator('section.rc');
  const map = rc.locator('.smap');
  await expect(map).toBeVisible();
  const box = rc.locator('[data-route-climbs] [data-profile-box]');
  await expect(box).toBeVisible();
  const peek = rc.locator('[data-route-climbs] [data-profile-peek]');

  // the profile at the top of the screen: the map above it is out of view
  await box.evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - 8));
  await expect.poll(() => map.evaluate((el) => el.getBoundingClientRect().bottom)).toBeLessThan(20);
  await pointAt(page, box, 0.25, info);
  await expect(peek).toHaveCount(1);
  const dot = peek.locator('[data-peek-dot]');
  await expect(dot).toHaveCount(1);
  const first = await centre(dot);
  await pointAt(page, box, 0.75, info);
  await expect.poll(async () => {
    const p = await centre(dot);
    return Math.hypot(p.x - first.x, p.y - first.y);
  }).toBeGreaterThan(5);
  // the small map never hides the pointer: it stands on the other side of the profile
  await expect(peek).toHaveAttribute('data-side', 'left');

  // the big map back in view: the small one goes away
  await map.scrollIntoViewIfNeeded();
  await expect(peek).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  expect(errors).toEqual([]);
});
