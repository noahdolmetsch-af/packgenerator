// Bereich: Wetter
// «Warnungen auf Jetzt» (Noah «5a» 29.12.2026): one quiet line in the card Today with the warning of your region; a tap opens the alerts at their part,
// the card «Was die App noch wissen sollte» stands at the end of that part. Made-up place and warning; Open-Meteo and the news server are mocked.
import { test, expect } from './clock.js';
import { openHome, homeFixture, D0 } from './home0460-fixture.js';

const mockCore = async (context) => {
  await context.route(/api\.open-meteo\.com\/v1\/forecast\?.*cape/, (route) => {
    const OFF = 7200;
    const t0 = Date.parse(`${D0}T00:00:00Z`) - OFF * 1000;
    const time = Array.from({ length: 72 }, (_, i) => (t0 + i * 36e5) / 1000);
    const all = (v) => time.map(() => v);
    return route.fulfill({ json: {
      latitude: 47.39, longitude: 8.04, elevation: 400, utc_offset_seconds: OFF,
      hourly: { time, temperature_2m: all(8), apparent_temperature: all(7), precipitation_probability: all(5), precipitation: all(0), weather_code: all(1), wind_speed_10m: all(9), wind_gusts_10m: all(14), wind_direction_10m: all(270), cape: all(0), freezing_level_height: all(3000), visibility: all(20000), snowfall: all(0), snow_depth: all(0) },
      daily: { time: [0, 1, 2].map((d) => (t0 + d * 864e5) / 1000), sunrise: [0, 1, 2].map((d) => (t0 + d * 864e5 + 7 * 36e5) / 1000), sunset: [0, 1, 2].map((d) => (t0 + d * 864e5 + 17 * 36e5) / 1000), uv_index_max: [1, 1, 1] },
    } });
  });
};
const mockNews = (context) => context.route(/vercel\.app\/api\/news/, (route) => {
  const q = new URL(route.request().url()).searchParams.get('alerts');
  if (q === 'weather') return route.fulfill({ json: { warnings: [{ event: 'Wind', area: 'Aargau', level: 2, onset: `${D0}T05:00:00Z`, expires: '2026-10-10T20:00:00Z', link: 'https://example.org/w' }] } });
  return route.fulfill({ json: { level: null } });
});

test('Weather Now: one quiet line names the warning of the region and opens the alerts', async ({ page, context }, info) => {
  const data = homeFixture();
  data.tables.settings.push({ key: 'alertsPrefs', value: { region: 'Aargau', weather: true, avalanche: true, passes: [] } });
  await openHome(page, context, info, { data, weather: mockCore });
  await mockNews(context);
  await page.goto('./#/wetter');
  const line = page.locator('[data-wx-alerts]');
  await expect(line).toBeVisible({ timeout: 20_000 });
  await expect(line).toContainText('Wetterwarnung: Wind (Aargau)');
  await line.locator('a').click();
  await expect(page).toHaveURL(/#\/me\/hinweise/);
  await expect(page.locator('[data-er-part="alerts"]')).toBeVisible();
  // «Was die App noch wissen sollte» stands after the news and the sources, not before the warnings
  const [part, needs, sources] = await Promise.all([
    page.locator('[data-er-part="alerts"] [data-warning]').first().boundingBox(),
    page.locator('[data-needs]').boundingBox(),
    page.locator('[data-feed-add]').boundingBox(),
  ]);
  expect(needs.y).toBeGreaterThan(sources.y);
  expect(part).not.toBeNull();
});

test('Weather Now: without a setup of the alerts there is no line', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: homeFixture(), weather: mockCore });
  await mockNews(context);
  await page.goto('./#/wetter');
  await expect(page.locator('[data-wx-today]')).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('[data-wx-alerts]')).toHaveCount(0);
});

test('Weather: the part is called Radar and the empty list of webcams says so first', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: homeFixture(), weather: mockCore });
  await page.goto('./#/wetter');
  await expect(page.locator('[data-wx-tab="radar"]')).toHaveText('Radar', { timeout: 20_000 });
  await page.locator('[data-wx-tab="radar"]').click();
  const empty = page.locator('[data-webcam-empty]');
  await expect(empty).toHaveText('Noch keine Webcams');
  const [e, add, note] = await Promise.all([empty.boundingBox(), page.locator('[data-webcam-add] button[type="submit"]').boundingBox(), page.locator('[data-wx-cams] .rc-note').first().boundingBox()]);
  expect(e.y).toBeLessThan(add.y);
  expect(add.y).toBeLessThan(note.y);
});
