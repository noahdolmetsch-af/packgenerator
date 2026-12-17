// Bereich: Auswerten und Analyse
// «Drei Ringe mit Serie» und «Die letzten 12 Wochen» (Noah «1a 2a 3a 4a 5a» 13.12.2026, Paket 2b): Auswerten › Wochenblick › «Die Woche in Spuren», German, phone + desktop,
// fictional data, the clock on Friday 9 October 2026 (the week of Monday 5 October).
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';

const P = 'test_data_rw_';
const MON = addDays(TODAY, -4);
const act = (id, name, count, days = 7, ring = 'move') => ({ id: `act-${P}${id}`, name, nameDe: name, icon: 'gym', ring, goals: [{ id: 'g', count, days }], order: 1, perTap: 1, minMin: 0, paused: false, season: null, counts: [] });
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
  flowActs: [act('gym', 'Gym', 2), act('sauna', 'Sauna', 1, 7, 'rest'), act('yoga', 'Yoga', 2, 7, 'mind')],
  flowLog: [tick('g1', `act-${P}gym`, MON), tick('g2', `act-${P}gym`, addDays(MON, 2)), tick('s1', `act-${P}sauna`, addDays(MON, 1))],
  activities: [ride('r1', MON, 5400), ...extra],
  healthDays: [0, 1, 2, 3, 4].map((i) => fit(addDays(MON, i), 440 + i * 5, 52 + (i % 3))),
});

test('Ringe: ein Ring pro Art, eine Zeile nennt jede Art mit ihrer Zahl, die Stuecke bleiben', async ({ page, context }) => {
  await open(page, context, data());
  const ring = page.locator('[data-wring]');
  await expect(ring).toBeVisible();
  for (const k of ['move', 'rest', 'mind']) await expect(ring.locator(`[data-ring-kind="${k}"]`)).toBeVisible();
  await expect(ring.locator('[data-ring-kind="move"]')).toContainText('Bewegen');
  await expect(ring.locator('[data-ring-kind="rest"]')).toContainText('Erholung');
  await expect(ring.locator('[data-ring-kind="mind"]')).toContainText('Achtsam');
  // each goal still has its own segment with its state
  await expect(ring.locator(`[data-ring-seg="act-${P}gym"]`)).toHaveAttribute('data-ring-state', 'met');
  await expect(ring.locator(`[data-ring-seg="act-${P}sauna"]`)).toHaveAttribute('data-ring-state', 'met');
  await expect(ring.locator(`[data-ring-seg="act-${P}yoga"]`)).toHaveAttribute('data-ring-state', 'open');
  // the segment of a kind sits in the ring of that kind
  await expect(ring.locator(`[data-ring-seg="act-${P}gym"]`)).toHaveClass(/k-move/);
  await expect(ring.locator(`[data-ring-seg="act-${P}yoga"]`)).toHaveClass(/k-mind/);
});

test('12 Wochen: zwoelf Balken, die gezeigte Woche ist die laufende und dunkel, ein Tipp wechselt die Woche', async ({ page, context }) => {
  await open(page, context, data(weeks(9)));
  const card = page.locator('[data-wr-trend]');
  await expect(card).toBeVisible();
  await expect(card.locator('[data-trend-week]')).toHaveCount(12);
  const pressed = card.locator('[data-trend-week][aria-pressed="true"]');
  await expect(pressed).toHaveCount(1);
  await expect(pressed).toHaveAttribute('data-trend-week', MON);
  const older = addDays(MON, -21);
  await card.locator(`[data-trend-week="${older}"]`).click();
  await expect(page.locator('[data-wochenrueckblick] [data-week]')).toHaveAttribute('data-week', older);
  await expect(page.locator('[data-wr-trend] [data-trend-week][aria-pressed="true"]')).toHaveAttribute('data-trend-week', older);
});

test('12 Wochen: ab neun Wochen Verlauf ein blasser Streifen hinter jedem Balken, vorher keiner', async ({ page, context }) => {
  await open(page, context, data(weeks(9)));
  await expect(page.locator('[data-wr-trend]')).toBeVisible();
  await expect(page.locator('[data-wr-trend] [data-trend-band]')).toHaveCount(12);
});

test('12 Wochen: ohne genug Wochen kein Streifen', async ({ page, context }) => {
  await open(page, context, data(weeks(3)));
  await expect(page.locator('[data-wr-trend]')).toBeVisible();
  await expect(page.locator('[data-wr-trend] [data-trend-band]')).toHaveCount(0);
});

test('Ruhig: keine Karte mit den letzten 12 Wochen', async ({ page, context }) => {
  await open(page, context, data(weeks(9)), 'ruhig');
  await expect(page.locator('[data-wochenrueckblick]')).toBeVisible();
  await expect(page.locator('[data-wr-trend]')).toHaveCount(0);
});

test('Ziele nach Art: jede Zeile steht unter der Überschrift ihrer Art', async ({ page, context }) => {
  await open(page, context, data());
  const ring = page.locator('[data-wring]');
  // Zugeklappt behaelt jede Art mindestens ihre erste Zeile, also auch ihre Ueberschrift.
  for (const k of ['move', 'rest', 'mind']) await expect(ring.locator(`section[data-ring-kind="${k}"]`)).toBeVisible();
  const all = ring.locator('[data-ring-all]');
  if (await all.count()) await all.click();
  await expect(ring.locator(`[data-ring-kind="move"] [data-ring-row="act-${P}gym"]`)).toBeVisible();
  await expect(ring.locator(`[data-ring-kind="rest"] [data-ring-row="act-${P}sauna"]`)).toBeVisible();
  await expect(ring.locator(`[data-ring-kind="mind"] [data-ring-row="act-${P}yoga"]`)).toBeVisible();
  await expect(ring.locator('[data-ring-kind="move"] h3')).toContainText('Bewegen');
});

test('12 Wochen: auf breiter Karte nennt jeder Balken seine Stunden, schmal nur die gezeigte Woche', async ({ page, context }) => {
  await open(page, context, data(weeks(9)));
  const vals = page.locator('[data-wr-trend] .val');
  await expect(vals).toHaveCount(12);
  const visible = await vals.evaluateAll((els) => els.filter((e) => getComputedStyle(e).visibility === 'visible' && e.textContent.trim()).length);
  const wide = (await page.locator('[data-wr-trend]').boundingBox()).width >= 520;
  if (wide) expect(visible).toBeGreaterThanOrEqual(9);
  else expect(visible).toBe(1);
});
