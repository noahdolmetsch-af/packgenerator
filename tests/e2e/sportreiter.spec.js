// Bereich: Training, Woche und Challenge
// «Eine Seite pro Sportart» (Noah «2b» 13.12.2026, Navigationstest Vorschlag 2): the four pages of one activity carry the same row of tabs
// Erfassen · Verlauf · Jahr · Rückblick, the open one filled; and K-1: a step from one sport straight to the next (back, forward, search)
// shows the new sport on Auswerten › Sportjahr › <Sportart>, not the old one. Fictional data only.
import { test, expect } from '@playwright/test';
import { D0, addDays, put } from './aktiv-fixture.js';
import { flowSeeded } from './wall-fixture.js';
import { ready } from './settle.js';

/** A few fictional runs and tennis evenings, so the year page of both has something to show. */
function rows() {
  const flowLog = [];
  for (let i = 1; i <= 30; i++) {
    const day = addDays(D0.slice(0, 10), -i * 3);
    flowLog.push({ id: `fx-r${i}`, actId: 'run', day, at: `${day}T05:00:00.000Z`, n: 1, min: 40 });
    if (i % 2) flowLog.push({ id: `fx-t${i}`, actId: 'tennis', day, at: `${day}T18:00:00.000Z`, n: 1, min: 60 });
  }
  return { flowLog };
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

test('the four pages of an activity carry one row of tabs, the open one is marked', async ({ page, context }) => {
  const errors = await open(page, context, './#/flow/sport/act%3Arun');
  const row = page.locator('main [data-sport-reiter]');
  for (const [key, hash] of [['verlauf', '#/flow/sport/act%3Arun'], ['erfassen', '#/flow/act/run'], ['jahr', '#/auswerten/sportjahr/run'], ['rueckblick', '#/flow/act/run/rueckblick']]) {
    if (key !== 'verlauf') {
      await row.locator(`[data-sport-tab="${key}"]`).click();
      await expect(page).toHaveURL(new RegExp(`${hash.replace(/[?%]/g, '\\$&')}$`));
    }
    await expect(row).toHaveAttribute('data-sport-reiter', key);
    await expect(row.locator('a')).toHaveText(['Erfassen', 'Verlauf', 'Jahr', 'Rückblick']);
    await expect(row.locator('a[aria-current="page"]')).toHaveAttribute('data-sport-tab', key);
  }
  expect(errors).toEqual([]);
});

test('K-1: a step from one sport straight to the next shows the new sport on its year page', async ({ page, context }) => {
  const errors = await open(page, context, './#/auswerten/sportjahr/run');
  const title = page.locator('main h1').first();
  await expect(title).toHaveText('Laufen');
  await page.evaluate(() => { location.hash = '#/auswerten/sportjahr/tennis'; });
  await expect(title).toHaveText(/^Tennis/);
  await page.goBack();
  await expect(title).toHaveText('Laufen');
  await page.goForward();
  await expect(title).toHaveText(/^Tennis/);
  expect(errors).toEqual([]);
});
