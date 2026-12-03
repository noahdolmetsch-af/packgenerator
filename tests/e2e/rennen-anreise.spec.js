// Bereich: Rennen
// «Anreise-Check» (Noah 02.12.2026 «1b dann c und a»): the box «Anreise» under Vorbereiten and the tick in «Kommende» say what the
// journey to the start and home still misses. The sample race (made up) carries it; the test clock stands on 9 October 2026.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';

const noSideways = async (page) => {
  const d = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(d).toBeLessThanOrEqual(1);
};

test('Journey check: plan both ways in the box, the tick of the next race follows', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').first().click();
  await expect(page).toHaveURL(/#\/race\/.+/);
  await page.goto('./#/race/race-sample/prepare?box=prep-travel');
  const box = page.locator('[data-race-box="prep-travel"]');
  await expect(box).toBeVisible();
  await expect(box.locator('[data-race-travel-check]')).toHaveAttribute('data-race-travel-check', 'none');

  // the way there by train: the way home and the place for the bike are missing
  await box.locator('[data-race-travel-how="out"]').selectOption('train');
  await box.locator('[data-race-travel-day="out"]').fill('2020-01-01');
  await expect(box.locator('[data-race-travel-check]')).toHaveAttribute('data-race-travel-check', 'open');
  await expect(box.locator('[data-race-travel-issue="back"]')).toBeVisible();
  await expect(box.locator('[data-race-travel-issue="bike-out"]')).toBeVisible();
  await noSideways(page);

  // the place for the bike, the way home by car: nothing is missing
  await box.locator('[data-race-travel-bike="out"]').check();
  await box.locator('[data-race-travel-how="back"]').selectOption('car');
  await box.locator('[data-race-travel-day="back"]').fill('2099-01-01');
  await expect(box.locator('[data-race-travel-check]')).toHaveAttribute('data-race-travel-check', 'ok');

  // the tick of the next race says the same
  await page.goto('./#/race');
  await page.getByRole('button', { name: new RegExp(`^${T('Coming|races')}`) }).first().click();
  const tick = page.locator('[data-coming-tick="travel"]');
  await expect(tick).toBeVisible();
  await expect(tick).toContainText(T('there and back planned'));
  await noSideways(page);
});

test('Journey check: the tick of the next race names the first thing that is missing and leads to the box', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').first().click();
  await expect(page).toHaveURL(/#\/race\/.+/);
  await page.goto('./#/race');
  await page.getByRole('button', { name: new RegExp(`^${T('Coming|races')}`) }).first().click();
  const tick = page.locator('[data-coming-tick="travel"]');
  await expect(tick).toContainText(T('not planned yet'));
  await tick.locator('[data-coming-travel-link]').click();
  await expect(page).toHaveURL(/#\/race\/.+\/prepare/);
  await expect(page.locator('[data-race-box="prep-travel"]')).toBeVisible();
});
