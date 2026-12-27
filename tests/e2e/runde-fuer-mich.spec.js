// Bereich: Touren
// «Runde für mich» (Noah «1 alles jetzt, 2a 3a 4b 5a» 14.12.2026): von «Runde für mich» in den Tourenvorschlägen bis «Als Tour planen».
// German UI, fictional data only (a home place in the middle of nowhere). The bike router, Overpass and the weather are answered by the
// test: the first question of the router is «killed by thread-priority-watchdog», so the retry is part of the walk.
// With SHOTS=<folder> each step also writes a picture (390 and 1440 px).
import { test, expect } from './clock.js';
import { readFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { settle } from './settle.js';

const T = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const SHOTS = process.env.SHOTS || '';
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });
const day = (n) => ((d) => (d.setUTCDate(d.getUTCDate() + n), d.toISOString().slice(0, 10)))(new Date(`${today()}T12:00:00Z`));
const HOME = { name: 'Testdorf', lat: 47.0, lon: 8.0 };

const base = JSON.parse(readFileSync(fileURLToPath(new URL('./fixture.json', import.meta.url)), 'utf8'));
const BIKE = base.tables.bikes[0];

const km = (a, b) => {
  const r = (x) => (x * Math.PI) / 180;
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lon - a.lon) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};

/** What brouter.de answers: a track through the asked points, every way a gravel track, 60 m up per leg. */
function geo(url) {
  const way = new URL(url).searchParams
    .get('lonlats')
    .split('|')
    .map((s) => {
      const [lon, lat] = s.split(',').map(Number);
      return { lat, lon };
    });
  let total = 0;
  const coords = [];
  way.forEach((p, i) => {
    if (i) {
      // a hill on every leg: a point every 200 m, 250 m up and down over the leg (so the round has climbs to count)
      const a = way[i - 1];
      const steps = Math.max(2, Math.round(km(a, p) / 0.2));
      for (let k = 1; k < steps; k++) {
        const f = k / steps;
        coords.push([a.lon + (p.lon - a.lon) * f, a.lat + (p.lat - a.lat) * f, 520 + (i % 2) * 60 + i * 5 + Math.round(250 * Math.sin(Math.PI * f))]);
      }
      total += km(a, p);
    }
    coords.push([p.lon, p.lat, 520 + (i % 2) * 60 + i * 5]);
  });
  const dist = Math.round(total * 1000);
  return {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: {
          'track-length': String(dist),
          'filtered ascend': String(60 * (way.length - 1)),
          'total-time': String(Math.round(total * 240)),
          messages: [['Longitude', 'Latitude', 'Elevation', 'Distance', 'CostPerKm', 'ElevCost', 'NodeCost', 'InitialCost', 'WayTags', 'NodeTags'], [0, 0, 0, dist, 0, 0, 0, 0, 'highway=track surface=gravel tracktype=grade2', '']],
        },
        geometry: { type: 'LineString', coordinates: coords },
      },
    ],
  };
}

/** A weather answer for the cell of home: 18 days, frost on the day after tomorrow's eve, no rain. */
function weather() {
  const days = Array.from({ length: 18 }, (_, i) => day(i - 2));
  const col = (f) => days.map((d, i) => f(i));
  return {
    elevation: 450,
    daily: {
      time: days,
      weather_code: col(() => 1),
      temperature_2m_max: col(() => 6),
      temperature_2m_min: col((i) => (i === 3 ? 0 : 2)),
      precipitation_sum: col(() => 0),
      precipitation_probability_max: col(() => 10),
      wind_gusts_10m_max: col(() => 30),
      snowfall_sum: col(() => 0),
    },
  };
}

