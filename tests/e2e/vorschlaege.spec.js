// «Tourenvorschläge» (Noah 05.11.2026 «1a 2a 3a»; 23.11.2026 100 Touren): the page with its tours, filters (canton, kind, fitness, skill, time),
// one tour with map, profile and «Why this suggestion?», «Not for me» with Undo. Independent of the month: snow only moves tours
// between two groups. The expected counts come from the app's own data (not from its rules: plain specs never import *.svelte.js).
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import FIRST200 from '../../src/lib/vorschlaege/data/netz.js';
import MORE from '../../src/lib/vorschlaege/data/netz-mehr.js';
import OSM from '../../src/lib/vorschlaege/data/osm.js';
import { daysOf } from '../../src/lib/vorschlaege/tage.js';
import { anreiseOf, withinTravel } from '../../src/lib/vorschlaege/anreise.js';
import { fileURLToPath } from 'node:url';
import { ready, importAndSettle } from './settle.js';
import { cellOf, cellsOf, addDays } from '../../src/lib/vorschlaege/wetter.js';

import { encodePolyline } from '../../src/lib/spur/polyline.js';

// On a phone «Dream», «GPX» and «Not for me» sit behind the «…» of the action row (F3, Noah 29.12.2026); on a computer they are buttons
async function act(page, key) {
  const direct = page.locator(`[data-vs-${key}]`);
  if (await direct.count()) return direct.click();
  await page.locator('[data-vs-acts] button.dots').click();
  await expect(page.locator(`[data-menu="${key}"]`)).toBeVisible();
  await page.locator(`[data-menu="${key}"]`).click();
}

const FIX = fileURLToPath(new URL('../fixtures/gesamttest/test_data_gtp_daten.json', import.meta.url));
const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');

// Noah 24.11.2026 «1-5a» (impeccable): on a phone the filters sit in a sheet («Change ›»), the list shows ten tours and «Show {n} more»
const openF = async (page) => {
  if ((await page.locator('[data-vs-filters-open]').isVisible()) && !(await page.locator('[data-vs-filters-sheet]').count())) await page.locator('[data-vs-filters-open]').click();
};
const closeF = async (page) => {
  if (await page.locator('[data-vs-filters-sheet]').count()) await page.locator('[data-vs-filters-done]').click();
  await expect(page.locator('[data-vs-filters-sheet]')).toHaveCount(0);
};
const fclick = async (page, sel) => {
  await openF(page);
  await page.locator(sel).click();
};
/** The number in «{n} tours» (all tours of the list, not only the ones shown). */
const totalN = async (page) => Number((await page.locator('[data-vs-count]').innerText()).match(/\d+/)[0]);
const total = (page, n) => expect(page.locator('[data-vs-count]')).toHaveText(T('{n} tours').replace('{n}', String(n)));
/** Taps «Show {n} more» until every card is there. */
const showAll = async (page) => {
  await closeF(page);
  for (let i = 0; i < 30 && (await page.locator('[data-vs-more]').count()); i++) await page.locator('[data-vs-more]').click();
};
// Noah 24.11.2026 «ziel 3 mal so viele touren»: the page shows the stages of both files and the day tours made of them
const STAGES = [...FIRST200, ...MORE];
const TOURS = [...STAGES, ...OSM, ...daysOf(STAGES)]; // the tours from OpenStreetMap come after the official stages; day tours are made of official stages only
const hard = TOURS.filter((x) => x.cond === 'difficult');
const hardDots = hard.filter((x) => !x.days); // the map draws the stages, not the day tours
const NEAREST = hard.filter((x) => x.dz === Math.min(...hard.map((y) => y.dz))).map((x) => x.id); // the stage and its day tours start at the same place
const FIRST = [...hard].sort((a, b) => a.dz - b.dz)[0].id; // nearest hard tour from Zurich main station (no home place)

