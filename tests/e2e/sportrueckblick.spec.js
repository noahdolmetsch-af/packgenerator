// «Rückblick pro Sportart» (Noah 21.11.2026 «ich möchte alle entwürfe 1-3 umsetzen», S4): Auswerten › Sportjahr › one sport.
// Fictional data only; the clock stands on Friday 9 October 2026, 09:00 in Europe/Zurich; German UI, phone + desktop.
// SHOTS=<folder> saves pictures (Handy 390 / Computer 1440).
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { D0, addDays, put } from './aktiv-fixture.js';
import { flowSeeded } from './wall-fixture.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');
const SHOTS = process.env.SHOTS || '';

/** Fictional rows: two years of runs from «Strava» and some by hand (tennis without minutes). */
function rows() {
  const activities = [];
  const flowLog = [];
  let n = 0;
  for (const [start, count] of [['2025-01-01', 365], ['2026-01-01', 281]]) {
    for (let i = 0; i < count; i++) {
      const day = addDays(start, i);
      if (day > '2026-10-02') continue;
      if (i % 5 === 1) {
        const id = `fx-u${++n}`;
        const sec = 2400 + (i % 7) * 300;
        activities.push({ id, day, time: '07:00', start: `${day}T05:00:00.000Z`, name: 'Fictional run', type: 'Run', kind: 'run', km: 7 + (i % 6), hm: 60, movingS: sec, hrAvg: 150 });
        flowLog.push({ id: `fl-strava-${id}`, actId: 'run', day, at: `${day}T05:00:00.000Z`, n: 1, min: Math.round(sec / 60), via: 'strava', stravaId: id });
      }
      if (i % 3 === 2) flowLog.push({ id: `fx-t${day}`, actId: 'tennis', day, at: `${day}T18:00:00.000Z`, n: 1 }); // no minutes: «ca.»
    }
  }
  return { activities, flowLog };
}

