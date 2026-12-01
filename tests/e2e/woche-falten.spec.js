// Bereich: Auswerten und Analyse
// «Auswerten › Woche kürzer» (Fund F-14 des täglichen Laufs, 01.12.2026; Noah «links besser als rechts»: only on the phone): after the card «Your day and your week» every card is one line
// (Haken-Verlauf, Was auffällt, Zeitraum und Bericht, Wochenrückblick); a line opens its card, the jump bar opens and jumps, the choice stays,
// an address with a week opens the Wochenrückblick. Fictional data only; the clock stands on Friday 9 October 2026; German UI.
// SHOTS=<folder> saves pictures.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { D0, aktivRows, put } from './aktiv-fixture.js';
import { flowSeeded } from './wall-fixture.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en;
const press = (loc, info) => (info.project.name === 'phone' ? loc.tap() : loc.click());
const SHOTS = process.env.SHOTS || '';
const LINES = ['wo:verlauf', 'wo:hinweise', 'wo:zeitraum', 'wo:rueckblick'];

async function open(page, context, hash = './#/auswerten/woche') {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/flow');
  await ready(page);
  await flowSeeded(page);
  await put(page, aktivRows());
  await page.goto(hash);
  await page.reload();
  await ready(page);
  return errors;
}

test('Woche: on the phone after the first card every card is one line and the page is short; the computer keeps the open cards', async ({ page, context }, info) => {
  const errors = await open(page, context);
  await expect(page.locator('[data-tagwoche]')).toBeVisible();
  if (info.project.name !== 'phone') {
    for (const id of LINES) await expect(page.locator(`[data-card-line="${id}"]`)).toHaveCount(0);
    await expect(page.locator('[data-haken-verlauf]')).toBeVisible();
    await expect(page.locator('[data-wochenrueckblick]')).toBeVisible();
    expect(errors).toEqual([]);
    return;
  }
  for (const id of LINES) await expect(page.locator(`[data-card-line="${id}"]`)).toBeVisible();
  for (const sel of ['[data-haken-verlauf]', '[data-haken-hinweise]', '[data-tagestotal]', '[data-wochenpensum]', '[data-woche-report]', '[data-wochenrueckblick]']) {
    await expect(page.locator(sel)).toHaveCount(0);
  }
  await expect(page.locator('[data-card-line="wo:verlauf"]')).toContainText(T('Tick history'));
  await expect(page.locator('[data-card-line="wo:verlauf"]')).toContainText(T('When you ticked what'));
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  expect(h).toBeLessThan(3200);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/woche-falten-start-${info.project.name === 'phone' ? 390 : 1440}.png` });
  expect(errors).toEqual([]);
});

test('Woche: a line opens its card, a quiet button folds it, the choice stays after a reload', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'phone', 'the lines are only on the phone');
  const errors = await open(page, context);
  await press(page.locator('[data-card-line="wo:verlauf"]'), info);
  await expect(page.locator('[data-haken-verlauf]')).toBeVisible();
  await expect(page.locator('[data-card-line="wo:verlauf"]')).toHaveCount(0);
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-haken-verlauf]')).toBeVisible(); // stays open
  await press(page.locator('[data-card-fold="wo:verlauf"]'), info);
  await expect(page.locator('[data-card-line="wo:verlauf"]')).toBeVisible();
  await expect(page.locator('[data-haken-verlauf]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Woche: the jump bar opens a folded card and jumps to it', async ({ page, context }, info) => {
  const errors = await open(page, context);
  const bar = page.locator('[data-quick-links]');
  await expect(bar.locator('[data-quick="weekvolume"]')).toBeVisible(); // the chip is there although its card is a line
  await press(bar.locator('[data-quick="weekvolume"]'), info);
  await expect(page.locator('[data-wochenpensum]')).toBeInViewport();
  await expect(page.locator('[data-tagestotal]')).toBeVisible(); // the card around it holds Tagestotal and Bericht too
  await press(bar.locator('[data-quick="stands"]'), info);
  await expect(page.locator('[data-haken-hinweise]')).toBeInViewport();
  expect(errors).toEqual([]);
});

test('Woche: an address with a week opens the Wochenrueckblick', async ({ page, context }) => {
  const errors = await open(page, context, './#/auswerten/woche?w=2026-10-05');
  await expect(page.locator('[data-wochenrueckblick]')).toBeVisible();
  await expect(page.locator('[data-card-line="wo:rueckblick"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