test('Tour suggestions: 600 tours, filters, one tour, hide and undo', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));

  // the way in: Touren › Träume has the button
  await page.goto('./#/trips/dreams');
  await ready(page);
  await page.locator('[data-dreams-suggest]').click();
  await page.locator('[data-vs-view="list"]').click();
  await expect(page.locator('[data-page="vorschlaege"] h1')).toHaveText(T('Tour suggestions'));
  const tours = page.locator('[data-vs-tour]');
  expect(TOURS.length).toBeGreaterThanOrEqual(600);
  await total(page, hard.length); // only hard for fitness at the start
  await openF(page);
  await expect(page.locator('[data-vs-filters] [data-vs-cond="difficult"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-vs-filters] [data-vs-cond="medium"]')).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('[data-vs-filters] [data-vs-tech="any"]')).toHaveAttribute('aria-pressed', 'true');
  await closeF(page);
  // nearest first: the first card is the nearest hard tour (from Zurich main station without a home place)
  expect(NEAREST).toContain(await tours.first().getAttribute('data-vs-tour'));

  // canton, fitness and skill filters
  await fclick(page, '[data-vs-region="gr"]');
  await total(page, hard.filter((x) => x.region === 'gr').length);
  await fclick(page, '[data-vs-region="gr"]');
  await fclick(page, '[data-vs-cond="medium"]');
  await fclick(page, '[data-vs-cond="easy"]');
  await total(page, TOURS.length);
  await fclick(page, '[data-vs-tech="difficult"]');
  await total(page, TOURS.filter((x) => x.tech === 'difficult').length);
  await fclick(page, '[data-vs-tech="any"]');
  await fclick(page, '[data-vs-region="zh"]');
  await fclick(page, '[data-vs-cond="medium"]');
  await fclick(page, '[data-vs-cond="easy"]');
  await fclick(page, '[data-vs-tech="difficult"]');
  await expect(page.getByText(T('No tour fits these filters.'))).toBeVisible(); // Zurich has no tour hard for skill
  await closeF(page);
  await page.getByRole('button', { name: T('Reset filters') }).click();
  await total(page, hard.length);

  // the journey: a line on every card; «up to 1 h» keeps the tours whose journey (there or back) is that short; the car is quicker
  await expect(page.locator('[data-vs-tour]').first().locator('[data-vs-trip]')).toBeVisible();
  const within = (mode, max) => hard.filter((x) => withinTravel(anreiseOf(x, null, mode), max)).length;
  await fclick(page, '[data-vs-travel-max="60"]');
  await total(page, within('pt', 60));
  await fclick(page, '[data-vs-mode="car"]');
  await total(page, within('car', 60));
  expect(within('car', 60)).toBeGreaterThanOrEqual(within('pt', 60));
  await fclick(page, '[data-vs-mode="pt"]');
  await fclick(page, '[data-vs-travel-max="any"]');
  await total(page, hard.length);

  // «For you»: the line says what is known; «Doable today» starts off, and without a free window or a form answer it keeps every tour
  await expect(page.locator('[data-vs-you]')).toBeVisible();
  await expect(page.locator('[data-vs-you-line]')).not.toBeEmpty();
  await expect(page.locator('[data-vs-today]')).toHaveAttribute('aria-pressed', 'false');
  await fclick(page, '[data-vs-today]');
  await expect(page.locator('[data-vs-today]')).toHaveAttribute('aria-pressed', 'true');
  await expect(tours.first()).toBeVisible();
  await fclick(page, '[data-vs-today]');
  await total(page, hard.length);

  // time and kind (all fitness levels, so that the short downhill is in)
  await fclick(page, '[data-vs-cond="medium"]');
  await fclick(page, '[data-vs-cond="easy"]');
  await fclick(page, '[data-vs-hours="2"]');
  // up to 2 hours: some tours, not all (the rule itself is tested in tests/vorschlaege.test.js; regeln.js cannot be imported here)
  await expect.poll(() => totalN(page)).toBeLessThan(TOURS.length);
  expect(await totalN(page)).toBeGreaterThan(0);
  await fclick(page, '[data-vs-hours="any"]');
  await fclick(page, '[data-vs-art="downhill"]');
  await total(page, TOURS.filter((x) => x.kind === 'descent').length);
  await fclick(page, '[data-vs-art="downhill"]');
  await expect(page.locator('[data-vs-start]')).toContainText(T('Set your home place and you can choose how far the start may be.'));
  await fclick(page, '[data-vs-cond="medium"]');
  await fclick(page, '[data-vs-cond="easy"]');
  await total(page, hard.length);

  await closeF(page);
  // the map: the same tours, one dot each, a tap on a dot opens the tour, a tap on a canton filters
  await page.locator('[data-vs-view="map"]').click();
  await page.mouse.move(2, 2); // the list got shorter: the pointer would rest over a dot and open its card
  await expect(page.locator('[data-vs-karte] svg')).toBeVisible();
  await expect(page.locator('[data-vs-karte] a[href^="#/trips/vorschlaege/"]')).toHaveCount(hardDots.length);
  // the hover card (Noah 23.11.2026): the mouse over a dot shows title, km, time and climb; on a phone the first tap shows it and does not open the tour yet
  const near = TOURS.find((x) => x.id === FIRST);
  const dot = page.locator(`[data-vs-dot="${FIRST}"]`);
  await dot.scrollIntoViewIfNeeded();
  if (info.project.name === 'phone') {
    await dot.tap({ force: true }); // a real touch tap (it also focuses the link): the first tap shows the card
  } else {
    await dot.hover({ force: true });
  }
  const tip = page.locator('[data-vs-tip]');
  await expect(tip).toBeVisible();
  await expect(tip).toHaveAttribute('data-vs-tip', FIRST);
  await expect(tip).toContainText(near.title);
  await expect(tip).toContainText('km');
  await expect(tip).toContainText(`+`);
  await expect(tip.locator('a.topen')).toHaveAttribute('href', `#/trips/vorschlaege/${FIRST}`);
  expect(await page.evaluate(() => location.hash)).toBe('#/trips/vorschlaege');
  if (info.project.name !== 'phone') {
    await page.mouse.move(2, 2);
    await expect(tip).toHaveCount(0);
  }
  // «map on top» (Noah 23.11.2026) on a phone: the map stands above the filters. On a computer (Noah 30.11.2026 «2b»): the filters are a narrow
  // column on the left and the map or the list stands next to it, at the same height, so the tours are on the first screen
  const filtersBox = page.locator('[data-vs-filters], [data-vs-filters-sum]').first();
  if (info.project.name === 'phone') {
    expect((await page.locator('[data-vs-karte]').boundingBox()).y).toBeLessThan((await filtersBox.boundingBox()).y);
  } else {
    const fb = await filtersBox.boundingBox();
    const mb = await page.locator('[data-vs-karte]').boundingBox();
    expect(fb.x + fb.width).toBeLessThanOrEqual(mb.x);
    expect(fb.width).toBeLessThanOrEqual(320);
  }
  await page.locator('[data-vs-view="list"]').click();
  if (info.project.name === 'phone') {
    expect((await filtersBox.boundingBox()).y).toBeLessThan((await page.locator('[data-vs-tour]').first().boundingBox()).y);
  } else {
    const fb = await filtersBox.boundingBox();
    const cb = await page.locator('[data-vs-tour]').first().boundingBox();
    expect(fb.x + fb.width).toBeLessThanOrEqual(cb.x);
    expect(cb.y).toBeLessThan(800); // the first tour is on the first screen
  }
  await page.locator('[data-vs-view="map"]').click();
  await page.mouse.move(2, 2); // the map is back under the resting pointer: it would open the card of a dot
  await page.locator('[data-vs-kt="gr"]').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-vs-karte] a[href^="#/trips/vorschlaege/"]')).toHaveCount(hardDots.filter((x) => x.region === 'gr').length);
  await page.locator('[data-vs-kt="gr"]').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-vs-karte] a[href^="#/trips/vorschlaege/"]')).toHaveCount(hardDots.length);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  await page.locator('[data-vs-view="list"]').click();

  // one tour: the hardest of the pilot, with warning, profile and the reasons
  await showAll(page);
  await page.locator('[data-vs-tour="sm-332"] a.tl').click();
  await expect(page.locator('[data-page="vorschlaege"] h1')).toContainText('Davos');
  await expect(page.locator('[data-vs-map]')).toBeVisible();
  // the line stands out (thick, strong colour, km marks) and the ground is chosen with the map's own layers button (no second chip row)
  await expect(page.locator('[data-vs-map] svg.over.strong path.line')).toHaveCount(1);
  await expect(page.locator('[data-vs-map] svg.over .kmt').first()).toBeAttached();
  await expect(page.locator('[data-vs-grounds]')).toHaveCount(0);
  await page.locator('[data-vs-map] [data-map-layers]').click();
  await page.locator('[data-vs-map] [data-map-ground-pick="swissimage"]').click();
  await page.locator('[data-vs-map] [data-map-layers]').click(); // the list closes after a choice
  await expect(page.locator('[data-vs-map] [data-map-ground-pick="swissimage"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-vs-map] [data-map-ground-pick="auto"]').click();
  // the warning is said once: as the first red line of «Does the tour fit me?», not as a second box
  await expect(page.locator('[data-vs-why] ul > li.bad').first()).toBeVisible();
  await expect(page.locator('[data-vs-warn]')).toHaveCount(0);
  // the shared profile (steepness colours) and the ground strip under it; the profile and the map show the same place
  await expect(page.locator('[data-profile] svg').first()).toBeVisible();
  await expect(page.locator('[data-vs-ground-strip]')).toBeVisible();
  await expect(page.locator('[data-map-marker]')).toHaveCount(0);
  await page.locator('[data-profile-box]').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('[data-vs-map] [data-map-marker]')).toHaveCount(1);
  // the steepest pieces: tap one, it is lit on the map and the profile zooms in; tap again, back to the whole tour
  await expect(page.locator('[data-vs-steep]')).toBeVisible();
  const items = page.locator('[data-vs-steep-item]');
  expect(await items.count()).toBeGreaterThan(0);
  expect(await items.count()).toBeLessThanOrEqual(3);
  await expect(page.locator('[data-map-lit]')).toHaveCount(0);
  await items.first().click();
  await expect(items.first()).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-vs-map] [data-map-lit]')).toHaveCount(1);
  await expect(page.locator('[data-profile-whole]')).toBeEnabled();
  await items.first().click();
  await expect(page.locator('[data-map-lit]')).toHaveCount(0);
  await expect(page.locator('[data-vs-why]')).toContainText(T('Does the tour fit me?'));
  await expect(page.locator('[data-vs-facts]')).toContainText('33 km');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);

  // choose the lines: «Snow» off, the line is gone
  await page.locator('[data-vs-lines] summary').click();
  const whyN = await page.locator('[data-vs-why] ul > li').count();
  await page.locator('[data-vs-line="snow"]').uncheck();
  await expect(page.locator('[data-vs-why] ul > li')).toHaveCount(whyN - 1);
  // with the snow line off the warning is not lost: the red box takes it over
  await expect(page.locator('[data-vs-warn]')).toBeVisible();
  await page.locator('[data-vs-line="snow"]').check();
  await expect(page.locator('[data-vs-warn]')).toHaveCount(0);

  // keep as a dream
  await act(page, 'dream');
  await expect(page.getByRole('status').filter({ hasText: T('Open Dreams') })).toBeVisible();

  // not for me, then undo
  await act(page, 'hide');
  await expect(page).toHaveURL(/#\/trips\/vorschlaege$/);
  await total(page, hard.length - 1);
  await page.getByRole('button', { name: T('Undo') }).click();
  await total(page, hard.length);
  expect(errors).toEqual([]);
  void info;
});

