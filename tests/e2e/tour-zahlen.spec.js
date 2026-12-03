// Bereich: Touren
// Noah 01.12.2026 «4a»: the numbers of the tour page say where they come from: the hours you typed are «geplant … h»
// (the riding time from the route and your pace has its own name), and the temperature of the strip along the route
// says «entlang der Route». German UI, phone and desktop, fictional data.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { openHome, homeFixture, trip, day, base, D0 } from './home0460-fixture.js';

const OFF = 7200;
function core() {
  const t0 = Date.parse(`${D0}T00:00:00Z`) - OFF * 1000;
  const time = Array.from({ length: 72 }, (_, i) => (t0 + i * 36e5) / 1000);
  const h = (i) => i % 24;
  const all = (v) => time.map(() => v);
  return { latitude: 47.39, longitude: 8.04, elevation: 400, utc_offset_seconds: OFF, hourly: { time, temperature_2m: time.map((_, i) => -3 + Math.min(7, Math.max(0, h(i) - 6))), apparent_temperature: time.map((_, i) => -5 + Math.min(7, Math.max(0, h(i) - 6))), precipitation_probability: all(5), precipitation: all(0), weather_code: all(1), wind_speed_10m: all(9), wind_gusts_10m: all(14), wind_direction_10m: all(270), cape: all(0), freezing_level_height: all(3000), visibility: all(20000), snowfall: all(0), snow_depth: all(0) }, daily: { time: [0, 1, 2].map((d) => (t0 + d * 864e5) / 1000), sunrise: [0, 1, 2].map((d) => (t0 + d * 864e5 + 7 * 36e5) / 1000), sunset: [0, 1, 2].map((d) => (t0 + d * 864e5 + 16.5 * 36e5) / 1000), uv_index_max: [1, 1, 1] } };
}
const mockCore = (context) => context.route(/api\.open-meteo\.com\/v1\/forecast\?.*cape/, (route) => route.fulfill({ json: core() }));
const mockLine = (context) => context.route(/api\.open-meteo\.com\/v1\/forecast\?.*latitude=[\d.]+%2C/, (route) => {
  const n = new URL(route.request().url()).searchParams.get('latitude').split(',').length;
  const t0 = Date.parse(`${day(0)}T00:00:00Z`);
  const time = Array.from({ length: 16 * 24 }, (_, i) => (t0 + i * 36e5) / 1000);
  const one = () => ({ hourly: { time, temperature_2m: time.map((_, i) => 1 + ((i % 24) > 8 ? 6 : 0)), precipitation_probability: time.map(() => 5), precipitation: time.map(() => 0), wind_speed_10m: time.map(() => 12), wind_gusts_10m: time.map(() => 20), wind_direction_10m: time.map(() => 90) } });
  return route.fulfill({ json: Array.from({ length: n }, one) });
});

const PLAN = 'test_data_gtp_Nacht';
const N = 121;
const line = Array.from({ length: N }, (_, i) => [47.2 + Math.sin((i / (N - 1)) * Math.PI * 2) * 0.35, 7.9 + (Math.cos((i / (N - 1)) * Math.PI * 2) - 1) * 0.5]);
const profile = Array.from({ length: 269 }, (_, k) => [k, 450 + (k % 50)]);
const route = { name: 'Neuland-Runde', km: 268, gainM: 2057, lossM: 2057, start: { lat: line[0][0], lon: line[0][1] }, end: { lat: line.at(-1)[0], lon: line.at(-1)[1] }, line, profile };

test('Tour page: your own hours say «geplant», the temperature along the route says so', async ({ page, context }, info) => {
  const d = JSON.parse(JSON.stringify(homeFixture()).replaceAll('test_data_gtp_ ', ''));
  const gear = base.tables.items.slice(0, 12).filter((i) => !/^TA/.test(i.id)).map((i, k) => ({ itemId: i.id, slot: 'seat', qty: 1, packed: k < 3 }));
  d.tables.trips = [
    trip('Nacht', day(2), { bike: 'Scale', days: 2, hours: 20, rideStart: ['17:00'], route, title: 'Neuland-Runde', entries: gear }),
    ...d.tables.trips.filter((x) => !/Herbstrunde|TEST-Runde/.test(x.title)),
  ];
  d.tables.settings = d.tables.settings.filter((s) => s.key !== 'pg-way-memory');
  d.tables.settings.push({ key: 'pace', value: { kmh: 24, climbMh: 700, n: 12 } });
  await context.addInitScript((id) => localStorage.setItem('pack.currentTrip', id), PLAN);
  await openHome(page, context, info, { data: d, hour: 9, weather: mockCore });
  await mockLine(context);
  await page.goto('./#/pack');
  // the hours you typed: «geplant 20 h»; the riding time from the route stays «Fahrzeit»
  const perDay = page.locator('.cond .cell', { hasText: DE['Per day'] });
  await expect(perDay).toContainText(DE['planned {n} h'].replace('{n}', '20'), { timeout: 60000 });
  await expect(page.getByText(DE['Riding time'] ?? 'Fahrzeit').first()).toBeVisible();
  // the strip along the route names its range
  await expect(page.locator('[data-wx-timeline] .wt-sum').first()).toContainText(DE['along the route {range}'].replace(' {range}', ''), { timeout: 60000 });
});
