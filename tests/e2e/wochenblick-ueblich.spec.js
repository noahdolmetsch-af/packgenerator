// Bereich: Auswerten und Analyse
// «Ein einheitliches Üblich» (Noah «3a» 13.12.2026): the hours that count as «usual» for the week are the SAME number in the sentence under the five numbers
// («more than your usual …») and in the table «Rhythm and comparison»; both are the middle of up to half a year, like the band under the five numbers.
// German, phone + desktop, fictional rides, the clock on Friday 9 October 2026.
import { test, expect } from '@playwright/test';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';

const P = 'test_data_wu_';
const ride = (id, day, km, movingS) => ({
  id: `${P}${id}`, day, time: '07:10', start: `${day}T05:10:00Z`, name: `${P}${id}`, type: 'Ride', kind: 'bike', km, hm: Math.round(km * 8), movingS, elapsedS: movingS + 300, gearId: null,
  hrAvg: 140, hrMax: 165, commute: false, trainer: false, wAvg: null, wMax: null, wDevice: false, spdAvg: null, spdMax: null, cad: 84, hist: { 120: movingS / 2, 150: movingS / 2 },
  tempAvg: 8, wNorm: null, kj: null, effort: 70, line: null, workout: null, prs: 0, achv: 0, elevHigh: null, elevLow: null, kcal: Math.round(movingS / 6),
});
/** 14 earlier weeks, one ride of 1 h on the Tuesday of each; one holiday week with 12 h pulls a MEAN up but not the middle */
const history = () => [
  ...Array.from({ length: 14 }, (_, i) => ride(`h${i}`, addDays(TODAY, -(7 * (i + 1)) - 2), 30, 3600)),
  ride('big', addDays(TODAY, -(7 * 3) - 4), 200, 43200),
];

async function open(page, context, activities) {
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
}

test('Wochenblick: the usual hours say the same in the sentence and in the rhythm table, and one long week does not pull them', async ({ page, context }) => {
  await open(page, context, [...history(), ride('now', addDays(TODAY, -1), 60, 14400)]); // 4 h this week so far
  const usual = (await page.locator('[data-rhythm-row="hours"] td').nth(1).innerText()).trim();
  expect(usual).toBe('1 h'); // the middle of 15 weeks with 1 h, one with 13 h; the mean would be near 1 h 48
  const note = page.locator('[data-note="hours-more"]');
  await expect(note).toBeVisible();
  await expect(note).toContainText(`deine üblichen ${usual}`);
  await expect(note).toContainText('Mitte der');
  await expect(page.locator('[data-rhythm-table]').locator('..')).toContainText('die Mitte der');
  const w = page.viewportSize().width;
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
});
