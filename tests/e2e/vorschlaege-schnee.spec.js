// Bereich: Touren
// «Schnee-Check» (Noah 07.12.2026 «2.3»): after a cold, snowy day a tour that goes high says so in the list and on its page;
// a warm, dry day says nothing. The forecast of the start cells is invented (one request for all cells, like vorschlaege.spec.js).
import { test, expect } from './clock.js';
import FIRST200 from '../../src/lib/vorschlaege/data/netz.js';
import MORE from '../../src/lib/vorschlaege/data/netz-mehr.js';
import { cellsOf, cellOf, addDays } from '../../src/lib/vorschlaege/wetter.js';
import { ready } from './settle.js';

const TOUR = [...FIRST200, ...MORE].find((x) => x.cond === 'difficult' && x.max >= 1500 && !x.days);

for (const snowy of [true, false]) {
  test(`Tour suggestions: snow check ${snowy ? 'says snow up high' : 'stays quiet on a warm dry day'}`, async ({ page, context }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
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
          temperature_2m_max: times.map(() => (snowy ? 3 : 20)),
          temperature_2m_min: times.map(() => (snowy ? -2 : 10)),
          precipitation_sum: times.map(() => 0),
          precipitation_probability_max: times.map(() => 10),
          wind_gusts_10m_max: times.map(() => 20),
          snowfall_sum: times.map((d) => (snowy && d < today ? 4 : 0)),
        },
      });
      return route.fulfill({ json: Array.from({ length: n }, () => place()) });
    });
    expect(cellOf(TOUR)).toBeTruthy();
    expect(cellsOf([TOUR]).length).toBe(1);
    await page.goto(`./#/trips/vorschlaege/${TOUR.id}`);
    await ready(page);
    const week = page.locator('[data-vs-wx-week]');
    await expect(week).toBeVisible();
    if (snowy) {
      await expect(week.locator('[data-vs-wx-snow]')).toContainText('Neuschnee');
      await expect(week.locator('[data-vs-wx-snow]')).toContainText('Dein höchster Punkt');
    } else {
      await expect(week.locator('[data-vs-wx-snow]')).toHaveCount(0);
    }
    expect(errors).toEqual([]);
  });
}
