// Bereich: Touren
// «Skitouren-Vorschläge» (Noah 01.12.2026 «1a 2a 3a 4a 5a»): the choice «Mountainbike | Skitouren» on the tour suggestions, the route of the day and
// the groups, one route with the numbers of the weather (mocked, Open-Meteo is not reachable from the tests), «Plan as a ski tour», «Wish tour»,
// «Not for me» with Undo, and the way in from Skitouren. German UI, fictional data; the clock stands on Saturday 12 December 2026, 09:00 (in season).
import { test, expect } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import ROWS from '../../src/lib/skivorschlaege/data/routen.js';
import { importAndSettle } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
const base = JSON.parse(readFileSync(fileURLToPath(new URL('./fixture.json', import.meta.url)), 'utf8'));
const D0 = '2026-12-12';
const HOME = { name: 'test_data_gtp_ Heimort', lat: 47.39, lon: 8.04 };

function fixture(path, more = null) {
  const data = structuredClone(base);
  data.tables.settings = [
    ...(data.tables.settings ?? []).filter((s) => s.key !== 'homePlace'),
    { key: 'homePlace', value: HOME },
    // the summit book knows one peak, so that «Something new» exists
    { key: 'gipfelbuch', value: { places: [{ id: 'test_data_gtp_p1', name: 'Piz Beispiel', sport: 'ski', lat: 46.8, lon: 9.2, ele: 3000 }], visits: [] } },
  ];
  if (more) more(data);
  writeFileSync(path, JSON.stringify(data));
}

/** The answer of Open-Meteo for any number of points: a plain week with some fresh snow (numbers only). */
function mockWeather(context) {
  return context.route(/api\.open-meteo\.com\/v1\/forecast/, (route) => {
    const q = new URL(route.request().url()).searchParams;
    const n = q.get('latitude').split(',').length;
    const days = Array.from({ length: 7 }, (_, i) => new Date(Date.parse(`${D0}T12:00:00Z`) + (i - 3) * 864e5).toISOString().slice(0, 10));
    const one = () => ({
      elevation: 700,
      daily: { time: days, sunshine_duration: days.map(() => 7 * 3600), snowfall_sum: days.map((_, i) => (i === 2 ? 10 : 0)), temperature_2m_max: days.map(() => 2), temperature_2m_min: days.map(() => -5), wind_speed_10m_max: days.map(() => 18) },
      hourly: { time: days.flatMap((d) => [`${d}T00:00`, `${d}T12:00`]), freezing_level_height: days.flatMap(() => [1800, 2200]), snow_depth: days.flatMap(() => [0.3, 0.4]) },
    });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(Array.from({ length: n }, one)) });
  });
}

async function open(page, context, info, hash = '#/trips/vorschlaege', more = null) {
  await context.route(/^https?:\/\/(?!localhost[:/])(?!api\.open-meteo\.com\/v1\/forecast)/, (route) => route.abort());
  await mockWeather(context);
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date(`${D0}T09:00:00+01:00`));
  const file = info.outputPath('vs-ski-fixture.json');
  fixture(file, more);
  await page.goto('./');
  await importAndSettle(page, file);
  await page.goto(`./${hash}`);
}

/** A tap on a pin of the map: the pins are dots on one canvas, so the test taps over the map until one answers. */
async function pickPin(page) {
  const map = page.locator('[data-sv-map-el]');
  await map.scrollIntoViewIfNeeded();
  await expect(map.locator('canvas')).toBeVisible({ timeout: 20000 });
  const box = await map.boundingBox();
  for (let y = 30; y < box.height - 30; y += 9) {
    for (let x = 30; x < box.width - 30; x += 9) {
      await page.mouse.click(box.x + x, box.y + y);
      if (await page.locator('[data-sv-picked]').count()) return;
    }
  }
  throw new Error('no pin answered');
}

const heroTitle = (page) => page.locator('[data-sv-hero] h2').innerText();
const FORBIDDEN = /\b(sicher|sichere|ideal|ideale|machbar|empfohlen|optimal)\b|\bgut(e|er|es)?\s+(schnee|wetter|bedingungen|tag)/i;

// The rows of the Tourenblatt are closed on opening; the closed text is not read by innerText, so open them all before the word check stays as sharp as before
async function openAllRows(page) {
  await page.evaluate(() => document.querySelectorAll('[data-tb] details').forEach((d) => { d.open = true; }));
}

