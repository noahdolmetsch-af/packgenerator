// Bereich: Touren
// «Eine Tourenseite: ein Satz, ein Tag, zwei Spalten» (Noah «1a 2a 3a» 29.12.2026, Impeccable «Worth thinking about»): the sentence under the title,
// the page judges the tour for the chosen day (the chip «Wetter?»), and on a computer the map and the numbers stand side by side.
// The forecast of the start cells is invented (dry, 3 to 7 °C).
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

test('Tour page: one sentence under the title, and the map and the numbers side by side on a computer', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await forecast(page, context);
  await page.goto(`./#/trips/vorschlaege/${TOUR.id}`);
  await ready(page);
  const sentence = page.locator('[data-vs-sentence]');
  await expect(sentence).toBeVisible();
  await expect(sentence).toContainText(/Tour, .+ (mit deinem Tempo|im Standardtempo)/);
  // no chip and no hourly forecast: the page judges for today, nothing says otherwise
  await expect(page.locator('[data-vs-fit-day]')).toHaveCount(0);
  const map = await page.locator('[data-vs-map]').boundingBox();
  const facts = await page.locator('[data-vs-facts]').boundingBox();
  if (info.project.name === 'phone') expect(facts.y).toBeGreaterThan(map.y + map.height - 1);
  else {
    expect(facts.x).toBeGreaterThan(map.x + map.width - 1);
    expect(facts.y).toBeLessThan(map.y + map.height); // beside it, not below
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('Tour page: with the chip tomorrow the page judges the tour for tomorrow and says so', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await forecast(page, context);
  await page.goto('./#/trips/vorschlaege');
  await ready(page);
  if ((await page.locator('[data-vs-filters-open]').isVisible()) && !(await page.locator('[data-vs-filters-sheet]').count())) await page.locator('[data-vs-filters-open]').click();
  await page.locator('[data-vs-wday="tomorrow"]').click();
  if (await page.locator('[data-vs-filters-sheet]').count()) await page.locator('[data-vs-filters-done]').click();
  await page.locator('[data-vs-tour] a.tl').first().click();
  await ready(page);
  await expect(page.locator('[data-vs-fit-day]')).toContainText('Beurteilt für');
  await expect(page.locator('[data-vs-fit-day]')).toContainText('den Tag, den du gewählt hast');
  await expect(page.locator('[data-vs-why] ul')).toContainText('Die Vorhersage für');
  await expect(page.locator('[data-vs-sentence]')).toContainText('Für ');
  expect(errors).toEqual([]);
});
