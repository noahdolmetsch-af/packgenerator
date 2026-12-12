// Bereich: Touren
// «Machbar» für morgen und das Wochenende (Noah 12.12.2026 «4a»): the chip uses the free time of that day (your own dates, sunset).
// The hourly forecast of the home place is invented: dry, the sun rises at 7:00 and sets at 16:30. Nothing leaves the preview server.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { addDays, datesOfChoice } from '../../src/lib/vorschlaege/wetter.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');
const openF = async (page) => {
  if ((await page.locator('[data-vs-filters-open]').isVisible()) && !(await page.locator('[data-vs-filters-sheet]').count())) await page.locator('[data-vs-filters-open]').click();
};
const totalN = async (page) => Number((await page.locator('[data-vs-count]').innerText()).match(/\d+/)[0]);

const put = (page, rows) =>
  page.evaluate(async (rows) => {
    const db = await new Promise((res, rej) => {
      const r = indexedDB.open('pack-generator');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    await new Promise((res, rej) => {
      const tx = db.transaction(Object.keys(rows), 'readwrite');
      for (const [t, list] of Object.entries(rows)) for (const x of list) tx.objectStore(t).put(x);
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
    db.close();
  }, rows);

for (const busy of [false, true]) {
  test(`Tour suggestions: doable at the weekend, ${busy ? 'a full weekend leaves nothing' : 'a free weekend keeps the tours'}`, async ({ page, context }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await context.addInitScript(() => localStorage.setItem('lang', 'de'));
    await page.goto('./#/');
    await ready(page);
    const today = await page.evaluate(() => new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Zurich' }));
    const times = Array.from({ length: 19 }, (_, i) => addDays(today, i - 2));
    const off = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich', timeZoneName: 'longOffset' }).formatToParts(new Date()).find((p) => p.type === 'timeZoneName').value.replace('GMT', '') || '+00:00';
    const t0 = Date.parse(`${addDays(today, -1)}T00:00:00${off}`) / 1000;
    const hrs = Array.from({ length: 24 * 19 }, (_, i) => t0 + i * 3600);
    const core = () => ({
      latitude: 47, longitude: 8, elevation: 500, utc_offset_seconds: off === '+02:00' ? 7200 : 3600,
      hourly: { time: hrs, temperature_2m: hrs.map(() => 12), apparent_temperature: hrs.map(() => 12), precipitation_probability: hrs.map(() => 5), precipitation: hrs.map(() => 0), weather_code: hrs.map(() => 3), wind_speed_10m: hrs.map(() => 8), wind_gusts_10m: hrs.map(() => 15), wind_direction_10m: hrs.map(() => 270), cape: hrs.map(() => 0), freezing_level_height: hrs.map(() => 2500), visibility: hrs.map(() => 20000), snowfall: hrs.map(() => 0), snow_depth: hrs.map(() => 0), snowfall_height: hrs.map(() => null) },
      daily: { time: Array.from({ length: 19 }, (_, i) => t0 + i * 86400), sunrise: Array.from({ length: 19 }, (_, i) => t0 + i * 86400 + 7 * 3600), sunset: Array.from({ length: 19 }, (_, i) => t0 + i * 86400 + 16.5 * 3600), uv_index_max: Array.from({ length: 19 }, () => 2) },
    });
    await context.route(/^https?:\/\/(?!localhost[:/])(?!api\.open-meteo\.com\/v1\/forecast)/, (r) => r.abort());
    await context.route(/api\.open-meteo\.com\/v1\/forecast/, (route) => {
      const q = new URL(route.request().url()).searchParams;
      if (q.get('hourly')) return route.fulfill({ json: core() });
      const n = q.get('latitude').split(',').length;
      const place = () => ({ elevation: 500, daily: { time: times, weather_code: times.map(() => 3), temperature_2m_max: times.map(() => 14), temperature_2m_min: times.map(() => 8), precipitation_sum: times.map(() => 0), precipitation_probability_max: times.map(() => 10), wind_gusts_10m_max: times.map(() => 20), snowfall_sum: times.map(() => 0) } });
      return route.fulfill({ json: Array.from({ length: n }, () => place()) });
    });
    const days = datesOfChoice('weekend', today);
    const items = busy ? days.map((day, i) => ({ id: `mb${i}`, kind: 'date', title: 'Familienfest', day, time: '06:30', mins: 11 * 60 })) : [];
    await put(page, { settings: [{ key: 'homePlace', value: { lat: 47.38, lon: 8.54, name: 'Zürich' } }, { key: 'week.items', value: items }] });
    await page.goto('./#/trips/vorschlaege');
    await page.reload();
    await ready(page);
    await expect(page.locator('[data-vs-count]')).toBeVisible();
    const before = await totalN(page);
    expect(before).toBeGreaterThan(0);
    await openF(page);
    const chip = page.locator('[data-vs-doable-day="weekend"]');
    await expect(chip).toContainText('Am Wochenende machbar');
    await chip.click();
    await expect(chip).toHaveAttribute('aria-pressed', 'true');
    if (busy) {
      await expect.poll(() => page.locator('[data-vs-tour]').count()).toBe(0);
    } else {
      await expect.poll(() => totalN(page)).toBeGreaterThan(0);
      await expect(page.locator('[data-vs-you-line]')).toContainText('frei von');
    }
    await chip.click();
    await expect(chip).toHaveAttribute('aria-pressed', 'false');
    await expect.poll(() => totalN(page)).toBe(before);
    expect(errors).toEqual([]);
  });
}
