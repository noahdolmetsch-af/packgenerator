// Bereich: Heute
// «Fenster der Woche» (Noah «1-5a» 01.01.2027, Idee C): die zugeklappte Zeile auf Heute, die Noah selbst öffnet. Erfundene Daten: Wohnort und Velo aus der Testdatei,
// Wetter (Open-Meteo) und Velo-Router (BRouter) werden nachgebildet, nichts geht ins Netz. Mittwoch, 12 Uhr (clock.js): Mi Nachmittag Regen, Do und Fr nass,
// Sa trocken und kühl, So trocken, Mo nass, Di trocken.
import { test, expect, noonToday } from './clock.js';
import { readFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { settle, openData } from './settle.js';

const tr = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const base = JSON.parse(readFileSync(fileURLToPath(new URL('./fixture.json', import.meta.url)), 'utf8'));
const HOME = { name: 'test_data_gtp_ Heimat', lat: 47.37, lon: 8.54 };
const SHOTS = process.env.SHOTS_DIR ?? null;
const shot = async (page, info, name) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: `${SHOTS}/${name}-${info.project.name === 'phone' ? '390' : '1440'}.png` });
};

/** 0 = Wednesday (today). Which hours of a day are wet. */
const WET = { 0: (h) => h >= 13, 1: () => true, 2: (h) => h >= 6 && h <= 20, 5: () => true };
const TEMP = { 3: [4, 8], 4: [3, 7] };

function meteo() {
  const noon = noonToday(new Date());
  const day0 = noon.getTime() - 12 * 36e5;
  const off = /GMT([+-]\d\d):?(\d\d)?/.exec(new Intl.DateTimeFormat('en', { timeZone: 'Europe/Zurich', timeZoneName: 'longOffset' }).format(noon));
  const offset = off ? (Number(off[1]) < 0 ? -1 : 1) * (Math.abs(Number(off[1])) * 3600 + Number(off[2] ?? 0) * 60) : 3600;
  const time = [];
  const hourly = { time: [], temperature_2m: [], apparent_temperature: [], precipitation_probability: [], precipitation: [], weather_code: [], wind_speed_10m: [], wind_gusts_10m: [] };
  const daily = { time: [], sunrise: [], sunset: [], uv_index_max: [] };
  for (let n = -1; n < 15; n++) {
    const t0 = day0 + n * 864e5;
    daily.time.push(t0 / 1000);
    daily.sunrise.push((t0 + 8 * 36e5) / 1000);
    daily.sunset.push((t0 + 17 * 36e5) / 1000);
    daily.uv_index_max.push(1);
    const [lo, hi] = TEMP[n] ?? [3, 6];
    for (let h = 0; h < 24; h++) {
      const wet = WET[n]?.(h) ?? false;
      time.push(t0 + h * 36e5);
      hourly.time.push((t0 + h * 36e5) / 1000);
      const temp = lo + ((hi - lo) * Math.max(0, Math.sin(((h - 6) / 24) * 2 * Math.PI))) ;
      hourly.temperature_2m.push(temp);
      hourly.apparent_temperature.push(temp - 2);
      hourly.precipitation_probability.push(wet ? 90 : 5);
      hourly.precipitation.push(wet ? 1.2 : 0);
      hourly.weather_code.push(wet ? 63 : 2);
      hourly.wind_speed_10m.push(9);
      hourly.wind_gusts_10m.push(16);
    }
  }
  return { latitude: HOME.lat, longitude: HOME.lon, elevation: 420, utc_offset_seconds: offset, hourly, daily };
}

const rad = (d) => (d * Math.PI) / 180;
const km = (a, b) => {
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(x));
};
/** An invented answer of the bike router: a gentle curve between the first and the last point of the leg. */
function router(route) {
  const q = new URL(route.request().url()).searchParams.get('lonlats') ?? '';
  const pts = q.split('|').map((s) => s.split(',').map(Number)).map(([lon, lat]) => ({ lat, lon }));
  const coords = [];
  for (let i = 0; i < pts.length - 1; i++) {
    for (let k = 0; k < 5; k++) {
      const f = k / 5;
      coords.push([pts[i].lon + (pts[i + 1].lon - pts[i].lon) * f, pts[i].lat + (pts[i + 1].lat - pts[i].lat) * f, 420 + 30 * Math.sin(coords.length / 3)]);
    }
  }
  coords.push([pts.at(-1).lon, pts.at(-1).lat, 420]);
  let len = 0;
  for (let i = 0; i < pts.length - 1; i++) len += km(pts[i], pts[i + 1]) * 1.25;
  const features = [{ type: 'Feature', properties: { 'track-length': String(Math.round(len * 1000)), 'filtered ascend': String(Math.round(len * 11)), 'total-time': String(Math.round(len * 200)) }, geometry: { type: 'LineString', coordinates: coords } }];
  return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ type: 'FeatureCollection', features }) });
}