// «Wetter» (Noah 24.11.2026 «a»): the forecast of one request for all starts; the tour next to Zurich gets heavy rain today, all others a good week
test('Tour suggestions: weather light on every tour, best day, filter by day, the week on a tour', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/');
  const today = await page.evaluate(() => new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Zurich' }));
  const cells = cellsOf(TOURS);
  const rainy = cells.indexOf(cellOf(TOURS.find((x) => x.id === FIRST)));
  const times = Array.from({ length: 19 }, (_, i) => addDays(today, i - 2));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!api\.open-meteo\.com\/v1\/forecast)/, (r) => r.abort());
  // the hourly forecast of a tour start (the weather core): cold, dry, rain from 13:00 today
  const off = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich', timeZoneName: 'longOffset' }).formatToParts(new Date()).find((p) => p.type === 'timeZoneName').value.replace('GMT', '') || '+00:00';
  const t0 = Date.parse(`${addDays(today, -1)}T00:00:00${off}`) / 1000;
  const hrs = Array.from({ length: 24 * 19 }, (_, i) => t0 + i * 3600);
  const wetHour = (s) => s >= Date.parse(`${today}T13:00:00${off}`) / 1000 && s < Date.parse(`${today}T20:00:00${off}`) / 1000;
  const core = () => ({
    latitude: 47, longitude: 8, elevation: 500, utc_offset_seconds: (off === '+02:00' ? 7200 : 3600),
    hourly: { time: hrs, temperature_2m: hrs.map(() => 6), apparent_temperature: hrs.map(() => 5), precipitation_probability: hrs.map((s) => (wetHour(s) ? 90 : 5)), precipitation: hrs.map((s) => (wetHour(s) ? 1.5 : 0)), weather_code: hrs.map((s) => (wetHour(s) ? 63 : 3)), wind_speed_10m: hrs.map(() => 10), wind_gusts_10m: hrs.map(() => 20), wind_direction_10m: hrs.map(() => 270), cape: hrs.map(() => 0), freezing_level_height: hrs.map(() => 2500), visibility: hrs.map(() => 20000), snowfall: hrs.map(() => 0), snow_depth: hrs.map(() => 0), snowfall_height: hrs.map(() => null) },
    daily: { time: Array.from({ length: 19 }, (_, i) => t0 + i * 86400), sunrise: Array.from({ length: 19 }, (_, i) => t0 + i * 86400 + 7 * 3600), sunset: Array.from({ length: 19 }, (_, i) => t0 + i * 86400 + 17 * 3600), uv_index_max: Array.from({ length: 19 }, () => 2) },
  });
  await context.route(/api\.open-meteo\.com\/v1\/forecast/, (route) => {
    const q = new URL(route.request().url()).searchParams;
    if (q.get('hourly')) return route.fulfill({ json: core() });
    const n = q.get('latitude').split(',').length;
    const place = (i) => ({
      elevation: 500,
      daily: {
        time: times,
        weather_code: times.map(() => 3),
        temperature_2m_max: times.map(() => 14),
        temperature_2m_min: times.map(() => 5),
        precipitation_sum: times.map((d) => (i === rainy && d === today ? 12 : 0)),
        precipitation_probability_max: times.map(() => 10),
        wind_gusts_10m_max: times.map(() => 20),
      },
    });
    return route.fulfill({ json: Array.from({ length: n }, (_, i) => place(i)) });
  });
  await page.goto('./#/trips/vorschlaege');
  await ready(page);
  await page.locator('[data-vs-view="list"]').click();
  const tours = page.locator('[data-vs-tour]');
  await total(page, hard.length);
  await showAll(page);
  const first = page.locator(`[data-vs-tour="${FIRST}"]`);
  // the light: today bad (rain), tomorrow and the day after fit; the best day is tomorrow
  await expect(first.locator('[data-vs-wx]')).toContainText(`${T('Today|tour')} ${T('Rain|wx')}`);
  await expect(first.locator('[data-vs-wx] [data-wx-level="bad"]')).toHaveCount(1);
  await expect(first.locator('[data-vs-wx] [data-wx-level="good"]')).toHaveCount(2);
  await expect(first.locator('[data-vs-wx-best]')).toContainText(T('Best day: {day}').replace(' {day}', ''));
  // every tour has its light line (all starts were in the one answer)
  await expect(page.locator('[data-vs-wx]')).toHaveCount(hard.length);

  // the filter «Today»: the tour with heavy rain is gone, the others stay; «Any» brings it back
  await fclick(page, '[data-vs-wday="today"]');
  await expect(first).toHaveCount(0);
  await expect(tours.first()).toBeVisible();
  const n = await totalN(page);
  expect(n).toBeGreaterThan(0);
  expect(n).toBeLessThan(hard.length);
  await fclick(page, '[data-vs-wday="tomorrow"]');
  await expect(first).toHaveCount(1);
  await fclick(page, '[data-vs-wday="any"]');
  await total(page, hard.length);

  await closeF(page);
  // the map: a ring around each dot with the light of today (the same traffic light as in the list)
  await page.locator('[data-vs-view="map"]').click();
  // the rainy cell holds every hard tour whose start lies in it (more tours than before, several share a cell)
  await expect(page.locator('[data-vs-ring="bad"]')).toHaveCount(hardDots.filter((x) => cellOf(x) === cellOf(TOURS.find((y) => y.id === FIRST))).length);
  expect(await page.locator('[data-vs-ring="good"]').count()).toBeGreaterThan(0);
  await expect(page.locator('[data-vs-ring-key]')).toBeVisible();
  await page.locator('[data-vs-view="list"]').click();

  // one tour: the week with the best day, and the line in «Why this suggestion?»
  await first.locator('a.tl').click();
  const week = page.locator('[data-vs-wx-week]');
  await expect(week).toBeVisible();
  await expect(week.locator('ul.wxweek li')).toHaveCount(7);
  await expect(week.locator('ul.wxweek li').first()).toHaveAttribute('data-wx-level', 'bad');
  await expect(week.locator('[data-vs-wx-best]')).toContainText(T('Best day: {day}').replace(' {day}', ''));
  // the sheet on top: the row of figures also holds the fitness and the weather of today (rain, with the best day)
  await expect(page.locator('[data-vs-facts] [data-vs-fact="level"]')).toBeVisible();
  await expect(page.locator('[data-vs-facts] [data-vs-fact="weather"] [data-wx-level="bad"]')).toHaveCount(1);
  await expect(page.locator('[data-vs-facts] [data-vs-fact="weather"] small')).toContainText(T('Best day: {day}').replace(' {day}', ''));
  // start time (the hourly forecast: dry in the morning, rain from 13:00) and what to wear (cold: gloves)
  await expect(week.locator('[data-vs-wx-starts] li')).toHaveCount(3);
  await expect(week.locator('[data-vs-wx-start="best"]')).toHaveCount(1);
  await expect(week.locator('[data-vs-wx-wear]')).toBeVisible();
  await expect(week.locator('[data-vs-wx-wear] a')).toHaveAttribute('href', '#/wardrobe');
  // rain today, dry tomorrow: the page judges the tour for the day of the best start (Noah «2a» 29.12.2026) and says so; the weather line names that day
  await expect(page.locator('[data-vs-fit-day]')).toContainText(T('Judged for {day}, the day with the best start.').split(' {day}')[0]);
  await expect(page.locator('[data-vs-why] li').filter({ hasText: T('The forecast for {day} fits this tour.').split(' {day}')[0] })).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('Tour suggestions: new ground (filter, grey line, passes and peaks, goal of the month)', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/');
  await ready(page);
  // two fictional rides: 80 % of one tour (its pass at the end stays new) and the first part of a tour over a pass (reached)
  const A = TOURS.find((x) => x.id === 'sm-33');
  const B = TOURS.find((x) => x.id === 'sm-205');
  const part = (t, f) => t.line.slice(0, Math.floor(t.line.length * f));
  await page.evaluate(
    (rows) =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => bad(r.error);
        r.onsuccess = () => {
          const tx = r.result.transaction('activities', 'readwrite');
          for (const row of rows) tx.objectStore('activities').put(row);
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => bad(tx.error);
        };
      }),
    [
      { id: '9101', day: '2026-10-03', kind: 'bike', type: 'MountainBikeRide', name: 'Testfahrt A', km: 35, line: encodePolyline(part(A, 0.8)) },
      { id: '9102', day: '2026-10-10', kind: 'bike', type: 'MountainBikeRide', name: 'Testfahrt B', km: 20, line: encodePolyline(part(B, 0.6)) },
    ],
  );
  // the rows went straight into IndexedDB (not through the app), so the app starts again and checks its summary table, as after a restart
  await page.reload();
  await page.goto('./#/trips/vorschlaege');
  await ready(page);
  await page.locator('[data-vs-view="list"]').click();
  await openF(page);
  const group = page.locator('[data-vs-neu-group]');
  await expect(group).toBeVisible();
  await expect(group.locator('[data-vs-neu="any"]')).toHaveAttribute('aria-pressed', 'true');
  const tours = page.locator('[data-vs-tour]');
  const all = hard.length;
  await total(page, all);

  // the card of the first tour: its pass is new
  await showAll(page);
  await expect(page.locator('[data-vs-tour="sm-33"] [data-vs-card-fresh]')).toContainText('Hulftegg');
  await expect(page.locator('[data-vs-tour="sm-205"] [data-vs-card-fresh]')).toHaveCount(0); // its pass is reached

  // filter: a new pass or peak keeps only the tours with one that is new
  await fclick(page, '[data-vs-neu="places"]');
  await expect(group.locator('[data-vs-neu="places"]')).toHaveAttribute('aria-pressed', 'true');
  const n = await totalN(page);
  expect(n).toBeGreaterThan(0);
  expect(n).toBeLessThan(all);
  await expect(page.locator('[data-vs-tour="sm-33"]')).toHaveCount(1);
  await expect(page.locator('[data-vs-tour="sm-205"]')).toHaveCount(0);
  // mostly new: the tour ridden by 80 % goes
  await fclick(page, '[data-vs-neu="half"]');
  await expect(page.locator('[data-vs-tour="sm-33"]')).toHaveCount(0);
  // newest first: the tour ridden by 80 % is not on top
  await fclick(page, '[data-vs-neu="sort"]');
  await total(page, all);
  expect(await tours.first().getAttribute('data-vs-tour')).not.toBe('sm-33');
  await fclick(page, '[data-vs-neu="any"]');
  await total(page, all);

  // the goal of the month: 0 of 3, tick a tour on its page, 1 of 3
  await expect(group.locator('[data-vs-goal]')).toContainText(/0 von 3 Touren mit über 60 % neu/);
  await showAll(page);
  await page.locator('[data-vs-tour="sm-33"] a.tl').click();
  await expect(page.locator('[data-vs-neu-sec]')).toBeVisible();
  await expect(page.locator('[data-vs-neu-share]')).toBeVisible();
  await expect(page.locator('[data-vs-neu-canton]')).toBeVisible();
  await expect(page.locator('[data-vs-spot]')).toHaveCount(1);
  await expect(page.locator('[data-vs-spot]')).toHaveAttribute('data-fresh', 'yes');
  await expect(page.locator('[data-vs-spot]')).toContainText('Hulftegg');
  await expect(page.locator('[data-vs-legend]')).toContainText(T('Grey: you have ridden it before. In colour: new for you.'));
  await expect(page.locator('[data-map-old]').first()).toBeAttached();
  await expect(page.locator('[data-map-spot="p-hulftegg"]')).toHaveAttribute('data-fresh', 'yes');
  await page.locator('[data-vs-goal-tick]').click();
  await expect(page.locator('[data-vs-goal-tick]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-vs-goal-line]')).toContainText(/1 von 3/);
  // the tour over a pass: the pass is reached
  await page.goto('./#/trips/vorschlaege/sm-205');
  await ready(page);
  await expect(page.locator('[data-vs-spot]').first()).toHaveAttribute('data-fresh', 'no');
  await expect(page.locator('[data-vs-goal-line]')).toContainText(/1 von 3/);

  // change and switch off
  await page.goto('./#/trips/vorschlaege');
  await ready(page);
  await fclick(page, '[data-vs-goal-edit] summary');
  await fclick(page, '[data-vs-goal-n="5"]');
  await fclick(page, '[data-vs-goal-pct="80"]');
  await expect(page.locator('[data-vs-goal]')).toContainText(/1 von 5 Touren mit über 80 % neu/);
  await fclick(page, '[data-vs-goal-on]');
  await expect(page.locator('[data-vs-goal]')).toContainText(T('The goal of the month is off.'));
  await page.goto('./#/trips/vorschlaege/sm-33');
  await ready(page);
  await expect(page.locator('[data-vs-goal-tick]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

// «Technik laut OpenStreetMap», «Als Tour planen», «Fahrplan» (Noah 29.11.2026 «1-5a»): one tour with the three new parts, all answers are made up
test('Tour suggestions: technique strip, real timetable with the home station, plan as a trip', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await importAndSettle(page, FIX);
  const tour = TOURS.find((x) => x.id === FIRST);
  // the first 12 points are steps (a carry place), the rest is a path of level S2
  const geom = (from, to) => tour.line.slice(from, to).map(([lat, lon]) => ({ lat, lon }));
  const overpass = { elements: [{ type: 'way', tags: { highway: 'steps' }, geometry: geom(0, 12) }, { type: 'way', tags: { highway: 'path', 'mtb:scale': '2', 'mtb:scale:uphill': '3', surface: 'gravel' }, geometry: geom(11, tour.line.length) }] };
  const asked = [];
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());
  await context.route(/interpreter/, (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(overpass) }));
  await context.route(/transport\.opendata\.ch\/v1\/locations/, (r) => {
    asked.push(r.request().url());
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ stations: [{ name: 'Zürich HB', icon: 'train' }, { name: 'Zürich, Bahnhofplatz/HB', icon: 'bus' }] }) });
  });
  await context.route(/transport\.opendata\.ch\/v1\/connections/, (r) => {
    asked.push(r.request().url());
    const back = decodeURIComponent(r.request().url()).includes('to=Zürich HB');
    const c = { from: { departure: `2026-12-05T${back ? '16:10' : '07:07'}:00+0100` }, to: { arrival: `2026-12-05T${back ? '17:40' : '08:30'}:00+0100` }, duration: '00d01:23:00', transfers: 1, products: ['S 5'] };
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ connections: [c] }) });
  });
  await page.goto(`./#/trips/vorschlaege/${FIRST}`);
  await ready(page);

  // technique strip: S2 on the whole route, one place to carry at the start
  await expect(page.locator('[data-vs-technik-share]')).toContainText('100 %');
  await expect(page.locator('[data-vs-technik-carry]')).toContainText(T('Carry or push'));
  await expect(page.locator('[data-vs-technik]')).toContainText('S2');
  // the surface the ways name (only where entered) and the level of the climb
  await expect(page.locator('[data-vs-technik-surface]')).toContainText(T('Gravel|belag'));
  await expect(page.locator('[data-vs-technik]')).toContainText('S3');

  // timetable: without a home station only a field; only names are sent
  await expect(page.locator('[data-vs-home-input]')).toBeVisible();
  await page.locator('[data-vs-home-input]').fill('Zür');
  await page.locator('[data-vs-home-pick]').first().click();
  await expect(page.locator('[data-vs-fp-out]')).toContainText('07:07');
  await expect(page.locator('[data-vs-fp-back]')).toContainText('16:10');
  for (const u of asked) expect(decodeURIComponent(u)).not.toMatch(/[?&][xy]=/);
  await expect(page.locator('[data-vs-why]')).toContainText(T('from {name}, from the timetable').replace('{name}', 'Zürich HB'));

  // plan as a trip: the form suggests a day, the trip has the route, the packing list opens
  await page.locator('[data-vs-plan]').click();
  await expect(page.locator('dialog.plansheet')).toBeVisible();
  await page.locator('dialog.plansheet').getByRole('button', { name: T('Create the trip') }).click();
  await expect(page).toHaveURL(/#\/pack/);
  expect(errors).toEqual([]);
});

