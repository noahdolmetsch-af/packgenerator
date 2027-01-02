// Bereich: Touren
// «Neue Tour» bei Skitouren (Noah 05.12.2026 «1-5a»): under the sport the block «Welcher Berg?»: the wish tour first with its tag, «Take this route»
// fills name, day and the route into the window, the numbers of the weather model for the day of the tour stand under the row, «Create trip» makes
// the trip with the route and the ski fields; «Other mountain» takes the choice back; «Suggestion in a minute» takes the first route; another
// sport has no mountain block. German UI, fictional data; the clock stands on Saturday 12 December 2026, 09:00; Open-Meteo is mocked.
import { test, expect } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { importAndSettle } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
const base = JSON.parse(readFileSync(fileURLToPath(new URL('./fixture.json', import.meta.url)), 'utf8'));
const D0 = '2026-12-12';
const HOME = { name: 'test_data_gtp_ Heimort', lat: 47.39, lon: 8.04 };
const WISH = { id: 'test_data_gtp_w1', name: 'Bälmeten', routeId: 'sk-874' };

function fixture(path) {
  const data = structuredClone(base);
  data.tables.settings = [...(data.tables.settings ?? []).filter((s) => s.key !== 'homePlace' && s.key !== 'ski.wishes'), { key: 'homePlace', value: HOME }, { key: 'ski.wishes', value: [WISH] }];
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
      daily: { time: days, sunshine_duration: days.map(() => 7 * 3600), snowfall_sum: days.map((d) => (d === D0 ? 10 : 0)), temperature_2m_max: days.map(() => 2), temperature_2m_min: days.map(() => -4), wind_speed_10m_max: days.map(() => 20) },
      hourly: { time: days.flatMap((d) => [`${d}T00:00`, `${d}T12:00`]), freezing_level_height: days.flatMap(() => [1800, 2200]), snow_depth: days.flatMap(() => [0.3, 0.4]) },
    });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(Array.from({ length: n }, one)) });
  });
}

async function openDialog(page, context, info) {
  await context.route(/^https?:\/\/(?!localhost[:/])(?!api\.open-meteo\.com\/v1\/forecast)/, (route) => route.abort());
  await mockWeather(context);
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date(`${D0}T09:00:00+01:00`));
  const file = info.outputPath('neue-tour-ski-fixture.json');
  fixture(file);
  await page.goto('./');
  await importAndSettle(page, file);
  await page.goto('./#/pack');
  await page.getByRole('button', { name: new RegExp(`^${T('New')}`) }).first().click();
  await page.locator('dialog.new').getByRole('button', { name: new RegExp(`^${T('Plan a trip')}`) }).click();
  const dlg = page.locator('dialog.trip-dlg');
  await expect(dlg).toBeVisible();
  return dlg;
}

const skiChip = (dlg) => dlg.locator('.areas .tp-chip', { hasText: T('Ski touring') }).or(dlg.locator('.areas .tp-chip', { hasText: /Skitour/ })).first();
const tripsOf = (page) => page.evaluate(() => new Promise((ok) => { const r = indexedDB.open('pack-generator'); r.onsuccess = () => { const all = r.result.transaction('trips').objectStore('trips').getAll(); all.onsuccess = () => ok(all.result); }; }));

// Noah «1a» 02.01.2027: route, template and intent stand behind the closed line «Schneller starten»
async function openFast(dlg) {
  const head = dlg.locator('[data-fast-head]');
  if ((await head.getAttribute('aria-expanded')) !== 'true') await head.click();
}

