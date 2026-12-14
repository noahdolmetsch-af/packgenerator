// Bereich: Wetter
// «Daraus folgt» (Noah 13.12.2026, Navigationstest, Vorschlag 10 «Wetter führt weiter»): under today's weather up to three rows say what follows
// (rain things of the next tour, the chain after rain, a unit inside for a wet tomorrow), each with its way on. Made-up place and weather; Open-Meteo is mocked.
import { test, expect } from './clock.js';
import { openHome, homeFixture, D0 } from './home0460-fixture.js';

const OFF = 7200;
// the clock stands on 09:00 local of D0: rain this afternoon (stamps 16 and 17) and tomorrow 10:00 to 13:00 (stamps 24+11 to 24+13)
const core = (wetHours) => {
  const t0 = Date.parse(`${D0}T00:00:00Z`) - OFF * 1000;
  const time = Array.from({ length: 72 }, (_, i) => (t0 + i * 36e5) / 1000);
  const all = (v) => time.map(() => v);
  const WET = (i) => wetHours.includes(i);
  return {
    latitude: 47.39, longitude: 8.04, elevation: 400, utc_offset_seconds: OFF,
    hourly: {
      time,
      temperature_2m: all(9), apparent_temperature: all(8),
      precipitation_probability: time.map((_, i) => (WET(i) ? 90 : 5)), precipitation: time.map((_, i) => (WET(i) ? 1.4 : 0)), weather_code: all(61),
      wind_speed_10m: all(9), wind_gusts_10m: all(14), wind_direction_10m: all(270),
      cape: all(0), freezing_level_height: all(3000), visibility: all(20000), snowfall: all(0), snow_depth: all(0),
    },
    daily: { time: [0, 1, 2].map((d) => (t0 + d * 864e5) / 1000), sunrise: [0, 1, 2].map((d) => (t0 + d * 864e5 + 7 * 36e5) / 1000), sunset: [0, 1, 2].map((d) => (t0 + d * 864e5 + 17 * 36e5) / 1000), uv_index_max: [1, 1, 1] },
  };
};
const mock = (wetHours) => (context) => context.route(/api\.open-meteo\.com\/v1\/forecast\?.*cape/, (route) => route.fulfill({ json: core(wetHours) }));

test('Daraus folgt: rain things, chain and a unit inside, each with its way on', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: homeFixture(), weather: mock([16, 17, 24 + 11, 24 + 12, 24 + 13]) });
  await page.goto('./#/wetter');
  const card = page.locator('[data-wx-folgt]');
  await expect(card).toBeVisible({ timeout: 20_000 });
  await expect(card.getByRole('heading', { level: 2 })).toHaveText('Daraus folgt');
  const rows = card.locator('[data-wx-folgt-row]');
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0)).toHaveAttribute('data-wx-folgt-row', 'pack');
  await expect(rows.nth(0)).toContainText('Regen morgen');
  await expect(rows.nth(0)).toContainText('Regenjacke auf die Packliste für «test_data_gtp_ Herbstrunde»');
  await expect(rows.nth(1)).toHaveAttribute('data-wx-folgt-row', 'chain');
  await expect(rows.nth(1)).toContainText('Kette nach Regen: test_data_gtp_ Scale');
  await expect(rows.nth(2)).toHaveAttribute('data-wx-folgt-row', 'indoor');
  await expect(rows.nth(2)).toContainText('Morgen eher drinnen');
  await expect(rows.nth(2)).toHaveAttribute('href', '#/week');
  // the card stands right under today's weather, before the hours
  const [a, b] = await Promise.all([page.locator('[data-wx-today]').boundingBox(), card.boundingBox()]);
  expect(b.y).toBeGreaterThan(a.y);
  // the rain things lead to the packing list of that tour
  await rows.nth(0).click();
  await expect(page).toHaveURL(/#\/pack/);
});

test('Daraus folgt: on a dry week the card is not there', async ({ page, context }, info) => {
  await openHome(page, context, info, { data: homeFixture(), weather: mock([]) });
  await page.goto('./#/wetter');
  await expect(page.locator('[data-wx-today]')).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('[data-wx-folgt]')).toHaveCount(0);
});
