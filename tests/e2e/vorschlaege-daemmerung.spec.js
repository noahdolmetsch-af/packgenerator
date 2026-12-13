// Bereich: Touren
// «Licht und Dämmerung» (Noah 12.12.2026 «5a»): a long tour whose best start ends after sunset says so; a short one says nothing.
// The hourly forecast of the start (the weather core) is invented: dry all day, the sun sets at 14:00 (long tour) or 22:00 (short tour).
import { test, expect } from './clock.js';
import { addDays } from '../../src/lib/vorschlaege/wetter.js';
import { ready } from './settle.js';

for (const [name, id, line, sunsetH] of [
  ['a long tour says when the sun sets', 'sm-417', true, 14],
  ['a tour that is back before sunset says nothing', 'sm-923', false, 22],
]) {
  test(`Tour suggestions: dusk, ${name}`, async ({ page, context }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await context.addInitScript(() => localStorage.setItem('lang', 'de'));
    await page.goto('./#/');
    const today = await page.evaluate(() => new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Zurich' }));
    const times = Array.from({ length: 19 }, (_, i) => addDays(today, i - 2));
    await context.route(/^https?:\/\/(?!localhost[:/])(?!api\.open-meteo\.com\/v1\/forecast)/, (r) => r.abort());
    const off = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich', timeZoneName: 'longOffset' }).formatToParts(new Date()).find((p) => p.type === 'timeZoneName').value.replace('GMT', '') || '+00:00';
    const t0 = Date.parse(`${addDays(today, -1)}T00:00:00${off}`) / 1000;
    const hrs = Array.from({ length: 24 * 19 }, (_, i) => t0 + i * 3600);
    const core = () => ({
      latitude: 47, longitude: 8, elevation: 500, utc_offset_seconds: off === '+02:00' ? 7200 : 3600,
      hourly: { time: hrs, temperature_2m: hrs.map(() => 12), apparent_temperature: hrs.map(() => 12), precipitation_probability: hrs.map(() => 5), precipitation: hrs.map(() => 0), weather_code: hrs.map(() => 3), wind_speed_10m: hrs.map(() => 8), wind_gusts_10m: hrs.map(() => 15), wind_direction_10m: hrs.map(() => 270), cape: hrs.map(() => 0), freezing_level_height: hrs.map(() => 2500), visibility: hrs.map(() => 20000), snowfall: hrs.map(() => 0), snow_depth: hrs.map(() => 0), snowfall_height: hrs.map(() => null) },
      daily: { time: Array.from({ length: 19 }, (_, i) => t0 + i * 86400), sunrise: Array.from({ length: 19 }, (_, i) => t0 + i * 86400 + 7 * 3600), sunset: Array.from({ length: 19 }, (_, i) => t0 + i * 86400 + sunsetH * 3600), uv_index_max: Array.from({ length: 19 }, () => 2) },
    });
    await context.route(/api\.open-meteo\.com\/v1\/forecast/, (route) => {
      const q = new URL(route.request().url()).searchParams;
      if (q.get('hourly')) return route.fulfill({ json: core() });
      const n = q.get('latitude').split(',').length;
      const place = () => ({ elevation: 500, daily: { time: times, weather_code: times.map(() => 3), temperature_2m_max: times.map(() => 14), temperature_2m_min: times.map(() => 8), precipitation_sum: times.map(() => 0), precipitation_probability_max: times.map(() => 10), wind_gusts_10m_max: times.map(() => 20), snowfall_sum: times.map(() => 0) } });
      return route.fulfill({ json: Array.from({ length: n }, () => place()) });
    });
    await page.goto(`./#/trips/vorschlaege/${id}`);
    await ready(page);
    const week = page.locator('[data-vs-wx-week]');
    await expect(week).toBeVisible();
    await expect(week.locator('[data-vs-wx-starts] li')).toHaveCount(3);
    if (line) await expect(week.locator('[data-vs-wx-dusk]')).toContainText('Nimm Licht mit');
    else await expect(week.locator('[data-vs-wx-dusk]')).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}
