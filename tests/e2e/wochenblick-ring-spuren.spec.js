// Bereich: Auswerten und Analyse
// «Wochenring» und «Spuren-Karte» (Noah «jetzt D und E» 13.12.2026, Skizzen D und E): Auswerten › Wochenblick, German, phone + desktop,
// fictional data, the clock on Friday 9 October 2026 (the week of Monday 5 October).
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';

const P = 'test_data_rs_';
const MON = addDays(TODAY, -4);
const act = (id, name, count, days = 7) => ({ id: `act-${P}${id}`, name, nameDe: name, icon: 'gym', ring: 'move', goals: [{ id: 'g', count, days }], order: 1, perTap: 1, minMin: 0, paused: false, season: null, counts: [] });
const tick = (id, actId, day) => ({ id: `${P}${id}`, actId, day, at: `${day}T08:30:00+02:00`, n: 1, min: 40 });
const ride = (id, day, movingS) => ({
  id: `${P}${id}`, day, time: '07:10', start: `${day}T05:10:00Z`, name: `${P}${id}`, type: 'Ride', kind: 'bike', km: 40, hm: 300, movingS, elapsedS: movingS + 300, gearId: null,
  hrAvg: 140, hrMax: 165, commute: false, trainer: false, wAvg: null, wMax: null, wDevice: false, spdAvg: null, spdMax: null, cad: 84, hist: { 120: movingS / 2, 150: movingS / 2 },
  tempAvg: 8, wNorm: null, kj: null, effort: 70, line: null, workout: null, prs: 0, achv: 0, elevHigh: null, elevLow: null, kcal: Math.round(movingS / 6),
});
const fit = (day, asleepMin, restingHr) => ({ date: day, restingHr, hrvMs: 40, steps: 8000, azm: 20, sleep: { asleepMin }, src: 'google', at: `${day}T08:00:00Z` });
const mood = (day, value) => ({ id: `${P}m${day}`, qid: 'spass.stimmung', area: 'spass', day, at: `${day}T20:00`, slot: null, kind: 'scale', value, note: null, unit: null, src: 'hand' });

async function open(page, context, rows, shot = null) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.addInitScript(() => { globalThis.__pgCardsOpen = true; });
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/flow');
  await ready(page);
  await put(page, rows);
  await page.goto('./#/auswerten/woche');
  await page.reload();
  await ready(page);
  if (shot) {
    fs.mkdirSync('/tmp/shots/de', { recursive: true });
    await page.screenshot({ path: `/tmp/shots/de/${shot}-${page.viewportSize().width}.png`, fullPage: true });
  }
}

const full = () => ({
  flowActs: [act('gym', 'Gym', 2), act('yoga', 'Yoga', 3), act('lauf', 'Lauftreff', 1)],
  flowLog: [tick('g1', `act-${P}gym`, MON), tick('g2', `act-${P}gym`, addDays(MON, 2)), tick('y1', `act-${P}yoga`, addDays(MON, 1))],
  activities: [ride('r1', MON, 5400), ride('r2', addDays(MON, 2), 2700)],
  healthDays: [0, 1, 2, 3, 4].map((i) => fit(addDays(MON, i), i === 1 ? 330 : 440 + i * 5, 52 + (i % 3))),
  abAnswers: [mood(MON, 6), mood(addDays(MON, 1), 4), mood(addDays(MON, 3), 8)],
});

test('Wochenring: one segment per goal, the middle counts them and a row lights its segment', async ({ page, context }) => {
  await open(page, context, full(), process.env.WB_SHOT ? 'voll' : null);
  const ring = page.locator('[data-wring]');
  await expect(ring).toBeVisible();
  // the app's own goals stand in the ring too: the three of this test are among its segments
  expect(await ring.locator('[data-ring-seg]').count()).toBeGreaterThanOrEqual(3);
  if (await ring.locator('[data-ring-all]').count()) await ring.locator('[data-ring-all]').click(); // a long list folds its end
  await expect(ring.locator(`[data-ring-seg="act-${P}gym"]`)).toHaveAttribute('data-ring-state', 'met');
  await expect(ring.locator(`[data-ring-seg="act-${P}yoga"]`)).toHaveAttribute('data-ring-state', 'part');
  await expect(ring.locator(`[data-ring-seg="act-${P}lauf"]`)).toHaveAttribute('data-ring-state', 'open');
  await expect(ring.locator('.mid')).toContainText('Ziele erreicht');
  const row = ring.locator(`[data-ring-row="act-${P}yoga"]`);
  await row.click();
  await expect(row).toHaveAttribute('aria-pressed', 'true');
  await expect(ring.locator('.mid')).toContainText('1 von 3'); // yoga: one tick of three
  await expect(ring.locator('.mid')).toContainText('Yoga');
  await expect(ring.locator(`[data-ring-seg="act-${P}yoga"]`)).toHaveClass(/on/);
  await row.click();
  await expect(ring.locator('.mid')).toContainText('Ziele erreicht');
  const w = page.viewportSize().width;
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
});

test('Spuren-Karte: one column per day, four tracks and a calm sentence about the night after the longest day', async ({ page, context }) => {
  await open(page, context, full(), process.env.WB_SHOT ? 'spuren' : null);
  const card = page.locator('[data-wr-spuren]');
  await expect(card).toBeVisible();
  for (const k of ['move', 'sleep', 'rhr', 'mood']) await expect(card.locator(`[data-spur="${k}"]`)).toHaveCount(1);
  await expect(card.locator('[data-spur="move"] li')).toHaveCount(7);
  await expect(card.locator('[data-spur="move"] li').first()).toHaveAttribute('aria-label', /Montag: 2 h 10/);
  await expect(card.locator('[data-spur-note]')).toContainText('Nacht nach dem Montag');
  const w = page.viewportSize().width;
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
});

