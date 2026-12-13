// Bereich: Auswerten und Analyse
// «Üblich-Band», «Diese Woche in einem Satz» und «Ein leerer Zustand statt fünf» (Noah «1b 2a 3b» 12.12.2026, Skizzen A, B, C):
// Auswerten › Woche, German, phone + desktop, fictional rides, the clock on Friday 9 October 2026.
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import DE from '../../src/lib/i18n/de/index.js';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
const P = 'test_data_wb_';

const ride = (id, day, km, movingS) => ({
  id: `${P}${id}`, day, time: '07:10', start: `${day}T05:10:00Z`, name: `${P}${id}`, type: 'Ride', kind: 'bike', km, hm: Math.round(km * 8), movingS, elapsedS: movingS + 300, gearId: null,
  hrAvg: 140, hrMax: 165, commute: false, trainer: false, wAvg: null, wMax: null, wDevice: false, spdAvg: null, spdMax: null, cad: 84, hist: { 120: movingS / 2, 150: movingS / 2 },
  tempAvg: 8, wNorm: null, kj: null, effort: 70, line: null, workout: null, prs: 0, achv: 0, elevHigh: null, elevLow: null, kcal: Math.round(movingS / 6),
});
/** `weeks` weeks of history: two rides a week (a Tuesday and a Saturday), a little different each week */
const history = (weeks) => Array.from({ length: weeks * 2 }, (_, i) => ride(`h${i}`, addDays(TODAY, -(7 * Math.floor(i / 2) + (i % 2 ? 6 : 3)) - 4), 30 + (i % 7) * 6, 3600 + (i % 5) * 900));

async function open(page, context, activities, shot = null) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.addInitScript(() => { globalThis.__pgCardsOpen = true; });
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/flow');
  await ready(page);
  await put(page, { healthDays: [], activities });
  await page.goto('./#/auswerten/woche');
  await page.reload();
  await ready(page);
  if (shot) {
    fs.mkdirSync('/tmp/shots/abc', { recursive: true });
    await page.screenshot({ path: `/tmp/shots/abc/${shot}-${page.viewportSize().width}.png`, fullPage: true });
  }
}

test('Wochenblick: sentence and bands under the numbers with enough history', async ({ page, context }) => {
  await open(page, context, [...history(14), ride('now', addDays(TODAY, -1), 55, 9000), ride('now2', addDays(TODAY, -3), 45, 6300)], process.env.WB_SHOT ? 'voll' : null);
  await expect(page.locator('[data-wr-satz]')).toBeVisible();
  await expect(page.locator('[data-wr-satz]')).toContainText(/Woche/);
  const bands = page.locator('[data-wr="five"] [data-normal-band]');
  await expect(bands).toHaveCount(4); // hours, km, Hm, sessions (no band for the goals)
  await expect(page.locator('[data-wr="five"] .cap').first()).toContainText(T('The band under a number is your usual range (middle half of {n} earlier weeks, the same days while the week runs); the dot is this week.').split('{n}')[0]);
  const w = page.viewportSize().width;
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
});

test('Wochenblick: under 8 weeks of history there is no band, only the plain sentence', async ({ page, context }) => {
  await open(page, context, [...history(3), ride('now', addDays(TODAY, -1), 40, 7200)]);
  await expect(page.locator('[data-wr="five"] [data-normal-band]')).toHaveCount(0);
  await expect(page.locator('[data-wr-satz]')).toBeVisible();
});

test('Wochenblick: nothing recorded shows ONE calm card instead of five hints', async ({ page, context }) => {
  await open(page, context, [], process.env.WB_SHOT ? 'leer' : null);
  await expect(page.locator('[data-woche-leer]')).toHaveCount(1);
  await expect(page.locator('[data-woche-leer-go]')).toBeVisible();
  await expect(page.locator('[data-wr-satz]')).toHaveCount(0);
  for (const sel of ['[data-tagestotal]', '[data-wochenpensum]', '[data-tagwoche]', '[data-haken-hinweise]', '[data-woche-report]']) await expect(page.locator(sel)).toHaveCount(0);
  const w = page.viewportSize().width;
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
});
