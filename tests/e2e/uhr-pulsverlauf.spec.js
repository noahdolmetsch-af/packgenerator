// Bereich: Training, Woche und Challenge
// «Fitbit-Einheiten mit Pulsverlauf» (Noah 01.12.2026): a workout only the Fitbit watch recorded stands in Training › Aktivitäten, opens its own page with
// the numbers, the time in the zones and the pulse over the time. The pulse comes from the server once and is kept on the device.
// German, phone + desktop, fictional data, the clock on Friday 9 October 2026 (Zurich is UTC+2 then).
import { test, expect } from '@playwright/test';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';

const DAY = addDays(TODAY, -3);
const KEY = 'test_data_uk_key';
const gym = { type: 'WEIGHTS', name: 'Gym', start: '18:05', end: '19:00', min: 55, hr: 118, kcal: 310, azm: 22, steps: 900 };
const curve = Array.from({ length: 40 }, (_, i) => [i * 1.4, 95 + Math.round(40 * Math.sin(i / 5) ** 2) + (i > 25 ? 15 : 0)]);

const rows = () => ({
  healthDays: [{ date: DAY, exercises: [gym], restingHr: 52, steps: 7000 }],
  activities: [],
});

async function open(page, context, { server = 'ok', reply = null, data = rows } = {}) {
  const asked = [];
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'GET, POST, OPTIONS' };
  await context.route(/packgen-three\.vercel\.app\/api\/google/, async (route) => {
    const req = route.request();
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    const url = new URL(req.url());
    asked.push({ step: url.searchParams.get('step'), start: url.searchParams.get('start'), end: url.searchParams.get('end'), tail: url.searchParams.get('tail'), auth: req.headers().authorization ?? null });
    if (server === 'down') return route.abort();
    return route.fulfill({ status: 200, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify(reply ?? { ok: true, curve, stepS: 84, avg: 121, max: 150, n: 660 }) });
  });
  await context.addInitScript((key) => {
    localStorage.setItem('lang', 'de');
    localStorage.setItem('pg.strava.key', key);
  }, KEY);
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow');
  await ready(page);
  await put(page, data());
  await page.goto('./#/flow/training?view=list');
  await page.reload();
  await ready(page);
  return { asked, errors };
}

test('Fitbit workout: the list shows it, its page shows numbers, zones and the pulse over time, fetched once', async ({ page, context }) => {
  const { asked, errors } = await open(page, context);
  const row = page.locator('[data-from-watch][data-activity]').first();
  await expect(row).toBeVisible();
  await expect(row).toContainText('Gym');
  await expect(row).toContainText('Von deiner Fitbit-Uhr');
  await row.click();
  await expect(page).toHaveURL(/#\/flow\/training\/w\//);
  await expect(page.locator('h1').first()).toContainText('Gym');
  await expect(page.locator('[data-section="values"] [data-val="kcal"]')).toContainText('310');
  await expect(page.locator('[data-section="values"] [data-val="hr"]')).toContainText('121 / 150');
  await expect(page.locator('[data-section="zone-time"] [data-zone]')).toHaveCount(5);
  await expect(page.locator('[data-section="curve"] svg path.ln')).toBeVisible();
  expect(asked).toHaveLength(1);
  expect(asked[0]).toMatchObject({ step: 'hr-curve', start: `${DAY}T16:05:00.000Z`, end: `${DAY}T17:00:00.000Z`, auth: `Bearer ${KEY}` });
  // a second open (after a reload) comes from the device: nobody is asked again
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-section="curve"] svg path.ln')).toBeVisible();
  expect(asked).toHaveLength(1);
  expect(errors).toEqual([]);
});

test('Fitbit workout: without a connection the page says so, offers «Nochmals» and keeps the numbers', async ({ page, context }) => {
  await open(page, context, { server: 'down' });
  await page.locator('[data-from-watch][data-activity]').first().click();
  await expect(page.locator('[data-section="values"] [data-val="kcal"]')).toContainText('310');
  await expect(page.locator('[data-section="curve-missing"]')).toContainText('Gerade keine Verbindung');
  await expect(page.locator('[data-curve-again]')).toBeVisible();
  await expect(page.locator('[data-section="curve"]')).toHaveCount(0);
});