test('Neue Tour Ski: wish tour first, take the mountain, numbers of the day, the trip comes with the route', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const dlg = await openDialog(page, context, info);

  // another sport has no mountain block; Skitouren has it, with the wish tour first
  await expect(dlg.locator('[data-route-block]')).toHaveCount(1);
  await expect(dlg.locator('#ski-routen-h')).toHaveCount(0);
  await skiChip(dlg).click();
  await openFast(dlg);
  const block = dlg.locator('#ski-routen-h');
  await expect(block).toHaveText(T('Which mountain?'));
  const rows = dlg.locator('[data-route-row]');
  await expect(rows.first()).toBeVisible();
  expect(await rows.count()).toBeGreaterThanOrEqual(3);
  await expect(rows.first()).toContainText('Bälmeten');
  await expect(rows.first()).toContainText(T('Wish tour|ski'));
  await expect(rows.first()).toContainText(/↑\s*[\d’]+ m/);
  await expect(rows.first()).toContainText(/WS/);
  await expect(rows.first().locator('.rb-chip').first()).toContainText(/Anfahrt etwa/);
  await expect(dlg.locator('[data-ski-all]')).toHaveAttribute('href', '#/trips/vorschlaege/ski');

  // the day of the tour: the numbers of the model for that day
  await dlg.locator('input[type="date"]').fill(D0);
  await rows.first().locator('[data-route-pick]').click();
  await expect(dlg.locator('[data-route-picked]')).toContainText('Bälmeten');
  await expect(dlg.getByLabel(T('Name'), { exact: true })).toHaveValue('Bälmeten');
  const nums = dlg.locator('[data-ski-numbers]');
  await expect(nums).toContainText(T('Fresh snow {cm} cm').replace('{cm}', '10'));
  await expect(nums).toContainText(T('Freezing level {m} m').replace('{m}', '2’200'));
  await expect(nums).toContainText(T('Snow depth in the model {cm} cm').replace('{cm}', '40'));
  await expect(nums).not.toContainText(/\b(sicher|ideal|machbar|empfohlen|optimal)\b/i);
  await expect(dlg.locator('[data-ski-bulletin]')).toHaveAttribute('href', /slf\.ch/);

  // a day the model does not reach: no numbers, and the line says why
  await dlg.locator('input[type="date"]').fill('2026-12-30');
  await expect(nums).toContainText(T('The weather model reaches only today and the next two days. For this day there are no numbers yet.'));

  // the choice can be taken back, and the list is there again
  await dlg.locator('[data-route-change]').click();
  await expect(dlg.locator('[data-route-picked]')).toHaveCount(0);
  await expect(rows.first()).toBeVisible();
  await rows.first().locator('[data-route-pick]').click();

  // «Create trip»: the trip comes with the route and the ski fields
  await dlg.getByRole('button', { name: T('Create trip'), exact: true }).click();
  await expect(dlg).toBeHidden();
  await expect.poll(async () => (await tripsOf(page)).filter((x) => x.fromRoute === 'sk-874').length).toBe(1);
  const made = (await tripsOf(page)).find((x) => x.fromRoute === 'sk-874');
  expect(made.title).toBe('Bälmeten');
  expect(made.domain).toBe('ski');
  expect(made.sport).toBe('ski');
  expect(made.route.line.length).toBeGreaterThan(10);
  expect(made.ski.plan.peakM).toBeGreaterThan(2000);
  expect(made.ski.plan.hm).toBeGreaterThan(500);
  expect(made.days).toBe(1);
  expect(errors).toEqual([]);
});

test('Neue Tour Ski: Suggestion in a minute takes the first mountain; a bike sport has no mountain block', async ({ page, context }, info) => {
  const dlg = await openDialog(page, context, info);
  await skiChip(dlg).click();
  await openFast(dlg);
  await expect(dlg.locator('[data-route-row]').first()).toBeVisible();
  // another sport: the mountain block goes away, the bike block comes
  await dlg.locator('.areas .tp-chip', { hasText: /Fahrrad/ }).first().click();
  await expect(dlg.locator('#ski-routen-h')).toHaveCount(0);
  await skiChip(dlg).click();
  await openFast(dlg);
  await expect(dlg.locator('#ski-routen-h')).toBeVisible();
  await dlg.locator('[data-suggest-start]').click();
  await expect.poll(async () => (await tripsOf(page)).filter((x) => /^sk-/.test(x.fromRoute ?? '')).length).toBe(1);
  const made = (await tripsOf(page)).find((x) => /^sk-/.test(x.fromRoute ?? ''));
  expect(made.route.line.length).toBeGreaterThan(10);
  expect(made.sport).toBe('ski');
});