async function load(page, context, info, seen, { home = true } = {}) {
  page.on('dialog', (d) => {
    throw new Error(`browser dialog: ${d.message()}`);
  });
  let first = true;
  await context.route(/brouter\.de/, (r) => {
    seen.router.push(r.request().url());
    if (first) {
      first = false;
      return r.fulfill({ status: 400, contentType: 'text/plain', body: 'operation killed by thread-priority-watchdog after 0 seconds' });
    }
    return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(geo(r.request().url())) });
  });
  await context.route(/overpass/, (r) => {
    const q = decodeURIComponent(r.request().postData() ?? '');
    seen.overpass.push(q.includes('landuse') ? 'forest' : q.includes('"peak"') ? 'peaks' : 'food');
    if (q.includes('"railway"="station"')) {
      seen.overpass.push('stations');
      const st = [['Hinwil', 47.38, 8.0], ['Uster', 47.0, 8.55], ['Wald', 47.0, 7.45], ['Muri', 46.62, 8.0]];
      return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ elements: st.map(([name, lat, lon], i) => ({ type: 'node', id: i + 1, lat, lon, tags: { name, railway: 'station' } })) }) });
    }
    if (q.includes('"peak"')) {
      const peaks = [['Hochfluh', 47.18, 8.0, '1510'], ['Chli Stock', 47.0, 8.26, '1320'], ['Westgrat', 47.0, 7.74, '1150']];
      return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ elements: peaks.map(([name, lat, lon, ele], i) => ({ type: 'node', id: i + 1, lat, lon, tags: { name, ele } })) }) });
    }
    if (q.includes('landuse')) {
      const ring = [[46.4, 7.4], [46.4, 8.6], [47.6, 8.6], [47.6, 7.4], [46.4, 7.4]].map(([lat, lon]) => ({ lat, lon }));
      return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ elements: [{ type: 'way', id: 1, tags: { landuse: 'forest' }, geometry: ring }] }) });
    }
    return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ elements: [] }) });
  });
  await context.route(/open-meteo/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(weather()) }));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)(?!([\w.-]*\.)?(brouter\.de|open-meteo\.com|overpass))/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await settle(page, { sameTrips: false });
  // the data is written straight into the browser's database; the app reads it after the reload
  await put(page, 'bikes', [BIKE]);
  await put(page, 'items', base.tables.items);
  if (home) await put(page, 'settings', [{ key: 'homePlace', value: HOME }]);
  await page.reload();
  await settle(page, { sameTrips: false });
}

const put = (page, store, rows) =>
  page.evaluate(
    ([s, r]) =>
      new Promise((ok, no) => {
        const o = indexedDB.open('pack-generator');
        o.onsuccess = () => {
          const tx = o.result.transaction(s, 'readwrite');
          for (const x of r) tx.objectStore(s).put(x);
          tx.oncomplete = () => (o.result.close(), ok());
          tx.onerror = () => no(tx.error);
        };
      }),
    [store, rows],
  );

/** A picture for the pull request; `frame` puts a red frame round the new part first. */
async function shot(page, name, { el = null, frame = null } = {}) {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  const v = page.viewportSize();
  if (el) await el.scrollIntoViewIfNeeded();
  if (frame) await frame.evaluate((n) => ((n.style.outline = '3px solid #d6336c'), (n.style.outlineOffset = '4px')));
  await page.screenshot({ path: `${SHOTS}/${name}-${v.width >= 1000 ? `1440x${v.height}` : v.width}.png` });
  if (frame) await frame.evaluate((n) => ((n.style.outline = ''), (n.style.outlineOffset = '')));
}

