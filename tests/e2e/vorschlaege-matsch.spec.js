// Bereich: Touren
// «Matsch genau» (Noah 12.12.2026 «2a»): after rain the weather line of a tour names the slippery kilometres of single trail.
// The forecast of the start cells is invented (6 mm on each of the two days before today).
import { test, expect } from './clock.js';
import FIRST200 from '../../src/lib/vorschlaege/data/netz.js';
import MORE from '../../src/lib/vorschlaege/data/netz-mehr.js';
import { addDays } from '../../src/lib/vorschlaege/wetter.js';
import { ready } from './settle.js';

const ALL = [...FIRST200, ...MORE].filter((x) => !x.days);
const TRAIL = ALL.find((x) => x.single >= 40 && x.single < 90 && x.km >= 20 && x.cond === 'difficult');
const EASY = ALL.find((x) => (x.single ?? 0) === 0 && x.tech === 'easy' && x.cond === 'difficult');

for (const [name, tour, expected] of [
  ['single trail names the kilometres', TRAIL, /Etwa \d+ km Singletrail sind rutschig/],
  ['a tour without single trail stays easy', EASY, /bleibt gut fahrbar/],
]) {
  test(`Tour suggestions: wet trails, ${name}`, async ({ page, context }) => {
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
          temperature_2m_max: times.map(() => 18),
          temperature_2m_min: times.map(() => 9),
          precipitation_sum: times.map((d) => (d < today ? 6 : 0)),
          precipitation_probability_max: times.map(() => 10),
          wind_gusts_10m_max: times.map(() => 20),
          snowfall_sum: times.map(() => 0),
        },
      });
      return route.fulfill({ json: Array.from({ length: n }, () => place()) });
    });
    await page.goto(`./#/trips/vorschlaege/${tour.id}`);
    await ready(page);
    const week = page.locator('[data-vs-wx-week]');
    await expect(week).toBeVisible();
    await expect(week.locator('[data-vs-wx-trail]')).toContainText(expected);
    expect(errors).toEqual([]);
  });
}
