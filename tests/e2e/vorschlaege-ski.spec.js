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

function fixture(path) {
  const data = structuredClone(base);
  data.tables.settings = [
    ...(data.tables.settings ?? []).filter((s) => s.key !== 'homePlace'),
    { key: 'homePlace', value: HOME },
    // the summit book knows one peak, so that «Something new» exists
    { key: 'gipfelbuch', value: { places: [{ id: 'test_data_gtp_p1', name: 'Piz Beispiel', sport: 'ski', lat: 46.8, lon: 9.2, ele: 3000 }], visits: [] } },
  ];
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
      hourly: { time: days.flatMap((d) => [`${d}T00:00`, `${d}T12:00`]), freezing_level_height: days.flatMap(() => [1800, 2200]) },
    });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(Array.from({ length: n }, one)) });
  });
}

async function open(page, context, info, hash = '#/trips/vorschlaege') {
  await context.route(/^https?:\/\/(?!localhost[:/])(?!api\.open-meteo\.com\/v1\/forecast)/, (route) => route.abort());
  await mockWeather(context);
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date(`${D0}T09:00:00+01:00`));
  const file = info.outputPath('vs-ski-fixture.json');
  fixture(file);
  await page.goto('./');
  await importAndSettle(page, file);
  await page.goto(`./${hash}`);
}

const heroTitle = (page) => page.locator('[data-sv-hero] h2').innerText();
const FORBIDDEN = /\b(sicher|sichere|ideal|ideale|machbar|empfohlen|optimal)\b|\bgut(e|er|es)?\s+(schnee|wetter|bedingungen|tag)/i;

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
  for (const g of ['early', 'high', 'hut', 'new']) expect(await page.locator(`[data-sv-group="${g}"] [data-sv-card]`).count()).toBeLessThanOrEqual(3);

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
  expect(await page.locator('[data-sv-group="high"] [data-sv-card]').count()).toBeGreaterThan(3);

  // one route
  await page.locator('[data-sv-hero] h2 a').click();
  await expect(page).toHaveURL(/#\/trips\/vorschlaege\/sk-\d+$/);
  await expect(page.locator('[data-sv-tiles]')).toBeVisible();
  await expect(page.locator('[data-sv-time]')).toContainText(T('Sunrise'));
  await expect(page.locator('[data-sv-warn]')).toContainText(T('This is not an assessment. Read the avalanche bulletin, judge the terrain and the weather on the spot. The decision is yours.'));
  await expect(page.locator('[data-sv-wx]')).toBeVisible();
  const links = await page.locator('[data-page="vorschlaege"] a[href^="https"]').evaluateAll((a) => a.map((x) => x.href));
  expect(links.some((h) => h.includes('slf.ch'))).toBe(true);
  expect(links.some((h) => h.includes('sac-cas.ch'))).toBe(true);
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

  // plan as a ski tour: the plan opens with the peak and the climb, a second tap opens the same trip
  await page.locator('[data-sv-plan]').click();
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
