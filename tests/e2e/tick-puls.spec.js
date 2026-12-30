// Bereich: Training, Woche und Challenge
// «Puls zu jedem Haken» (Noah «1a 2a» 29.12.2026): a tick with a duration (here Yoga, 30 minutes) shows the pulse of the watch on the page «Geschafft» and as «Ø Puls» in
// «Alle Aktivitäten»; Heute fetches the missing pulse of the last days by itself. German, phone + desktop, fictional data, the clock on Friday 9 October 2026, 09:00 Zurich.
import { test, expect } from '@playwright/test';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';

const KEY = 'test_data_uk_key';
// a tap «just now» (08:20:17 Zurich): the 30 minutes before it are the yoga
const TICK = { id: 'fl-yoga-t1', actId: 'yoga', day: TODAY, at: `${TODAY}T06:20:17.123Z`, n: 1, min: 30 };
const NODUR = { id: 'fl-yoga-t2', actId: 'yoga', day: addDays(TODAY, -1), at: `${addDays(TODAY, -1)}T16:05:44.321Z`, n: 1 };
// minute 0 = 10 minutes before the start; the yoga runs from minute 10 to 40: 90 beats, the minutes before 70, the three after 75
const curve = () => {
  const c = [];
  for (let m = 0.5; m < 43; m += 1) c.push([m, m < 10 ? 70 : m <= 40 ? 90 + (m > 20 && m < 21 ? 5 : 0) : 75]);
  return { ok: true, curve: c, stepS: 60, avg: 88, max: 95, n: 400, tailS: 180, endMin: 40 };
};

async function open(page, context, hash, { log = [TICK, NODUR], server = 'ok' } = {}) {
  const asked = [];
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'GET, POST, OPTIONS' };
  await context.route(/packgen-three\.vercel\.app\/api\/google/, async (route) => {
    const req = route.request();
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    const url = new URL(req.url());
    asked.push({ step: url.searchParams.get('step'), start: url.searchParams.get('start'), end: url.searchParams.get('end'), tail: url.searchParams.get('tail') });
    if (server === 'down') return route.abort();
    return route.fulfill({ status: 200, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify(curve()) });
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
  await put(page, { flowLog: log, healthDays: Array.from({ length: 10 }, (_, i) => ({ date: addDays(TODAY, -i - 1), restingHr: 58, src: 'test' })) });
  await page.reload();
  await ready(page);
  await page.goto(`./${hash}`);
  await ready(page);
  return { asked, errors };
}

test('Geschafft: a yoga tick with 30 minutes shows the pulse of the watch, the minutes it used, and asks the watch once', async ({ page, context }) => {
  const { asked, errors } = await open(page, context, `#/flow/geschafft?e=${TICK.id}`);
  const card = page.locator('[data-tick-puls="tick"]');
  await expect(card.locator('[data-tick-puls-mean]')).toContainText('90');
  await expect(card.locator('[data-tick-puls-zahlen]')).toContainText('Höchster');
  await expect(card.locator('[data-tick-puls-zeit]')).toContainText('Puls der Uhr von 07:50 bis 08:20'); // Zurich is UTC+2
  await expect(card.locator('path.ln')).toBeVisible();
  expect(asked).toHaveLength(1);
  expect(asked[0]).toMatchObject({ step: 'hr-curve', start: `${TODAY}T05:40:17.123Z`, end: `${TODAY}T06:20:17.123Z`, tail: '180' });
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-tick-puls-mean]')).toContainText('90');
  expect(asked).toHaveLength(1); // kept on the device: nobody is asked again
  expect(errors).toEqual([]);
});

test('Geschafft: a tick without a duration has no pulse card and the watch is not asked', async ({ page, context }) => {
  const { asked, errors } = await open(page, context, `#/flow/geschafft?e=${NODUR.id}`);
  await expect(page.locator('[data-geschafft-head]')).toBeVisible();
  await expect(page.locator('[data-tick-puls]')).toHaveCount(0);
  expect(asked).toHaveLength(0);
  expect(errors).toEqual([]);
});

test('Geschafft: the duration chip brings the card, the watch is asked again for another duration', async ({ page, context }) => {
  const { asked } = await open(page, context, `#/flow/geschafft?e=${NODUR.id}`);
  await expect(page.locator('[data-tick-puls]')).toHaveCount(0);
  await page.locator('[data-geschafft-mins] [data-min="30"]').click();
  await expect(page.locator('[data-tick-puls-mean], [data-tick-puls-none]').first()).toBeVisible();
  expect(asked.length).toBeGreaterThanOrEqual(1);
});

test('Geschafft: without a connection the card says so and offers «Nochmals»', async ({ page, context }) => {
  await open(page, context, `#/flow/geschafft?e=${TICK.id}`, { server: 'down' });
  await expect(page.locator('[data-tick-puls-fehler]')).toContainText('Gerade keine Verbindung');
  await expect(page.locator('[data-tick-puls-again]')).toBeVisible();
});

test('All activities: the yoga tick has an «Ø Puls» from the watch', async ({ page, context }) => {
  const { errors } = await open(page, context, '#/flow/alle');
  const row = page.locator('[data-activity="fl-yoga-t1"]').locator('xpath=ancestor::*[self::tr or self::li or self::article][1]');
  await expect(row).toContainText('90');
  expect(errors).toEqual([]);
});

test('Heute fetches the pulse of the last days by itself, once, and the page of the tick has it ready', async ({ page, context }) => {
  const { asked, errors } = await open(page, context, '#/');
  await page.clock.runFor(6000);
  await expect.poll(() => asked.length).toBe(1);
  expect(asked[0]).toMatchObject({ step: 'hr-curve', start: `${TODAY}T05:40:17.123Z` });
  await page.goto(`./#/flow/geschafft?e=${TICK.id}`);
  await ready(page);
  await expect(page.locator('[data-tick-puls-mean]')).toContainText('90');
  expect(asked).toHaveLength(1);
  expect(errors).toEqual([]);
});