test('Fitbit workout: the same session on Strava is not listed twice and the Strava page is offered', async ({ page, context }) => {
  const { asked } = await open(page, context);
  const ride = { type: 'OUTDOOR_BIKE', name: 'Radfahren', start: '07:05', end: '08:05', min: 60, hr: 130 };
  const strava = { id: 'test_data_uk_ride', day: DAY, time: '07:00', start: `${DAY}T05:00:00Z`, name: 'Morgenfahrt', type: 'Ride', kind: 'bike', km: 25, hm: 200, movingS: 3600, elapsedS: 3700, hrAvg: 140, hrMax: 160, hist: { 130: 1800, 150: 1800 } };
  await put(page, { healthDays: [{ date: DAY, exercises: [gym, ride] }], activities: [strava] });
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-activity]')).toHaveCount(2); // the Strava ride and the gym workout; the watch's ride is the same session
  await page.goto(`./#/flow/training/w/${encodeURIComponent(`${DAY}|07:05|OUTDOOR_BIKE`)}`);
  await ready(page);
  await expect(page.locator('[data-same-strava]')).toBeVisible();
  await expect(page.locator('[data-edge-hint]')).toHaveCount(0); // a ride the bike computer recorded needs no hint
  await expect(page.locator('[data-same-strava]')).toHaveAttribute('href', /#\/flow\/training\/a\/test_data_uk_ride/);
  await expect.poll(() => asked.length).toBeGreaterThanOrEqual(1); // the pulse is fetched a moment after the page has drawn (red once under load, 06.12.2026)
});

test('Fitbit workout: an address without a workout says so and leads back to the list', async ({ page, context }) => {
  await open(page, context);
  await page.goto('./#/flow/training/w/2026-01-01%7C10%3A00%7CWEIGHTS');
  await ready(page);
  await expect(page.getByText('Diese Einheit ist nicht (mehr) hier.')).toBeVisible();
  await expect(page.locator('a[href="#/flow/training?view=list"]').last()).toBeVisible();
});

