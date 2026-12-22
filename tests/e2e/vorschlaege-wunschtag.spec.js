// Bereich: Touren
// «Wetter am Wunschtag» (Noah «a» 22.12.2026, Klicktest Tour-Reise 2.5): ONE line with the weather of one day on the card and in the detail:
// the day of the chip «Wetter?», else the coming weekend. The forecast of the start cells is invented (dry, 3 to 7 °C, gusts 15 km/h).
import { test, expect } from './clock.js';
import FIRST200 from '../../src/lib/vorschlaege/data/netz.js';
import { addDays } from '../../src/lib/vorschlaege/wetter.js';
import { ready } from './settle.js';

const TOUR = FIRST200.filter((x) => !x.days)[0];

async function forecast(page, context) {
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/');
  const today = await page.evaluate(() => new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Zurich' }));
  const times = Array.from({ length: 19 }, (_, i) => addDays(today, i - 2));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!api\.open-meteo\.com\/v1\/forecast)/, (r) => r.abort());
  await context.route(/api\.open-meteo\.com\/v1\/forecast/, (route) => {
    const q = new URL(route.request().url()).searchParams;
    if (q.get('hourly')) return route.abort();
    const n = q.get('latitude').split(',').length;
    const place = () => ({
      elevation: 400,
      daily: {
        time: times,
        weather_code: times.map(() => 3),
        temperature_2m_max: times.map(() => 7),
        temperature_2m_min: times.map(() => 3),
        precipitation_sum: times.map(() => 0),
        precipitation_probability_max: times.map(() => 10),
        wind_gusts_10m_max: times.map(() => 15),
        snowfall_sum: times.map(() => 0),
      },
    });
    return route.fulfill({ json: Array.from({ length: n }, () => place()) });
  });
}

test('Tour suggestions: the wish day line stands in the detail with sky, temperature and wind', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await forecast(page, context);
  await page.goto(`./#/trips/vorschlaege/${TOUR.id}`);
  await ready(page);
  const line = page.locator('[data-vs-wunsch-detail]');
  await expect(line).toBeVisible();
  await expect(line).toContainText(/: trocken, 3 bis 7 °C, Wind schwach/);
  expect(errors).toEqual([]);
});

test('Tour suggestions: the wish day line stands on the card and follows the chip Wetter', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await forecast(page, context);
  await page.goto('./#/trips/vorschlaege');
  await ready(page);
  const first = page.locator('[data-vs-wunsch]').first();
  await expect(first).toContainText(/: trocken, 3 bis 7 °C, Wind schwach/);
  const before = await first.textContent();
  // on a phone the filters sit in a sheet («Change ›»): open it, tap «Tomorrow», close it
  if ((await page.locator('[data-vs-filters-open]').isVisible()) && !(await page.locator('[data-vs-filters-sheet]').count())) await page.locator('[data-vs-filters-open]').click();
  await page.locator('[data-vs-wday="tomorrow"]').click();
  if (await page.locator('[data-vs-filters-sheet]').count()) await page.locator('[data-vs-filters-done]').click();
  await expect(page.locator('[data-vs-wunsch]').first()).not.toHaveText(before ?? '');
  expect(errors).toEqual([]);
});