test('Runde für mich: drei Runden bauen, Wald zählen, GPX speichern, Tour planen', async ({ page, context }, info) => {
  test.setTimeout(150_000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const seen = { router: [], overpass: [] };
  await load(page, context, info, seen);

  // the chip under the first line of the tour suggestions opens the window with the second way
  await page.goto('./#/trips/vorschlaege');
  await settle(page, { sameTrips: false });
  await shot(page, 'R0-chip', { el: page.locator('[data-vs-rund]'), frame: page.locator('[data-vs-rund]') });
  await page.locator('[data-vs-round]').click();
  const win = page.locator('[data-surprise]');
  await expect(win).toBeVisible();
  await expect(win.locator('[data-sr-mode="round"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(win.getByRole('heading', { name: T('Round for me') })).toBeVisible();
  await expect(win.locator('[data-rb-km="60"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(win.locator('[data-rb-day="tomorrow"]')).toHaveAttribute('aria-pressed', 'true');
  await shot(page, 'R1-fenster', { frame: win.locator('[data-sr-mode]').first().locator('xpath=..') });

  await win.locator('[data-rb-hills="1500"]').click();
  await win.locator('[data-rb-go]').click();
  await expect(win.locator('[data-rb-result]')).toBeVisible({ timeout: 100_000 });
  const cards = win.locator('[data-rb-card]');
  await expect.poll(() => cards.count()).toBeGreaterThanOrEqual(2);
  expect(await cards.count()).toBeLessThanOrEqual(3);

  // the first question was refused as «busy» and asked again; the legs are short (at most four points)
  expect(seen.router.length).toBeGreaterThan(2);
  for (const u of seen.router) expect(new URL(u).searchParams.get('lonlats').split('|').length).toBeLessThanOrEqual(4);
  expect(seen.router[0]).toContain('profile=gravel');

  // every card: length with climb, the kind of ways, the forest share counted by itself, light and weather
  const first = cards.first();
  await expect(first.locator('.rb-main')).toContainText('km');
  await expect(first).toContainText(T('Type of way: field and forest {track} % · surface: asphalt {paved} %', { track: '100', paved: '0' }));
  await expect(first.locator('[data-rb-wald]')).toContainText('%', { timeout: 60_000 });
  await expect(first.locator('[data-rb-wald]')).toContainText(T('Forest and forest edge: roughly {pct} %', { pct: '100' }));
  // the climbs of the round, from the heights of the line (Noah 23.12.2026)
  await expect(first.locator('[data-rb-climbs]')).toContainText(/längster .+ km, steilster .+ %/);
  await expect(first.locator('[data-rb-climbs]')).toContainText(/\d+ (Anstieg|Anstiege)/);
  await expect(first.locator('[data-rb-line]').first()).toBeVisible();
  await expect(first.locator('[data-rb-places]')).toBeVisible({ timeout: 60_000 });
  await expect(cards.nth(1).locator('[data-rb-wald]')).toContainText('%', { timeout: 60_000 });
  await shot(page, 'R2-karten', { el: first, frame: win.locator('[data-rb-result]') });

  // «GPX für den Edge» saves a file
  const dl = page.waitForEvent('download');
  await first.locator('[data-rb-gpx]').click();
  expect((await dl).suggestedFilename()).toMatch(/\.gpx$/);

  // «Andere Runden» builds the next ones (other directions first)
  await win.locator('[data-rb-again]').click();
  await expect(win.locator('[data-rb-progress]')).toBeVisible();
  await expect(win.locator('[data-rb-progress]')).toBeHidden({ timeout: 100_000 });
  await expect.poll(() => cards.count()).toBeGreaterThanOrEqual(2);

  // «Als Tour planen» makes a trip with the round
  await cards.first().locator('[data-rb-plan]').click();
  await expect(win).toBeHidden();
  await expect(page.getByText(T('Round for me')).first()).toBeVisible();

  expect(errors).toEqual([]);
});

test('Runde fuer mich: planen und die Route wie einen Vorschlag ansehen', async ({ page, context }, info) => {
  test.setTimeout(150_000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const seen = { router: [], overpass: [] };
  await load(page, context, info, seen);
  await page.goto('./#/trips/vorschlaege');
  await settle(page, { sameTrips: false });
  await page.locator('[data-vs-round]').click();
  const win = page.locator('[data-surprise]');
  await win.locator('[data-rb-go]').click();
  await expect(win.locator('[data-rb-result]')).toBeVisible({ timeout: 100_000 });
  const cards = win.locator('[data-rb-card]');
  await expect.poll(() => cards.count()).toBeGreaterThanOrEqual(2);
  // «Plan and see the route» makes the trip and opens its route page, with the figures of a tour suggestion
  await shot(page, 'B1-knopf', { el: cards.first().locator('[data-rb-route]'), frame: cards.first() });
  await cards.first().locator('[data-rb-route]').click();
  await expect(win).toBeHidden();
  await expect(page).toHaveURL(/#\/trips\/vorschlaege\/own-/);
  await expect(page.locator('[data-vs-facts]')).toBeVisible({ timeout: 30_000 });
  await shot(page, 'B2-route');
  expect(errors).toEqual([]);
});

test('Runde für mich: ohne Wohnort sagt das Fenster, was fehlt', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const seen = { router: [], overpass: [] };
  await load(page, context, info, seen, { home: false });
  await page.goto('./#/trips/vorschlaege');
  await settle(page, { sameTrips: false });
  await page.locator('[data-vs-round]').click();
  const win = page.locator('[data-surprise]');
  await expect(win).toContainText(T('The round starts at home. Set your home place first: Weather › «Set your home place».'));
  await expect(win.locator('[data-rb-go]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Runde fuer mich: Mountainbike und Gipfel als Ziel', async ({ page, context }, info) => {
  test.setTimeout(150_000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const seen = { router: [], overpass: [] };
  await load(page, context, info, seen);
  await page.goto('./#/trips/vorschlaege');
  await settle(page, { sameTrips: false });
  await page.locator('[data-vs-round]').click();
  const win = page.locator('[data-surprise]');
  await expect(win.locator('[data-rb-ride="gravel"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(win.locator('[data-rb-target="any"]')).toHaveAttribute('aria-pressed', 'true');
  await win.locator('[data-rb-ride="mtb"]').click();
  await win.locator('[data-rb-target="peak"]').click();
  await expect(win.locator('[data-rb-ride="mtb"]')).toHaveAttribute('aria-pressed', 'true');
  await shot(page, 'M1-wahl', { frame: win.locator('[data-rb-ride]').first().locator('xpath=../..') });
  await win.locator('[data-rb-go]').click();
  await expect(win.locator('[data-rb-result]')).toBeVisible({ timeout: 100_000 });
  const cards = win.locator('[data-rb-card]');
  await expect.poll(() => cards.count()).toBeGreaterThanOrEqual(2);
  // the router was asked for trails and the first card carries the name and height of its peak
  expect(seen.overpass).toContain('peaks');
  expect(seen.router.every((u) => u.includes('profile=mtb'))).toBe(true);
  await expect(cards.first().locator('h3')).toContainText(new RegExp(`${T('Peak {name}, {m} m', { name: 'Hochfluh', m: 'XX' }).replace('XX', '1.?510')}`));
  await shot(page, 'M2-karten', { el: cards.first(), frame: win.locator('[data-rb-result]') });
  expect(errors).toEqual([]);
});

test('Runde fuer mich: Rennvelo fragt schnelle Strassen und zeigt den Belag', async ({ page, context }, info) => {
  test.setTimeout(150_000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const seen = { router: [], overpass: [] };
  await load(page, context, info, seen);
  await page.goto('./#/trips/vorschlaege');
  await settle(page, { sameTrips: false });
  await page.locator('[data-vs-round]').click();
  const win = page.locator('[data-surprise]');
  await win.locator('[data-rb-ride="fastbike"]').click();
  await expect(win.locator('[data-rb-ride="fastbike"]')).toHaveAttribute('aria-pressed', 'true');
  await shot(page, 'W1-wahl', { frame: win.locator('[data-rb-ride]').first().locator('xpath=../..') });
  await win.locator('[data-rb-go]').click();
  await expect(win.locator('[data-rb-result]')).toBeVisible({ timeout: 100_000 });
  const cards = win.locator('[data-rb-card]');
  await expect.poll(() => cards.count()).toBeGreaterThanOrEqual(2);
  // the router was asked for the road bike profile; the card names the asphalt and has no forest line
  expect(seen.router.every((u) => u.includes('profile=fastbike'))).toBe(true);
  await expect(cards.first().locator('[data-rb-belag]')).toContainText(/Belag: asphaltiert \d+ %/);
  await expect(cards.first().locator('[data-rb-wald]')).toHaveCount(0);
  await shot(page, 'W2-karte', { el: cards.first(), frame: cards.first().locator('[data-rb-belag]') });
  expect(errors).toEqual([]);
});

test('Runde fuer mich: mit dem Zug hin, Velo heim', async ({ page, context }, info) => {
  test.setTimeout(150_000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const seen = { router: [], overpass: [] };
  await load(page, context, info, seen);
  await page.goto('./#/trips/vorschlaege');
  await settle(page, { sameTrips: false });
  await page.locator('[data-vs-round]').click();
  const win = page.locator('[data-surprise]');
  await win.locator('[data-rb-from="train"]').click();
  await expect(win.locator('[data-rb-from="train"]')).toHaveAttribute('aria-pressed', 'true');
  // the goal «to a peak» makes no sense when the start is a station: it is not shown
  await expect(win.locator('[data-rb-target]')).toHaveCount(0);
  await shot(page, 'B1-wahl', { frame: win.locator('[data-rb-from="train"]') });
  await win.locator('[data-rb-go]').click();
  await expect(win.locator('[data-rb-result]')).toBeVisible({ timeout: 100_000 });
  const cards = win.locator('[data-rb-card]');
  await expect.poll(() => cards.count()).toBeGreaterThanOrEqual(2);
  expect(seen.overpass).toContain('stations');
  // every ride starts at a station (first point of the first leg) and ends at home
  const first = new URL(seen.router[0]).searchParams.get('lonlats').split('|')[0].split(',').map(Number);
  expect(Math.hypot(first[1] - HOME.lat, first[0] - HOME.lon)).toBeGreaterThan(0.2);
  await expect(cards.first().locator('h3')).toContainText(T('From {name} home', { name: 'XX' }).split('XX')[0]);
  // no home station chosen yet: the card says so (the timetable is not asked)
  await expect(cards.first().locator('[data-rb-train]')).toContainText(T('Take the train to {name}. Choose your home station once under «Journey by train» on the page of a tour to see the times.', { name: 'XX' }).split('XX')[0]);
  await shot(page, 'B2-karten', { el: cards.first(), frame: win.locator('[data-rb-result]') });
  expect(errors).toEqual([]);
});