const allTrips = (page) =>
  page.evaluate(
    () =>
      new Promise((ok) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const q = r.result.transaction('trips').objectStore('trips').getAll();
          q.onsuccess = () => (r.result.close(), ok(q.result));
        };
      }),
  );

async function start(page, context, info) {
  const data = structuredClone(base);
  data.tables.settings.push({ key: 'homePlace', value: HOME });
  const file = info.outputPath('fenster-fixture.json');
  (await import('node:fs')).writeFileSync(file, JSON.stringify(data));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await page.route(/api\.open-meteo\.com\/v1\/forecast/, (route) => route.fulfill({ json: meteo() }));
  await page.route(/brouter\.de/, router);
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  page.on('dialog', (d) => d.accept());
  await page.goto('./');
  const dlg = await openData(page);
  await dlg.getByLabel(tr('Import backup')).setInputFiles(file);
  await dlg.getByRole('button', { name: tr('Replace all data') }).press('Enter');
  await settle(page);
  await expect(dlg.getByText(/importiert|Imported/)).toBeVisible();
  // the import came onto an empty device: «Starte hier» would still stand (home.firstSteps); with bike and gear a real device has left it
  await page.evaluate(() => localStorage.removeItem('home.firstSteps'));
  await page.goto('./#/');
  await page.reload();
  await settle(page);
}

test('Fenster der Woche: closed on Heute, open with four lines, one tap makes the tour and the packing list', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, info);

  const card = page.locator('[data-fenster]');
  const row = page.locator('[data-fenster-zeile]');
  await expect(row).toBeVisible({ timeout: 20_000 });
  await row.scrollIntoViewIfNeeded();
  await expect(row).toContainText(tr('Window of the week'));
  // Samstag ist der erste Tag, der trocken und kühl ist (Mi Nachmittag, Do, Fr und Mo sind nass)
  await expect(row).toContainText('Samstag');
  await expect(card).not.toHaveAttribute('open', '');
  await shot(page, info, 'F1-zu');

  await row.click();
  await expect(card).toHaveAttribute('open', '');
  await expect(page.locator('[data-fenster-wetter]')).toContainText('trocken');
  await expect(page.locator('[data-fenster-woche]')).toContainText(tr('No long ride yet this week.'));
  await expect(page.locator('[data-fenster-runde]')).not.toContainText(tr('Looking for a round …'), { timeout: 60_000 });
  await expect(page.locator('[data-fenster-runde]')).toContainText('km');
  await shot(page, info, 'F2-offen');

  // Anderer Tag: der nächste Tag, der passt
  await page.locator('[data-fenster-anderer]').click();
  await expect(card.locator('.ttl')).not.toContainText('Samstag');
  await shot(page, info, 'F3-anderer-tag');
  // a day round: the offers go round and come back to Samstag
  for (let i = 0; i < 7 && !/Samstag/.test((await card.locator('.ttl').textContent()) ?? ''); i++) await page.locator('[data-fenster-anderer]').click();
  await expect(card.locator('.ttl')).toContainText('Samstag');

  // Ein Tipp: die Tour steht am Samstag, die Packliste öffnet sich
  await page.locator('[data-fenster-anlegen]').click();
  await expect(page).toHaveURL(/#\/pack/);
  await expect.poll(async () => (await allTrips(page)).length).toBeGreaterThan(base.tables.trips.length);
  const made = (await allTrips(page)).find((t) => !base.tables.trips.some((b) => b.id === t.id));
  const sat = await page.evaluate(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
  expect(made.startDate).toBe(sat);
  expect(made.route?.km).toBeGreaterThan(20);
  expect(made.wx.rain).toBe('none');
  await shot(page, info, 'F4-packliste');
  expect(errors).toEqual([]);
});

test('Fenster der Woche: Not this week puts the line away until Monday', async ({ page, context }, info) => {
  await start(page, context, info);
  const row = page.locator('[data-fenster-zeile]');
  await expect(row).toBeVisible({ timeout: 20_000 });
  await row.click();
  await page.locator('[data-fenster-nicht]').click();
  await expect(page.locator('[data-fenster]')).toHaveCount(0);
  // the Monday is kept on this device; after a reload the line reads the week and stays away
  await expect.poll(() => page.evaluate(() => localStorage.getItem('pg.fensterSkip'))).toBeTruthy();
  await page.reload();
  await settle(page);
  await expect(page.locator('[data-fenster]')).toHaveCount(0);
});
