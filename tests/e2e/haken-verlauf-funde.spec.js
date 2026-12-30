// Bereich: Auswerten und Analyse
// «Alle Funde» des Impeccable-Tests Wochenblick › Haken-Verlauf (Noah 29.12.2026): the link lands on the card (F2), the 30 days name the month and the
// weeks say what the shade means (F4), a tap on a row shows the ticks of a day (F5). German, fictional ticks, the clock on Friday 9 October 2026.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');

function ticks() {
  const flowLog = [];
  const add = (actId, back) => flowLog.push({ id: `test_hvf_${actId}_${back}`, actId, day: addDays(TODAY, -back), at: `${addDays(TODAY, -back)}T08:00:00+02:00`, n: 1 });
  [0, 1, 2, 4, 5].forEach((b) => add('sauna', b));
  [1, 3].forEach((b) => add('yoga', b));
  return { flowLog };
}

async function open(page, context, hash = 'woche', cardsOpen = true) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  if (cardsOpen) await context.addInitScript(() => { globalThis.__pgCardsOpen = true; });
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow');
  await ready(page);
  await put(page, ticks());
  await page.goto(`./#/auswerten/${hash}`);
  await page.reload();
  await ready(page);
  return errors;
}

test('Haken-Verlauf Funde: the link «?teil=verlauf» lands on the card', async ({ page, context }) => {
  const errors = await open(page, context, 'woche?teil=verlauf', false);
  const card = page.locator('[data-haken-verlauf]');
  await expect(card).toBeVisible();
  await expect.poll(async () => (await card.boundingBox())?.y ?? 9999, { timeout: 15000 }).toBeLessThan(300);
  expect((await card.boundingBox()).y).toBeGreaterThan(-5);
  await expect(card.getByRole('heading', { name: T('Tick history') })).toBeFocused();
  expect(errors).toEqual([]);
});

test('Haken-Verlauf Funde: 30 days name the month, weeks say what the shade means', async ({ page, context }) => {
  const errors = await open(page, context);
  const card = page.locator('[data-haken-verlauf]');
  await page.locator('[data-haken-zeitraum]').getByRole('radio', { name: T('30 days|hv') }).click();
  // 9 Oct 2026 minus 29 days = 10 Sep: the Mondays are 14 Sep, 21, 28 Sep, 5 Oct; the first one and the one in a new month carry the month
  const months = card.locator('[data-hv-grid] .head .mk b');
  expect((await months.allTextContents()).filter(Boolean)).toHaveLength(2);
  await expect(card.locator('[data-hv-legend]')).toHaveCount(0);
  await page.locator('[data-haken-zeitraum]').getByRole('radio', { name: T('3 months|hv') }).click();
  await expect(card.locator('[data-hv-legend]')).toContainText(T('Darker means more days with a tick in that week. The number on the right counts days.'));
  expect(errors).toEqual([]);
});

test('Haken-Verlauf Funde: a tap on a row shows the ticks of the day under it', async ({ page, context }) => {
  const errors = await open(page, context);
  const card = page.locator('[data-haken-verlauf]');
  await page.locator('[data-haken-zeitraum]').getByRole('radio', { name: T('10 days|hv') }).click();
  const cells = card.locator('[data-hv-act="sauna"] [data-hv-cells]');
  const box = await cells.boundingBox();
  // the last column is today
  await cells.click({ position: { x: box.width * 0.95, y: box.height / 2 } });
  const pick = card.locator('[data-hv-pick]');
  await expect(pick).toBeVisible();
  await expect(pick).toHaveAttribute('data-hv-pick-from', TODAY);
  await expect(pick.locator('[data-hv-tick]')).toHaveCount(1);
  // under the row of the sauna, not somewhere else
  expect(await page.evaluate(() => document.querySelector('[data-hv-act="sauna"] [data-hv-pick]') !== null)).toBe(true);
  await pick.locator('[data-hv-pick-close]').click();
  await expect(pick).toHaveCount(0);
  // a column without a tick says so
  await cells.click({ position: { x: box.width * 0.05, y: box.height / 2 } });
  await expect(card.locator('[data-hv-pick-none]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Haken-Verlauf Funde: the keys walk through the days with a tick', async ({ page, context }) => {
  const errors = await open(page, context);
  const card = page.locator('[data-haken-verlauf]');
  await page.locator('[data-haken-zeitraum]').getByRole('radio', { name: T('10 days|hv') }).click();
  const cells = card.locator('[data-hv-act="sauna"] [data-hv-cells]');
  await cells.focus();
  await page.keyboard.press('Enter');
  await expect(card.locator('[data-hv-pick]')).toHaveAttribute('data-hv-pick-from', TODAY);
  await page.keyboard.press('ArrowLeft');
  await expect(card.locator('[data-hv-pick]')).toHaveAttribute('data-hv-pick-from', addDays(TODAY, -1));
  await page.keyboard.press('Escape');
  await expect(card.locator('[data-hv-pick]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