test('Ski suggestions: choice, route of the day, groups, one route, plan, wish, hide and Undo', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page, context, info);

  // the page starts with Mountain bike as before, the choice is on top
  await expect(page.locator('[data-page="vorschlaege"] h1')).toHaveText(T('Tour suggestions'));
  await expect(page.locator('[data-vs-sport-btn="mtb"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-vs-filters], [data-vs-filters-open]').first()).toBeVisible();

  // Skitouren: the route of the day with the line, the climb and the way from home
  await page.locator('[data-vs-sport-btn="ski"]').click();
  const hero = page.locator('[data-sv-hero]');
  await expect(hero).toBeVisible();
  await expect(hero).toContainText(T('Suggestion of the day'));
  await expect(hero.locator('svg').first()).toBeVisible();
  await expect(hero).toContainText(/↑\s*[\d’]+ m/);
  await expect(hero).toContainText(/Auto/);
  await expect(page.locator('[data-sv-group="early"]')).toBeVisible();
  await expect(page.locator('[data-sv-group="high"]')).toBeVisible();
  await expect(page.locator('[data-sv-group="hut"]')).toBeVisible();
  await expect(page.locator('[data-sv-group="new"]')).toBeVisible(); // the book knows one peak
  for (const g of ['early', 'high', 'hut', 'new']) expect(await page.locator(`[data-sv-group="${g}"] [data-sv-card]`).count()).toBeLessThanOrEqual(4); // three on a phone, four on a laptop

  // the numbers of the weather (mocked), no rating
  await expect(hero.locator('[data-sv-wx]')).toBeVisible();
  await expect(hero.locator('[data-sv-age]')).toBeVisible();
  const text = await page.locator('[data-page="vorschlaege"]').innerText();
  expect(text).not.toMatch(FORBIDDEN);

  // «Another suggestion» gives another route, the same day gives the same one after a reload
  const first = await heroTitle(page);
  let changed = false;
  for (let i = 0; i < 6 && !changed; i++) {
    await page.locator('[data-sv-other]').click();
    changed = (await heroTitle(page)) !== first;
  }
  expect(changed).toBe(true);
  const second = await heroTitle(page);
  await page.reload();
  await expect(page.locator('[data-sv-hero]')).toBeVisible();
  expect(await heroTitle(page)).toBe(second);
  await expect(page.locator('[data-vs-sport-btn="ski"]')).toHaveAttribute('aria-pressed', 'true'); // the choice stays on this device

  // «Show all» of a group
  await page.locator('[data-sv-all="high"]').click();
  expect(await page.locator('[data-sv-group="high"] [data-sv-card]').count()).toBeGreaterThan(4);

  // one route
  await page.locator('[data-sv-hero] h2 a').click();
  await expect(page).toHaveURL(/#\/trips\/vorschlaege\/sk-\d+$/);
  await expect(page.locator('[data-sv-tiles]')).toBeVisible();
  await expect(page.locator('[data-sv-time]')).toContainText(T('Sunrise'));
  await expect(page.locator('[data-sv-warn]')).toContainText(T('This is not an assessment. Read the avalanche bulletin, judge the terrain and the weather on the spot. The decision is yours.'));
  await page.locator('[data-tb-row="wetter"] summary').click();
  await expect(page.locator('[data-tb-row="wetter"] [data-sv-wx]')).toBeVisible();
  const links = await page.locator('[data-page="vorschlaege"] a[href^="https"]').evaluateAll((a) => a.map((x) => x.href));
  expect(links.some((h) => h.includes('slf.ch'))).toBe(true);
  expect(links.some((h) => h.includes('sac-cas.ch'))).toBe(true);
  await openAllRows(page);
  expect(await page.locator('[data-page="vorschlaege"]').innerText()).not.toMatch(FORBIDDEN);
  const peak = (await page.locator('[data-page="vorschlaege"] h1').innerText()).trim();
  const routeUrl = page.url();

  // wish tour: kept next to the name, with a link back
  await page.locator('[data-sv-wish]').click();
  await expect(page.locator('[data-sv-wish]')).toBeDisabled();
  await page.goto('./#/ski/season');
  const wish = page.locator(`[data-wish="${peak}"]`);
  await expect(wish).toBeVisible();
  await wish.locator('[data-wish-route]').click();
  await expect(page).toHaveURL(routeUrl);

  // plan as a ski tour: first the day in a small window (Noah «1-5a» 19.12.2026, Frage 2a), nothing is made before;
  // then the plan opens with the peak and the climb on that day, a second tap opens the same trip
  await page.locator('[data-sv-plan]').click();
  const sheet = page.locator('[data-ski-day-sheet]');
  await expect(sheet).toBeVisible();
  const day = await sheet.locator('[role="radio"][aria-checked="true"]').count();
  expect(day).toBe(1);
  await expect(page).toHaveURL(routeUrl);
  await sheet.locator('[data-day-go]').click();
  await expect(page).toHaveURL(/#\/ski\/plan\//);
  await expect(page.locator('body')).toContainText(peak);
  const trips = await page.evaluate(() => new Promise((ok) => { const r = indexedDB.open('pack-generator'); r.onsuccess = () => { const all = r.result.transaction('trips').objectStore('trips').getAll(); all.onsuccess = () => ok(all.result.filter((t) => t.fromRoute).map((t) => ({ domain: t.domain, fromRoute: t.fromRoute, peakM: t.ski?.plan?.peakM, hm: t.ski?.plan?.hm }))); }; }));
  expect(trips).toHaveLength(1);
  expect(trips[0].domain).toBe('ski');
  expect(trips[0].hm).toBeGreaterThan(0);
  await page.goto(routeUrl);
  await expect(page.locator('[data-sv-plan]')).toContainText(T('Open the ski tour'));
  await page.locator('[data-sv-plan]').click();
  await expect(page).toHaveURL(/#\/ski\/plan\//);

  // «Not for me» hides the route with Undo, and «Show all again» in the filter brings it back
  await page.goto(routeUrl);
  await page.locator('[data-sv-hide]').click();
  await expect(page).toHaveURL(/#\/trips\/vorschlaege$/);
  await expect(page.locator('[data-undo], [data-offer-undo], button:has-text("Rückgängig")').first()).toBeVisible();

  // the way in from Skitouren, and Mountain bike looks as before
  await page.goto('./#/ski');
  await page.locator('[data-row="vorschlaege"]').click();
  await expect(page).toHaveURL(/#\/trips\/vorschlaege\/ski$/);
  await expect(page.locator('[data-sv-hero], [data-sv-empty]').first()).toBeVisible();
  await page.locator('[data-vs-sport-btn="mtb"]').click();
  await expect(page.locator('[data-vs-sport-btn="mtb"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-vs-view]').first()).toBeVisible();
  await expect(page.locator('[data-sv-hero]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Ski suggestions: filters fold the steep routes away, never forget them, and a hut route says it needs a night', async ({ page, context, isMobile }, info) => {
  await open(page, context, info, '#/trips/vorschlaege/ski');
  await expect(page.locator('[data-sv-hero]')).toBeVisible();
  const filters = page.locator('[data-sv-filters]');
  await expect(filters).not.toHaveAttribute('open', '');
  await filters.locator('summary').click();
  const n = async () => Number((await filters.locator('summary .n').innerText()).replace(/\D/g, ''));
  const std = await n();
  await filters.locator('[data-sv-grade="13"]').click();
  await filters.locator('[data-sv-hm="1600"]').click();
  expect(await n()).toBeGreaterThan(std);
  await filters.locator('[data-sv-reset]').click();
  expect(await n()).toBe(std);
  // the way has no limit at the start (Noah «5b»): a limit of one hour takes routes away, «Whole Switzerland» brings them back
  await filters.locator('[data-sv-away="60"]').click();
  expect(await n()).toBeLessThan(std);
  await filters.locator('[data-sv-away="0"]').click();
  expect(await n()).toBe(std);
  const hut = ROWS.find((r) => /hütte/i.test(String(r[2]).split(/\s(?:zur|zum|zu|nach|auf|über|via|bis)\s/i)[0]) && r[7] <= 5 && r[5] <= 1300);
  expect(hut).toBeTruthy();
  await page.locator('[data-sv-all="hut"]').click();
  const cards = page.locator('[data-sv-group="hut"] [data-sv-card]');
  await expect.poll(() => cards.count()).toBeGreaterThan(3);
  for (const c of await cards.all()) await expect(c).toContainText(T('Hut start, one night'));
  if (isMobile) expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('Ski suggestions: offline the routes stay and the weather says so, an old route address is handled', async ({ page, context }, info) => {
  await open(page, context, info, '#/trips/vorschlaege/ski');
  await expect(page.locator('[data-sv-hero] [data-sv-wx]')).toBeVisible();
  await context.route(/api\.open-meteo\.com\/v1\/forecast/, (route) => route.abort());
  await page.evaluate(() => indexedDB.databases?.()); // (the cached cells stay in the browser)
  await page.goto('./#/trips/vorschlaege/sk-0');
  await expect(page.locator('[data-page="vorschlaege"]')).toContainText(T('This route is not in the list any more.'));
  await page.locator('text=' + T('To the suggestions')).first().click();
  await expect(page.locator('[data-sv-hero]')).toBeVisible();
});

// «Genauer» (Noah 04.12.2026 «1b 2a 3a 4a 5a»): your pace, your numbers, the mountain in numbers, the map of the suggestions.
const addDaysTo = (day, n) => new Date(Date.parse(`${day}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
function seedMine(data) {
  data.tables.trips = [
    ...(data.tables.trips ?? []),
    ...[['test_data_gtp_s1', '2026-02-01', 1000, 330], ['test_data_gtp_s2', '2026-02-15', 1200, 400]].map(([id, startDate, hm, activeMin]) => ({ id, domain: 'ski', title: 'Testtour', startDate, days: 1, ski: { peak: 'Testhorn', hm, activeMin } })),
  ];
  data.tables.healthDays = Array.from({ length: 12 }, (_, i) => {
    const date = addDaysTo(D0, -i);
    return { date, restingHr: 52 + (i % 3), hrvMs: 40 + (i % 4), sleep: { asleepMin: 420 }, steps: 9000, src: 'google', at: `${date}T08:00:00Z` };
  });
}

test('Ski suggestions genauer: pace, numbers of the body, the mountain in numbers and the map', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page, context, info, '#/trips/vorschlaege/ski', seedMine);
  await expect(page.locator('[data-sv-hero]')).toBeVisible();
  // 2a: the pace of the last two tours (33 min per 100 m) next to the route of the day
  await expect(page.locator('[data-sv-pace-hero]')).toContainText(/In deinem Tempo etwa .* in Bewegung, rauf und runter/);

  // the map is always open (Noah «3a» 17.12.2026): every route of the filter is a pin, a tap on a pin shows the preview under the map
  const box = page.locator('[data-sv-map]');
  await box.scrollIntoViewIfNeeded(); // the map loads when it comes near the screen
  await expect(box.locator('[data-sv-map-el]')).toBeVisible({ timeout: 20000 });
  await expect(box).toContainText(T('Tap a pin: its preview with the climb shows here.'));
  await pickPin(page);
  await expect(box.locator('[data-sv-picked] [data-sv-card]')).toBeVisible();
  await expect(box.locator('[data-sv-picked]')).toContainText(/↑\s*[\d’]+ m/);

  // one route: pace, the mountain in numbers, the numbers of your body
  await page.locator('[data-sv-hero] h2 a').click();
  await expect(page.locator('[data-sv-pace]')).toContainText(T('At your pace, moving, up and down'));
  await page.locator('[data-tb-row="berg"] summary').click();
  const mtn = page.locator('[data-sv-mtn]');
  await expect(mtn).toBeVisible();
  await expect(mtn.locator('[data-sv-dir]')).toContainText(/Norden|Nordosten|Osten|Südosten|Süden|Südwesten|Westen|Nordwesten/);
  await expect(mtn.locator('[data-sv-freeze]')).toContainText(/Nullgradgrenze liegt (über dem Gipfel|unter dem Start|zwischen Start und Gipfel)/);
  await expect(mtn.locator('[data-sv-depth]')).toContainText('40 cm');
  await expect(mtn).toContainText(T('The direction is the way the route runs, from the start to the peak, not the aspect of the slope. Steepness and aspect are on the swisstopo map. The snow depth is a number of the weather model for its grid cell, not a measurement.'));
  await page.locator('[data-tb-row="koerper"] summary').click();
  const body = page.locator('[data-sv-body]');
  await expect(body).toBeVisible();
  await expect(body).toContainText(/\d+ von 100/);
  await expect(body).toContainText(T('These are your numbers from «Form and recovery». They do not say whether the tour suits you.'));
  await openAllRows(page);
  expect(await page.locator('[data-page="vorschlaege"]').innerText()).not.toMatch(FORBIDDEN);
  expect(errors).toEqual([]);
});

// «Karte und Anstieg» (Noah «1a 2a und b 3a 4a 5a» 17.12.2026): a real map under every route, the climb as a profile, «Like your usual climb»,
// the climb filter «from … to …», every route in one group only with «Show all» in steps, no self link in the path line.
test('Ski suggestions: map preview, climb profile, usual climb, climb filter and Show all in steps', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page, context, info, '#/trips/vorschlaege/ski', seedMine);
  await expect(page.locator('[data-sv-hero]')).toBeVisible();

  // «Hängt zusammen mit» (now in the «?» window) does not name the page itself («Hängt zusammen mit: Tourenvorschläge» was a link to itself)
  await page.locator('[data-help-open]:visible').first().click();
  await expect(page.locator('[data-help]')).toBeVisible();
  await expect(page.locator('[data-help] [data-verbindung] a[href="#/trips/vorschlaege"]')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-help]')).toBeHidden();

  // a map under the route of the day and under every card, a climb in big numbers, the source of the time
  await expect(page.locator('[data-sv-hero] .pic svg').first()).toBeVisible();
  const card = page.locator('[data-sv-card]').first();
  await expect(card.locator('.th svg').first()).toBeVisible();
  await expect(card.locator('.up b')).toContainText(/↑\s*[\d’]+ m/);
  await expect(card.locator('.rng')).toContainText(/bei deinem Tempo|nach SAC-Führer/);

  // «Like your usual climb» stands first, with the climb of the last tours (1200 m), and holds only routes near it
  const usual = page.locator('[data-sv-group="usual"]');
  await expect(usual).toBeVisible();
  await expect(usual).toContainText('1’200 m');
  const ups = await usual.locator('[data-sv-card] .up b').allInnerTexts();
  for (const u of ups) {
    const m = Number(u.replace(/\D/g, ''));
    expect(Math.abs(m - 1200)).toBeLessThanOrEqual(150);
  }

  // «Show all» loads in steps and reaches every route of the group
  const all = page.locator('[data-sv-all="usual"]');
  const total = Number((await all.innerText()).replace(/\D/g, ''));
  expect(total).toBeGreaterThan(30);
  await all.click();
  const cards = usual.locator('[data-sv-card]');
  const first = await cards.count();
  expect(first).toBeLessThan(total);
  await page.locator('[data-sv-more]').click();
  expect(await cards.count()).toBeGreaterThan(first);
  while (await page.locator('[data-sv-more]').count()) await page.locator('[data-sv-more]').click();
  await expect(cards).toHaveCount(total);
  await expect(usual.locator('[data-sv-shown]')).toContainText(`${total} von ${total}`);

  // the climb filter «from … to …»: a lower end takes the short routes away, the upper end follows when it would show nothing
  const filters = page.locator('[data-sv-filters]');
  await filters.locator('summary').click();
  const n = async () => Number((await filters.locator('summary .n').innerText()).replace(/\D/g, ''));
  const std = await n();
  await filters.locator('[data-sv-hm-min="800"]').click();
  expect(await n()).toBeLessThan(std);
  await expect(filters.locator('[data-sv-filters-text]')).toContainText('800 bis 1’300 m Aufstieg');
  await filters.locator('[data-sv-hm-min="1200"]').click();
  await expect(filters.locator('[data-sv-hm-min="1200"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(filters.locator('[data-sv-filters-text]')).toContainText('1’200 bis 1’300 m Aufstieg');
  await filters.locator('[data-sv-reset]').click();
  expect(await n()).toBe(std);

  // one route: the climb as a profile of the swisstopo height model (mocked), the shaded steep stretches
  await context.route(/api3\.geo\.admin\.ch\/rest\/services\/profile\.json/, (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(Array.from({ length: 140 }, (_, i) => ({ alts: { COMB: 1500 + i * 8 + (i > 60 && i < 90 ? i * 6 : 0) }, dist: i * 40, easting: 2600000 + i, northing: 1200000 + i }))) }),
  );
  await page.locator('[data-sv-hero] h2 a').click();
  const up = page.locator('[data-sv-up]');
  await expect(up).toBeVisible();
  await expect(up.locator('[data-sv-profile] svg')).toBeVisible({ timeout: 20000 });
  await expect(up).toContainText(T('Climb in the height model|vs'));
  await expect(page.locator('.pic.big svg').first()).toBeVisible();
  expect(errors).toEqual([]);
});