async function open(page, context, hash) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  await page.goto(hash);
  await ready(page);
  await flowSeeded(page);
  await put(page, rows());
  await page.reload();
  await ready(page);
  return errors;
}
async function shot(page, info, name) {
  if (!SHOTS) return;
  const w = info.project.name === 'phone' ? 390 : 1440;
  await page.waitForTimeout(900);
  await page.evaluate(() => window.scrollTo(0, 0));
  const vp = page.viewportSize();
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.setViewportSize({ width: vp.width, height: Math.max(vp.height, h) });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${SHOTS}/${name}-${w}.png`, fullPage: true });
  await page.setViewportSize(vp);
}
const press = (loc, info) => (info.project.name === 'phone' ? loc.tap() : loc.click());

test('Rückblick: the year of one sport against the year before, where it comes from, best values', async ({ page, context }, info) => {
  const errors = await open(page, context, './#/auswerten/sportjahr/run');
  const pg = page.locator('[data-rueckblick="run"]');
  await expect(pg).toBeVisible();
  await expect(pg.locator('h1')).not.toHaveText('');
  await press(pg.locator('[data-period-bar] [data-key="year"]'), info);
  await expect(pg.locator('[data-sr-hours]')).toContainText(/\d+ h/);
  const units = Number((await pg.locator('[data-sr-units]').innerText()).replace(/\D/g, ''));
  expect(units).toBeGreaterThan(30);
  await expect(pg.locator('[data-sr-totals]')).toContainText(T('Year before'));
  await expect(pg.locator('[data-sr-avg]')).toContainText(/\d+ h( \d\d)?|\d+ min/);
  await expect(pg.locator('[data-sr-km]')).toContainText('km');
  await expect(pg.locator('[data-chart="sportrueckblick"] [data-plot]')).toHaveAttribute('data-n', '12');
  await expect(pg.locator('[data-sr-from]')).toContainText(T('Strava'));
  await expect(pg.locator('[data-sr-best]')).toContainText(T('Longest unit'));
  await expect(pg.locator('[data-sr-best]')).toContainText(T('Farthest distance'));
  await shot(page, info, 'rueckblick-jahr');
  expect(errors).toEqual([]);
});

test('Rückblick: a sport without distance has no km, ticks without minutes say «ca.»', async ({ page, context }, info) => {
  const errors = await open(page, context, './#/auswerten/sportjahr/tennis');
  const pg = page.locator('[data-rueckblick="tennis"]');
  await press(pg.locator('[data-period-bar] [data-key="year"]'), info);
  await expect(pg.locator('[data-sr-units]')).toBeVisible();
  await expect(pg.locator('[data-sr-km]')).toHaveCount(0);
  await expect(pg.locator('[data-sr-ca]')).toContainText('ca.');
  expect(errors).toEqual([]);
});

test('Sportjahr leads to the year of a sport, the sport page leads there too', async ({ page, context }, info) => {
  const errors = await open(page, context, './#/auswerten/sportjahr');
  const pg = page.locator('[data-sportjahr]');
  await press(pg.locator('[data-period-bar] [data-key="year"]'), info);
  await press(pg.locator('[data-sj-open="run"]'), info);
  await expect(page).toHaveURL(/#\/auswerten\/sportjahr\/run/);
  await expect(page.locator('[data-rueckblick="run"]')).toBeVisible();
  await page.goto('./#/flow/sport/act:run');
  await ready(page);
  const card = page.locator('[data-sport-year]');
  await expect(card).toBeVisible();
  await press(card.locator('a'), info);
  await expect(page).toHaveURL(/#\/auswerten\/sportjahr\/run/);
  expect(errors).toEqual([]);
});

test('Rückblick: an unknown sport is empty and leads back', async ({ page, context }) => {
  const errors = await open(page, context, './#/auswerten/sportjahr/nothing');
  const pg = page.locator('[data-rueckblick="nothing"]');
  await expect(pg.locator('[data-empty]')).toContainText(T('Nothing in this period'));
  await expect(pg.locator('[data-empty] a')).toHaveAttribute('href', '#/auswerten/sportjahr');
  expect(errors).toEqual([]);
});

test('Rückblick: calm rides month by month as watt per heartbeat, with the sentence against the 90 days before and the pulse rise of long rides (Noah 09.12.2026)', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/auswerten/sportjahr/bike');
  await ready(page);
  await flowSeeded(page);
  const activities = [];
  const flowLog = [];
  for (let i = 0; i < 60; i++) {
    const day = addDays('2026-02-01', i * 4);
    if (day > '2026-10-02') break;
    const id = `fx-r${i}`;
    const w = 130 + Math.floor(i / 6) * 4; // a little more power for the same pulse as the months go by
    activities.push({ id, day, time: '07:00', start: `${day}T05:00:00.000Z`, name: 'Fictional ride', type: 'Ride', kind: 'ride', km: 40, hm: 300, movingS: 4800, hrAvg: 110, wAvg: w, hist: { 100: 2400, 138: 1800, 175: 600 }, halves: [{ s: 2400, hr: 106, w }, { s: 2400, hr: 114, w }] });
    flowLog.push({ id: `fl-strava-${id}`, actId: 'bike', day, at: `${day}T05:00:00.000Z`, n: 1, min: 80, via: 'strava', stravaId: id });
  }
  await put(page, { activities, flowLog });
  await page.reload();
  await ready(page);
  const card = page.locator('[data-sport-verlauf]');
  await expect(card).toBeVisible();
  await expect(card.locator('[data-sv-sentence]')).toContainText('höher als in den 90 Tagen davor');
  await expect(card.locator('[data-sv-drift]')).toContainText('Lange Fahrten des letzten halben Jahres');
  await expect(card.locator('[data-sv-drift]')).toContainText('der mittlere Anstieg war 8 %');
  await expect(card.locator('[data-sv-mix]')).toContainText('Locker (Z1–Z2) 50 %');
  await expect(card.locator('[data-sv-mix-before]')).toContainText('Locker (Z1–Z2) 50 %');
  await expect(card.locator('[data-sv-mix-note]')).toContainText('vier Fünfteln');
  await expect(card.locator('[data-sv-normal]')).toContainText('Mittlere Leistung');
  if (SHOTS) {
    await card.evaluate((e) => e.style.setProperty('outline', '3px solid #e8590c', 'important'));
    await shot(page, info, 'verlauf-rad'); // the whole page, cut out by the orange frame (no sticky header over the card)
  }
  expect(errors).toEqual([]);
});

test('Rückblick: runs at a calm pulse half year by half year and the height gain of ski tours per season (Noah 09.12.2026)', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/auswerten/sportjahr/run');
  await ready(page);
  await flowSeeded(page);
  const activities = [];
  const flowLog = [];
  const days = ['2025-02-03', '2025-03-03', '2025-04-03', '2025-08-03', '2025-09-03', '2025-10-03', '2026-02-03', '2026-03-03', '2026-04-03'];
  days.forEach((day, i) => {
    const id = `fx-lauf${i}`;
    const sec = day < '2026-01-01' ? 3000 : 2880; // a little faster in 2026 at the same pulse
    activities.push({ id, day, time: '07:00', start: `${day}T05:00:00.000Z`, name: 'Fictional run', type: 'Run', kind: 'run', km: 8, hm: 40, movingS: sec, hrAvg: 140 });
    flowLog.push({ id: `fl-strava-${id}`, actId: 'run', day, at: `${day}T05:00:00.000Z`, n: 1, min: sec / 60, via: 'strava', stravaId: id });
  });
  await put(page, { activities, flowLog });
  await page.reload();
  await ready(page);
  const card = page.locator('[data-sport-verlauf]');
  await expect(card.locator('[data-sv-pace] li')).toHaveCount(3);
  await expect(card.locator('[data-sv-pace-sentence]')).toContainText('schneller als im Halbjahr davor');
  await expect(card.locator('[data-sv-pace]')).toContainText('6:00 min/km');
  if (process.env.SHOTS) {
    await card.evaluate((e) => e.style.setProperty('outline', '3px solid #e8590c', 'important'));
    await shot(page, info, 'verlauf-lauf'); // the whole page, cut out by the orange frame (no sticky header over the card)
  }
  expect(errors).toEqual([]);
});

test('Rückblick: ski tours show their height gain per season (Noah 09.12.2026)', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/auswerten/sportjahr/skitour');
  await ready(page);
  await flowSeeded(page);
  const activities = [];
  const flowLog = [];
  [['2025-01-10', 900], ['2025-02-10', 1100], ['2025-12-20', 1200], ['2026-02-02', 1000], ['2026-03-02', 1300]].forEach(([day, hm], i) => {
    const id = `fx-ski${i}`;
    activities.push({ id, day, time: '08:00', start: `${day}T06:00:00.000Z`, name: 'Fictional tour', type: 'BackcountrySki', kind: 'ski', km: 10, hm, movingS: 14400 });
    flowLog.push({ id: `fl-strava-${id}`, actId: 'skitour', day, at: `${day}T06:00:00.000Z`, n: 1, min: 240, via: 'strava', stravaId: id });
  });
  await put(page, { activities, flowLog });
  await page.reload();
  await ready(page);
  const card = page.locator('[data-sport-verlauf]');
  await expect(card.locator('[data-sv-seasons] li')).toHaveCount(2);
  await expect(card.locator('[data-sv-seasons] li').first()).toContainText('2025/26');
  await expect(card.locator('[data-sv-seasons] li').first()).toContainText(/3.500 Hm/);
  expect(errors).toEqual([]);
});

test('Rückblick: what is usual for a sport (middle half of 12 months) and where the newest activity stands (Noah 09.12.2026)', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/auswerten/sportjahr/run');
  await ready(page);
  await flowSeeded(page);
  const activities = [];
  const flowLog = [];
  // 12 earlier runs of 40..95 minutes (pulse 110..132) and a newest one of 3 hours with a higher pulse
  for (let i = 0; i < 13; i++) {
    const day = addDays('2026-06-01', i * 7);
    const last = i === 12;
    const min = last ? 180 : 40 + i * 5;
    const id = `fx-nb${i}`;
    activities.push({ id, day, time: '07:00', start: `${day}T05:00:00.000Z`, name: 'Fictional run', type: 'Run', kind: 'run', km: min / 6, hm: 40, movingS: min * 60, hrAvg: last ? 140 : 110 + i * 2 });
    flowLog.push({ id: `fl-strava-${id}`, actId: 'run', day, at: `${day}T05:00:00.000Z`, n: 1, min, via: 'strava', stravaId: id });
  }
  await put(page, { activities, flowLog });
  await page.reload();
  await ready(page);
  const card = page.locator('[data-sport-verlauf]');
  const normal = card.locator('[data-sv-normal]');
  await expect(normal).toContainText('55 min – 1 h 20');
  await expect(normal).toContainText('116 – 127');
  await expect(card.locator('[data-sv-normal-note]')).toContainText('dauerte 3 h, länger als sonst');
  await expect(card.locator('[data-sv-normal-note]')).toContainText('höher als sonst');
  if (process.env.SHOTS) {
    await card.evaluate((e) => e.style.setProperty('outline', '3px solid #e8590c', 'important'));
    await shot(page, info, 'normalbereich');
  }
  expect(errors).toEqual([]);
});
