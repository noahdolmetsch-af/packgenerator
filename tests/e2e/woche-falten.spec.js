// Bereich: Auswerten und Analyse
// «Auswerten › Woche kürzer» (Fund F-14 des täglichen Laufs, 01.12.2026; Noah «links besser als rechts»: only on the phone) and «Aufbau» (Noah 05.12.2026 «3a»):
// «This week» with the five numbers stands first, everything else is ONE line «More on it» (and inside it one line per card: Haken-Verlauf, Was auffällt,
// Zeitraum und Bericht); a line opens its card, the jump bar opens and jumps, the choice stays, an address with a week sets the one period switch to that week. Fictional data only; the clock stands on Friday 9 October 2026; German UI.
// SHOTS=<folder> saves pictures.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { D0, aktivRows, put } from './aktiv-fixture.js';
import { flowSeeded } from './wall-fixture.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en;
const press = (loc, info) => (info.project.name === 'phone' ? loc.tap() : loc.click());
const SHOTS = process.env.SHOTS || '';
const LINES = ['wo:mehr', 'wo:verlauf', 'wo:hinweise', 'wo:gefuehl', 'wo:zeitraum'];
// jump chips, period and level of detail sit behind one line «Diese Woche · Ruhig» (Noah «steuerteilen einklappen» 14.12.2026); a person taps it first
async function openSteuer(page, info) {
  const line = page.locator('[data-card-line="wo:steuer"]');
  await expect(line).toBeVisible();
  await press(line, info);
}

async function open(page, context, hash = './#/auswerten/woche', level = 'alles') {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.addInitScript((l) => { if (!localStorage.getItem('pg.weekDetail')) localStorage.setItem('pg.weekDetail', l); }, level); // the page starts calm now (Detailgrad, 13.12.2026); most of this spec looks at the whole page («Everything»)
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

test('Woche: on the phone «This week» stands first and the rest is one line, the page is short; the computer keeps the open cards', async ({ page, context }, info) => {
  const phone = info.project.name === 'phone';
  // the phone starts as a first visit does (calm): short page; the computer looks at the whole page
  const errors = await open(page, context, './#/auswerten/woche', phone ? 'ruhig' : 'alles');
  await expect(page.locator('[data-wochenrueckblick]')).toBeVisible();
  if (!phone) {
    await expect(page.locator('[data-tagwoche]')).toBeVisible();
    // the tick history of the week starts as one line here too (Noah «4a» 13.12.2026); every other card stays open
    for (const id of LINES.filter((l) => l !== 'wo:verlauf')) await expect(page.locator(`[data-card-line="${id}"]`)).toHaveCount(0);
    await expect(page.locator('[data-card-line="wo:verlauf"]')).toHaveCount(1);
    await expect(page.locator('[data-haken-verlauf]')).toHaveCount(0);
    await press(page.locator('[data-card-line="wo:verlauf"]'), info);
    await expect(page.locator('[data-haken-verlauf]')).toBeVisible();
    await expect(page.locator('[data-wochenrueckblick]')).toBeVisible();
    expect(errors).toEqual([]);
    return;
  }
  await expect(page.locator('[data-card-line="wo:mehr"]')).toBeVisible();
  for (const sel of ['[data-tagwoche]', '[data-haken-verlauf]', '[data-haken-hinweise]', '[data-tagestotal]', '[data-wochenpensum]', '[data-woche-report]']) {
    await expect(page.locator(sel)).toHaveCount(0);
  }
  await expect(page.locator('[data-card-line="wo:mehr"]')).toContainText(T('More on it'));
  await expect(page.locator('[data-wr="five"]')).toBeVisible(); // the five numbers need no tap
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  expect(h).toBeLessThan(3200);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/woche-falten-start-${info.project.name === 'phone' ? 390 : 1440}.png` });
  // «Everything» brings every card back; each is one line until it is opened
  await openSteuer(page, info);
  await page.locator('[data-wr-detail]').getByRole('button', { name: 'Alles', exact: true }).tap();
  await press(page.locator('[data-card-line="wo:mehr"]'), info);
  await expect(page.locator('[data-tagwoche]')).toBeVisible();
  for (const id of LINES.slice(1)) await expect(page.locator(`[data-card-line="${id}"]`)).toBeVisible();
  await expect(page.locator('[data-card-line="wo:verlauf"]')).toContainText(T('Tick history'));
  await expect(page.locator('[data-card-line="wo:verlauf"]')).toContainText(T('When you ticked what'));
  expect(errors).toEqual([]);
});

test('Woche: a line opens its card, a quiet button folds it, the choice stays after a reload', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'phone', 'the lines are only on the phone');
  const errors = await open(page, context);
  await press(page.locator('[data-card-line="wo:mehr"]'), info);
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
  await openSteuer(page, info);
  const bar = page.locator('[data-quick-links]');
  await expect(bar.locator('[data-quick="weekvolume"]')).toBeVisible(); // the chip is there although its card is a line
  await press(bar.locator('[data-quick="weekvolume"]'), info);
  await expect(page.locator('[data-wochenpensum]')).toBeInViewport();
  await expect(page.locator('[data-tagestotal]')).toBeVisible(); // the card around it holds Tagestotal and Bericht too
  await press(bar.locator('[data-quick="stands"]'), info);
  await expect(page.locator('[data-haken-hinweise]')).toBeInViewport();
  expect(errors).toEqual([]);
});

test('Woche: an address with a week sets the one period switch to that week', async ({ page, context }) => {
  const errors = await open(page, context, './#/auswerten/woche?w=2026-10-05');
  await expect(page.locator('[data-wochenrueckblick]')).toBeVisible();
  await expect(page.locator('[data-week]')).toHaveAttribute('data-week', '2026-10-05');
  expect(errors).toEqual([]);
});
