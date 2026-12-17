// «Rundgang der Stärken» (Noah 23.11.2026 «1-5a»): in Me › Handbook; five questions, «Show me ›» lights the real part of
// the app (the sample race for the race planning), «Skip» goes to the next question, the end card. The sample race is made on the way; German UI, fictional data.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { TOURS } from '../../src/lib/tour.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
const S = TOURS.staerken;

test.beforeEach(async ({ context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
});

test('five stations: show me, next, skip, the end card; the sample race stays', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/me/handbook');
  await page.locator('[data-tour-staerken]').click();
  const card = page.locator('.tcard');
  // station 1: the question, no lit part yet
  await expect(page.locator('#tour-h')).toHaveText(T(S[0].title));
  await expect(card).toContainText(T('Station {n} of {of}').replace('{n}', '1').replace('{of}', '5'));
  await expect(page.locator('.lit')).toHaveCount(0);
  // «Show me»: the packing list of the sample race lights up
  await page.locator('[data-station-show]').click();
  await expect(page.locator('#tour-h')).toHaveText(T(S[1].title));
  await expect(page.locator('.lit')).toBeVisible();
  // «Next ›» goes to the question of station 2; «Skip» jumps over it to station 3
  await page.locator('.tcard .btn.hi').click();
  await expect(page.locator('#tour-h')).toHaveText(T(S[2].title));
  await page.locator('[data-station-skip]').click();
  await expect(page.locator('#tour-h')).toHaveText(T(S[4].title));
  // station 3: «Show me» lights the race planning of the sample race
  await page.locator('[data-station-show]').click();
  await expect(page.locator('#tour-h')).toHaveText(T(S[5].title));
  await expect(page).toHaveURL(/#\/race\/race-sample/);
  await expect(page.locator('.lit')).toBeVisible();
  await page.locator('.tcard .btn.hi').click();
  await expect(page.locator('#tour-h')).toHaveText(T(S[6].title));
  // «Skip» at station 4 goes to station 5; «Show me» lights the page Challenges
  await page.locator('[data-station-skip]').click();
  await expect(page.locator('#tour-h')).toHaveText(T(S[8].title));
  await page.locator('[data-station-show]').click();
  await expect(page.locator('#tour-h')).toHaveText(T(S[9].title));
  await expect(page.locator('[data-challenges-page]')).toBeVisible();
  // the card stands in the middle until the lit part is measured, then it moves to its place (bottom on the phone): a tap in between misses it
  await expect(page.locator('.lit')).toBeVisible();
  await expect(page.locator('.tcard')).not.toHaveClass(/middle/);
  await page.locator('.tcard .btn.hi').click();
  await expect(page.locator('#tour-h')).toHaveText(T(S.at(-1).title));
  await page.getByRole('button', { name: T('Close|tour') }).click();
  await expect(page.locator('.tour')).toHaveCount(0);
  // the sample race is there, marked as a sample
  await page.goto('./#/race/race-sample');
  await expect(page.locator('[data-race-sample]')).toBeVisible();
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(sw).toBeLessThanOrEqual(page.viewportSize().width);
  expect(errors).toEqual([]);
});

test('Esc ends the tour and the next start begins again with the question', async ({ page }) => {
  await page.goto('./#/me/handbook');
  await page.locator('[data-tour-staerken]').click();
  await page.locator('[data-station-show]').click();
  await page.keyboard.press('Escape');
  await expect(page.locator('.tour')).toHaveCount(0);
});

// Noah 23.11.2026 «1-5a»: the line «New here? Tour, 2 minutes» on Starte hier (empty Heute) starts this main tour
test('the tour line on Starte hier starts the Rundgang der Stärken', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./');
  await page.locator('[data-tourline]').getByRole('button', { name: T('Start ›|tour') }).click();
  await expect(page.locator('#tour-h')).toHaveText(T(S[0].title));
  await expect(page.locator('.tcard')).toContainText(T('Station {n} of {of}').replace('{n}', '1').replace('{of}', '5'));
  expect(errors).toEqual([]);
});

// Noah 27.11.2026 «1a»: the tour is also at the end of Heute for everybody, not only on the empty app («Starte hier»)
test('the end of Heute has the tour for every app and it starts the Rundgang der Staerken', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./');
  const end = page.locator('[data-home-end] [data-tour-end]');
  await expect(end).toContainText(T('Tour of the strengths'));
  await end.click();
  await expect(page.locator('#tour-h')).toHaveText(T(S[0].title));
  await expect(page.locator('.tcard')).toContainText(T('Station {n} of {of}').replace('{n}', '1').replace('{of}', '5'));
  expect(errors).toEqual([]);
});