test('Fitbit workout: «Wie war\'s?» shows no «0 km» and its name opens the page with the pulse', async ({ page, context }) => {
  const { asked } = await open(page, context);
  const d = addDays(TODAY, -1);
  const spin = { type: 'SPINNING', name: 'Spinning', start: '12:18', end: '12:47', min: 29, hr: 131, kcal: 261, azm: 47, km: 0.03 };
  await put(page, { healthDays: [{ date: d, exercises: [spin] }] });
  await page.goto('./#/flow');
  await page.reload();
  await ready(page);
  const row = page.locator('[data-section="feel-ask"] [data-feel-row]').first();
  // called like the activity it counts for (Indoor-Velo, Noah 01.12.2026), the watch's own word stays small beside it
  await expect(row).toContainText('Indoor-Velo');
  await expect(row).toContainText('Spinning');
  await expect(row).not.toContainText('0 km');
  await row.locator('[data-feel-detail]').click();
  await expect(page).toHaveURL(/#\/flow\/training\/w\//);
  await expect(page.locator('h1').first()).toContainText('Indoor-Velo');
  await expect(page.locator('.pagehead').first()).toContainText('Spinning');
  await expect(page.locator('[data-section="values"] [data-val="km"]')).toHaveCount(0);
  await expect(page.locator('[data-section="curve"] svg path.ln')).toBeVisible();
  expect(asked.at(-1)).toMatchObject({ step: 'hr-curve' });
});

test('Fitbit workout: a ride without a distance is called «Indoor-Velo», one with a distance «Velo»', async ({ page, context }) => {
  await open(page, context);
  const ride = (start, min, extra = {}) => ({ type: 'BIKING', name: 'Radfahren', start, end: null, min, hr: 120, kcal: 400, ...extra });
  await put(page, { healthDays: [{ date: DAY, exercises: [ride('08:00', 60), ride('13:00', 120, { km: 42.5, hm: 600 })] }] });
  await page.reload();
  await ready(page);
  const rowsW = page.locator('[data-from-watch][data-activity]');
  const indoor = rowsW.filter({ hasText: '08:00' }).or(rowsW.filter({ hasText: 'Indoor-Velo' }));
  await expect(indoor.first()).toContainText('Indoor-Velo');
  await expect(indoor.first()).toContainText('Radfahren');
  await expect(rowsW.filter({ hasText: 'Velo' }).filter({ hasNotText: 'Indoor-Velo' }).first()).toContainText('Radfahren');
});

test('Fitbit workout: the page shows the splits and the laps the watch counted, and one zone table (Noah 07.12.2026 «2a» «3a»)', async ({ page, context }) => {
  await open(page, context);
  const splits = Array.from({ length: 12 }, (_, i) => ({ s: 300 + i * 4, m: 1000, hr: 140 + i }));
  await put(page, {
    healthDays: [
      {
        date: DAY,
        exercises: [{ ...gym, zoneMin: { light: 4, mod: 31, vig: 18, peak: 2.5 }, splits, laps: [{ s: 1500, m: 5000, hr: 150 }, { s: 1800, m: 6000, hr: 155 }] }],
        hrBounds: { light: [98, 118], mod: [119, 144], vig: [145, 170], peak: [171, 190] },
        restingHr: 52,
        steps: 7000,
      },
    ],
  });
  await page.reload();
  await ready(page);
  await page.locator('[data-from-watch][data-activity]').first().click();
  await expect(page).toHaveURL(/#\/flow\/training\/w\//);
  // the four zones of the watch are gone: ONE table of the zones of the app, with minutes and percent (Noah 08.12.2026 «A»)
  await expect(page.locator('[data-section="watch-zones"]')).toHaveCount(0);
  await expect(page.locator('[data-section="zone-time"] li[data-zone]')).toHaveCount(5);
  await expect(page.locator('[data-section="zone-time"] [data-zone-parts]')).toContainText('Locker (Z1–Z2)');
  const sp = page.locator('[data-watch-table="splits"]');
  await expect(sp.locator('tbody tr')).toHaveCount(10); // the first ten, the rest on a tap
  await page.locator('[data-watch-all="splits"]').click();
  await expect(sp.locator('tbody tr')).toHaveCount(12);
  await expect(page.locator('[data-watch-table="laps"] tbody tr')).toHaveCount(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
});

test('Fitbit workout: a workout of the old shape shows no empty parts', async ({ page, context }) => {
  await open(page, context);
  await page.locator('[data-from-watch][data-activity]').first().click();
  await expect(page.locator('[data-section="values"]')).toBeVisible();
  await expect(page.locator('[data-section="watch-zones"]')).toHaveCount(0);
  await expect(page.locator('[data-watch-table]')).toHaveCount(0);
});

test('Fitbit workout: the pulse chart can be tapped, marks the highest value, shows the recovery, colours a zone and draws the last similar workout (Noah 08.12.2026)', async ({ page, context }) => {
  const run = { type: 'RUN', name: 'Lauf', start: '18:05', end: '18:17', min: 12, km: 2.1, hr: 146, kcal: 150, azm: 21 };
  const before = { ...run, start: '18:00', end: '18:13', min: 13 };
  const cv = [];
  for (let i = 0; i <= 30; i++) {
    const m = i * 0.5;
    cv.push([m, m <= 12 ? 100 + Math.round(66 * (1 - Math.exp(-m / 3))) + (Math.round(m * 2) === 20 ? 6 : 0) : 166 - Math.round(52 * (1 - Math.exp(-(m - 12) / 1.6)))]);
  }
  const reply = { ok: true, curve: cv, stepS: 30, avg: 146, max: 172, n: 400, tailS: 180, endMin: 12 };
  const data = () => ({ healthDays: [{ date: addDays(TODAY, -10), exercises: [before], restingHr: 52 }, { date: DAY, exercises: [run], restingHr: 52, steps: 7000 }], activities: [] });
  const { asked, errors } = await open(page, context, { reply, data });
  const rowEl = page.locator('[data-from-watch][data-activity]').filter({ hasText: 'Lauf' }).first();
  await rowEl.click();
  const chart = page.locator('[data-section="curve"]');
  await expect(chart.locator('path.ln')).toBeVisible();
  expect(asked[0]).toMatchObject({ step: 'hr-curve', tail: '180' });
  // the highest value is marked and named; the recovery line has the drop
  await expect(chart.locator('[data-letzte-hoechst]')).toBeVisible();
  await expect(chart.locator('[data-letzte-hoechst-text]')).toContainText(/Max 1\d\d · Minute 10/);
  await expect(chart.locator('[data-erholung]')).toContainText('Erholung');
  await expect(chart.locator('[data-erholung]')).toContainText('Nach 1 Min');
  await expect(chart.locator('[data-erholung]')).toContainText('Nach 2 Min');
  // a tap shows the value of that minute, a tap after the end says so
  const plot = chart.locator('.plot');
  await plot.scrollIntoViewIfNeeded();
  const box = await plot.boundingBox();
  await plot.click({ position: { x: box.width * 0.4, y: box.height / 2 } });
  await expect(chart.locator('[data-letzte-wert]')).toContainText(/Minute \d+: Puls \d+, Zone \d/);
  await plot.click({ position: { x: box.width * 0.97, y: box.height / 2 } });
  await expect(chart.locator('[data-letzte-wert]')).toContainText('Nach dem Ende');
  // the grey line of the last similar workout is off at first (Noah 08.12.2026 «a»), a button shows it
  await expect(chart.locator('[data-puls-quelle]')).toContainText('Puls: Fitbit');
  await expect(chart.locator('[data-letzte-legende]')).toHaveCount(0);
  await expect(chart.locator('[data-letzte-vorher]')).toHaveCount(0);
  await chart.locator('[data-vergleich]').click();
  await expect(chart.locator('[data-letzte-legende]')).toContainText('Letztes Mal');
  await plot.click({ position: { x: box.width * 0.4, y: box.height / 2 } });
  await expect(chart.locator('[data-letzte-vorher]')).toContainText('Letztes Mal');
  await chart.locator('[data-vergleich]').click();
  await expect(chart.locator('[data-letzte-legende]')).toHaveCount(0);
  // a tap on a zone row colours its stretches; a second tap clears them
  await expect(chart.locator('path.run')).toHaveCount(0);
  await page.locator('[data-section="zone-time"] [data-zone="4"] [data-zone-pick]').click();
  await expect(chart.locator('path.run').first()).toBeVisible();
  await page.locator('[data-section="zone-time"] [data-zone="4"] [data-zone-pick]').click();
  await expect(chart.locator('path.run')).toHaveCount(0);
  await expect(page.getByText('Nur zum Ansehen')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Fitbit workout: quiet facts under the numbers, the night before and the cardio fitness (Noah 08.12.2026 «Daten 3a 4a»)', async ({ page, context }) => {
  const data = () => ({
    healthDays: [
      { date: addDays(TODAY, -30), exercises: [], vo2max: 41 },
      { date: DAY, exercises: [gym], restingHr: 52, hrvMs: 48.4, sleep: { asleepMin: 400 }, vo2max: 42.4, steps: 7000 },
    ],
    activities: [],
  });
  await open(page, context, { data });
  await page.locator('[data-from-watch][data-activity]').first().click();
  const f = page.locator('[data-section="facts"]');
  await expect(f.locator('[data-fakt="vorher"]')).toContainText('Schlaf 6 h 40');
  await expect(f.locator('[data-fakt="vorher"]')).toContainText('HRV 48');
  await expect(f.locator('[data-fakt="vorher"]')).toContainText('Ruhepuls 52');
  await expect(f.locator('[data-fakt="fitness"]')).toContainText('Kardio-Fitness');
  await expect(f.locator('[data-fakt="fitness"]')).toContainText('42.4');
  await expect(f.locator('[data-fakt="fitness"]')).toContainText('vor 4 Wochen 41');
  await expect(f.locator('[data-fakt="anstieg"]')).toHaveCount(0);
});

test('Fitbit workout: an outdoor ride only the watch knows says once, calmly, to start the bike computer with the strap next time (Noah 08.12.2026)', async ({ page, context }) => {
  await open(page, context);
  const ride = { type: 'OUTDOOR_BIKE', name: 'Radfahren', start: '07:05', end: '08:05', min: 60, hr: 130, km: 24.5 };
  await put(page, { healthDays: [{ date: DAY, exercises: [gym, ride] }], activities: [] });
  await page.reload();
  await ready(page);
  await page.goto(`./#/flow/training/w/${encodeURIComponent(`${DAY}|07:05|OUTDOOR_BIKE`)}`);
  await ready(page);
  await expect(page.locator('[data-edge-hint]')).toHaveText('Mit Brustgurt? Starte das nächste Mal den Edge.');
  if (process.env.SHOTS) {
    await page.locator('[data-edge-hint]').evaluate((e) => e.style.setProperty('outline', '3px solid #e8590c', 'important'));
    await page.locator('[data-edge-hint]').scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${process.env.SHOTS}/brustgurt-${test.info().project.name === 'phone' ? 390 : 1440}.png` });
  }
  // the gym workout gets none
  await page.goto(`./#/flow/training/w/${encodeURIComponent(`${DAY}|18:05|WEIGHTS`)}`);
  await ready(page);
  await expect(page.locator('[data-edge-hint]')).toHaveCount(0);
});