// Noah 06.12.2026 «Ja» (Heimbahnhof): with a home place one tap finds the nearest stations; only now a rounded place is sent
test('Tour suggestions: the nearest station to the home place, chosen with one tap', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./');
  await importAndSettle(page, FIX);
  await page.evaluate(
    () =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => bad(r.error);
        r.onsuccess = () => {
          const tx = r.result.transaction('settings', 'readwrite');
          tx.objectStore('settings').put({ key: 'homePlace', value: { name: 'Beispielort', lat: 47.50567, lon: 8.72412 } });
          tx.oncomplete = () => ok();
          tx.onerror = () => bad(tx.error);
        };
      }),
  );
  const asked = [];
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());
  await context.route(/interpreter/, (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ elements: [] }) }));
  await context.route(/transport\.opendata\.ch\/v1\/locations/, (r) => {
    asked.push(decodeURIComponent(r.request().url()));
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ stations: [{ name: 'Beispielbus', icon: 'bus', distance: 90 }, { name: 'Beispielhausen', icon: 'train', distance: 640 }, { name: 'Weiterdorf', icon: 'train', distance: 2100 }] }) });
  });
  await context.route(/transport\.opendata\.ch\/v1\/connections/, (r) => {
    const c = { from: { departure: '2026-12-05T07:07:00+0100' }, to: { arrival: '2026-12-05T08:30:00+0100' }, duration: '00d01:23:00', transfers: 1, products: ['S 5'] };
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ connections: [c] }) });
  });
  await page.goto(`./#/trips/vorschlaege/${FIRST}`);
  await ready(page);
  // nothing with the place leaves before the tap
  await expect(page.locator('[data-vs-home-near]')).toBeVisible();
  expect(asked).toEqual([]);
  await page.locator('[data-vs-home-near]').click();
  await expect(page.locator('[data-vs-near-pick]').first()).toContainText('Beispielhausen');
  await expect(page.locator('[data-vs-near-pick]').first()).toContainText('640');
  // the place went out rounded to three decimals (about 100 m), once
  expect(asked.length).toBe(1);
  expect(asked[0]).toContain('x=47.506');
  expect(asked[0]).toContain('y=8.724');
  expect(asked[0]).not.toContain('47.5056');
  await page.locator('[data-vs-near-pick]').first().click();
  await expect(page.locator('[data-vs-fp-out]')).toContainText('07:07');
  await expect(page.locator('[data-vs-near-pick]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

// Noah 30.11.2026 «1a 2b 3a 4a 5a»: filters in a narrow column, «Only hard tours» with one tap to switch it off, reset, the count, «Sort by»
test('Tour suggestions: the count, only hard tours, reset and sorting', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/trips/dreams');
  await ready(page);
  await page.locator('[data-dreams-suggest]').click();
  await page.locator('[data-vs-view="list"]').click();
  await total(page, hard.length);
  await openF(page);
  // the count and the note at the top of the filters
  await expect(page.locator('[data-vs-fcount]')).toHaveText(`${hard.length} Touren passen`);
  await expect(page.locator('[data-vs-only-hard]')).toContainText(T('Only hard tours'));
  await expect(page.locator('[data-vs-reset]')).toBeDisabled();
  // a canton changes the count and switches reset on
  await page.locator('[data-vs-region="gr"]').click();
  await expect(page.locator('[data-vs-reset]')).toBeEnabled();
  await page.locator('[data-vs-reset]').click();
  await expect(page.locator('[data-vs-reset]')).toBeDisabled();
  await expect(page.locator('[data-vs-fcount]')).toHaveText(`${hard.length} Touren passen`);
  // one tap: all fitness levels
  await page.locator('[data-vs-only-hard-off]').click();
  await expect(page.locator('[data-vs-only-hard]')).toHaveCount(0);
  await expect(page.locator('[data-vs-reset]')).toBeEnabled();
  await closeF(page);
  expect(await totalN(page)).toBeGreaterThan(hard.length);
  // sorting: the shortest tour first
  await page.locator('[data-vs-sort]').selectOption('length');
  const km = async (i) => Number((await page.locator('[data-vs-tour]').nth(i).locator('.nums span').nth(1).innerText()).replace(/[^\d,.]/g, '').replace(',', '.'));
  const [a, b, c] = [await km(0), await km(1), await km(2)];
  expect(a).toBeLessThanOrEqual(b);
  expect(b).toBeLessThanOrEqual(c);
  // kept on this device
  await page.reload();
  await expect(page.locator('[data-vs-sort]')).toHaveValue('length');
});

// Noah 30.11.2026 (the hover card of the map flickered "ultra fast" and the tour could not be opened): the card sat over its own dot, took the
// pointer from it, closed, the dot got the pointer back, opened the card again. Real mouse moves (no forced hover), computer only.
test('Tour suggestions: the hover card of the map stays put and does not cover its dot', async ({ page, context }, info) => {
  test.skip(info.project.name === 'phone', 'a phone has no hover');
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/trips/dreams');
  await ready(page);
  await page.locator('[data-dreams-suggest]').click();
  await page.locator('[data-vs-view="map"]').click();
  await page.mouse.move(2, 2);
  await expect(page.locator('[data-vs-karte] svg')).toBeVisible();
  const dot = page.locator('[data-vs-dot] circle.dot').first();
  await dot.scrollIntoViewIfNeeded();
  const box = await dot.boundingBox();
  const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await page.mouse.move(at.x - 30, at.y - 30);
  await page.mouse.move(at.x, at.y, { steps: 6 });
  const tip = page.locator('[data-vs-tip]');
  await expect(tip).toBeVisible();
  const id = await tip.getAttribute('data-vs-tip');
  // about 40 frames (two thirds of a second): the same card all the time, and the dot, not the card, is under the pointer
  const seen = await page.evaluate(async ({ x, y }) => {
    const out = [];
    for (let i = 0; i < 40; i++) {
      await new Promise((r) => requestAnimationFrame(r));
      const t = document.querySelector('[data-vs-tip]');
      const top = document.elementFromPoint(x, y);
      out.push({ tip: t?.getAttribute('data-vs-tip') ?? null, onCard: !!top?.closest('.tip'), onDot: !!top?.closest('[data-vs-dot]') });
    }
    return out;
  }, at);
  const cardBox = await tip.boundingBox();
  expect(box.y + box.height <= cardBox.y || box.y >= cardBox.y + cardBox.height || box.x + box.width <= cardBox.x || box.x >= cardBox.x + cardBox.width).toBe(true);
  expect(seen.every((s) => s.tip === id)).toBe(true);
  expect(seen.some((s) => s.onCard)).toBe(false);
  expect(seen.every((s) => s.onDot)).toBe(true);
  // the pointer can rest on the card and open the tour from its link
  const link = tip.locator('a.topen');
  const lb = await link.boundingBox();
  await page.mouse.move(lb.x + lb.width / 2, lb.y + lb.height / 2, { steps: 12 });
  await expect(page.locator('[data-vs-tip]')).toBeVisible();
  await link.click();
  await expect(page).toHaveURL(/#\/trips\/vorschlaege\/[^/]+$/);
});
