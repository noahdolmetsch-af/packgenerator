// Bereich: Auswerten und Analyse
// «Mehr Spuren» (Noah «2a» 13.12.2026, Paket 2a): Auswerten › Wochenblick › «Die Woche in Spuren», German, phone + desktop,
// fictional data, the clock on Friday 9 October 2026 (the week of Monday 5 October).
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';

const P = 'test_data_ms_';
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


async function open(page, context, rows, detail = null) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.addInitScript(() => { globalThis.__pgCardsOpen = true; });
  if (detail) await context.addInitScript((d) => localStorage.setItem('pg.weekDetail', d), detail);
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/flow');
  await ready(page);
  await put(page, rows);
  await page.goto('./#/auswerten/woche');
  await page.reload();
  await ready(page);
}

const weeks = (n) => Array.from({ length: n }, (_, k) => ride(`w${k + 1}`, addDays(MON, -7 * (k + 1)), 3000 + k * 300));
const data = (extra = []) => ({
  flowActs: [act('gym', 'Gym', 2)],
  flowLog: [tick('g1', `act-${P}gym`, MON), tick('g2', `act-${P}gym`, addDays(MON, 2))],
  activities: [ride('r1', MON, 5400), ...extra],
  healthDays: [-7, -6, -5, 0, 1, 2, 3, 4].map((i) => fit(addDays(MON, i), i === 1 ? 330 : 440 + (i + 7) * 5, 52 + (i + 7) % 3)),
  abAnswers: [mood(MON, 6), mood(addDays(MON, 1), 4), mood(addDays(MON, 3), 8)],
});

test('Mehr: Knöpfe wählen weitere Spuren, die Wahl bleibt nach dem Neuladen', async ({ page, context }) => {
  await open(page, context, data());
  const card = page.locator('[data-wr-spuren]');
  await expect(card).toBeVisible();
  await expect(card.locator('[data-spur="steps"]')).toHaveCount(0); // not chosen yet
  const chip = card.locator('[data-spur-chip="steps"]');
  await expect(chip).toHaveAttribute('aria-pressed', 'false');
  await chip.click();
  await expect(chip).toHaveAttribute('aria-pressed', 'true');
  await expect(card.locator('[data-spur="steps"]')).toBeVisible();
  await expect(card.locator('[data-spur="steps"] .val').first()).toContainText('8');
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-wr-spuren] [data-spur="steps"]')).toBeVisible();
  // switch it off again
  await page.locator('[data-wr-spuren] [data-spur-chip="steps"]').click();
  await expect(page.locator('[data-wr-spuren] [data-spur="steps"]')).toHaveCount(0);
});

test('Ruhig: die vier Spuren wie bisher, ohne Knöpfe und ohne Band', async ({ page, context }) => {
  await open(page, context, data(weeks(9)), 'ruhig');
  const card = page.locator('[data-wr-spuren]');
  await expect(card).toBeVisible();
  await expect(card.locator('[data-spur-chip]')).toHaveCount(0);
  await expect(card.locator('[data-spur-band]')).toHaveCount(0);
  await expect(card.locator('[data-spur="move"]')).toBeVisible();
  await expect(card.locator('[data-spur="hrv"]')).toHaveCount(0);
});

test('Vorwoche: eine gestrichelte Linie je Tag mit Wert und eine Zeile, die sie erklärt', async ({ page, context }) => {
  await open(page, context, data());
  const card = page.locator('[data-wr-spuren]');
  await expect(card.locator('[data-spur-prev-mark]')).toHaveCount(0);
  await card.locator('[data-spur-prev]').click();
  await expect(card.locator('[data-spur-prev]')).toHaveAttribute('aria-pressed', 'true');
  expect(await card.locator('[data-spur-prev-mark]').count()).toBeGreaterThan(0);
  await expect(card.locator('[data-spur-cap2]')).toContainText('Vorwoche');
});

test('Üblich: ab acht Wochen ein helles Band hinter Bewegen, davor keins', async ({ page, context }) => {
  await open(page, context, data(weeks(4)));
  await expect(page.locator('[data-wr-spuren]')).toBeVisible();
  await expect(page.locator('[data-wr-spuren] [data-spur-band]')).toHaveCount(0);
});

test('Üblich: mit neun Wochen steht das Band da und die Zeile erklärt es', async ({ page, context }) => {
  await open(page, context, data(weeks(9)));
  const card = page.locator('[data-wr-spuren]');
  await expect(card).toBeVisible();
  expect(await card.locator('[data-spur="move"] [data-spur-band]').count()).toBeGreaterThan(0);
  await expect(card.locator('[data-spur-cap2]')).toContainText('Üblich');
});

test('Farben: Bewegen ist je Sportart gefärbt, mit Legende ab zwei Sportarten', async ({ page, context }) => {
  await open(page, context, data());
  const move = page.locator('[data-wr-spuren] [data-spur="move"]');
  await expect(move).toBeVisible();
  expect(await move.locator('[data-spur-seg]').count()).toBeGreaterThanOrEqual(2); // Monday: a tick of Gym and a ride
  await expect(move.locator('[data-spur-legend] [role=listitem]')).not.toHaveCount(0);
  // two sports of the same day never share a colour, whatever the colours of their pages are
  const monday = await move.locator('li').first().locator('[data-spur-seg]').evaluateAll((els) => els.map((e) => getComputedStyle(e).backgroundColor));
  expect(monday.length).toBeGreaterThanOrEqual(2);
  expect(new Set(monday).size).toBe(monday.length);
});

test('Sanfte Bewegung: die Balken wachsen ein, mit «Bewegung reduzieren» stehen sie still', async ({ page, context }) => {
  await open(page, context, data());
  const bar = page.locator('[data-wr-spuren] [data-spur="sleep"] .bar').first();
  await expect(bar).toBeVisible();
  expect(await bar.evaluate((e) => getComputedStyle(e).animationName)).not.toBe('none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await bar.evaluate((e) => getComputedStyle(e).animationName)).toBe('none');
});