test('Spuren-Karte: without Fitbit or mood days the card is not drawn and the week strip stays', async ({ page, context }) => {
  await open(page, context, { flowActs: [act('gym', 'Gym', 2)], flowLog: [tick('g1', `act-${P}gym`, MON)], activities: [ride('r1', MON, 5400)], healthDays: [] });
  await expect(page.locator('[data-wr="strip"]')).toBeVisible();
  await expect(page.locator('[data-wr-spuren]')).toHaveCount(0);
});

// «Detailgrad» und «Tagesblatt» (Noah «1a 2a» 13.12.2026, Paket 1)
const level = (page, name) => page.locator('[data-wr-detail]').getByRole('button', { name, exact: true });
// the other specs open every card and look at the whole page (they start at «Alles»); here the page starts calm like on a first visit, and a choice made later stays across a reload
const calm = (context) => context.addInitScript(() => { if (!localStorage.getItem('pg.weekDetail')) localStorage.setItem('pg.weekDetail', 'ruhig'); });

test('Detailgrad: calm at first, «Mehr» adds the days and the week before, the choice stays', async ({ page, context }) => {
  await calm(context);
  await open(page, context, full());
  await expect(level(page, 'Ruhig')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-five-days]')).toHaveCount(0);
  await expect(page.locator('[data-five-before]')).toHaveCount(0);
  await level(page, 'Mehr').click();
  await expect(level(page, 'Mehr')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-five-days]')).toHaveCount(4); // hours, km, Hm, sessions (no per-day bars for the goals)
  await expect(page.locator('[data-five-before]')).toHaveCount(5);
  await expect(page.locator('[data-five-before]').first()).toContainText('Vorwoche, gleiche Tage');
  await expect(page.locator('[data-wr-tage]')).toHaveCount(0);
  await page.reload();
  await ready(page);
  await expect(level(page, 'Mehr')).toHaveAttribute('aria-pressed', 'true');
  const w = page.viewportSize().width;
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
});

test('Detailgrad «Alles»: a row per day with the numbers, a tap opens the Tagesblatt of that day', async ({ page, context }) => {
  await calm(context);
  await open(page, context, full(), process.env.WB_SHOT ? 'alles' : null);
  await level(page, 'Alles').click();
  const tage = page.locator('[data-wr-tage]');
  await expect(tage).toBeVisible();
  await expect(tage.locator('tbody tr')).toHaveCount(7);
  await expect(tage.locator(`[data-tag="${MON}"]`)).toContainText('2 h 10');
  await tage.locator(`[data-tag-open="${MON}"]`).click();
  const sheet = page.locator(`[data-tagesblatt="${MON}"]`);
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('[data-tb="move"]')).toContainText('2 h 10');
  await expect(sheet.locator('[data-tb="after"]')).toContainText('5 h 30');
  await expect(sheet.locator('[data-tb="mood"]')).toContainText('6');
  await expect(sheet.locator('[data-tb="ticked"]')).toContainText('Gym');
  // the arrows go to the next day; the first day has no day before inside the week
  await expect(sheet.locator('[data-tb-prev]')).toBeDisabled();
  await sheet.locator('[data-tb-next]').click();
  await expect(page.locator(`[data-tagesblatt="${addDays(MON, 1)}"]`)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-tagesblatt]')).toHaveCount(0);
});

test('Tagesblatt: a tap on a day of the tracks opens it, also on a day without anything and on a day to come', async ({ page, context }) => {
  await open(page, context, full(), process.env.WB_SHOT ? 'blatt' : null);
  const card = page.locator('[data-wr-spuren]');
  await card.locator(`[data-spur-day="${addDays(MON, 1)}"]`).click();
  await expect(page.locator(`[data-tagesblatt="${addDays(MON, 1)}"]`)).toBeVisible();
  if (process.env.WB_SHOT) await page.screenshot({ path: `/tmp/shots/de/blatt-open-${page.viewportSize().width}.png` });
  await page.keyboard.press('Escape');
  await card.locator(`[data-spur-day="${addDays(MON, 6)}"]`).click();
  await expect(page.locator('[data-tb-empty]')).toContainText('noch nicht gewesen');
  const w = page.viewportSize().width;
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
});

test('Detailgrad «Ruhig»: only the essentials of the week; «Mehr» and «Alles» bring the rest back (nothing falls away)', async ({ page, context }) => {
  await calm(context);
  await open(page, context, full());
  const has = (sel) => page.locator(sel);
  // the essentials: five numbers, goals in the ring, the week in tracks, highlights and the look ahead
  await expect(has('[data-wr="five"]')).toBeVisible();
  await expect(has('[data-wring]')).toBeVisible();
  await expect(has('[data-wr-spuren]')).toBeVisible();
  for (const sel of ['[data-wr="strip"]', '[data-tagwoche]', '[data-wochenpensum]', '[data-tagestotal]', '[data-woche-report]', '[data-wr-tage]']) await expect(has(sel)).toHaveCount(0);
  await level(page, 'Mehr').click();
  await expect(has('[data-wr="strip"]')).toBeVisible();
  await expect(has('[data-tagwoche]')).toBeVisible();
  for (const sel of ['[data-wochenpensum]', '[data-woche-report]', '[data-wr-tage]']) await expect(has(sel)).toHaveCount(0);
  await level(page, 'Alles').click();
  for (const sel of ['[data-wochenpensum]', '[data-tagestotal]', '[data-woche-report]', '[data-wr-tage]', '[data-wr="strip"]']) await expect(has(sel)).toBeVisible();
});
