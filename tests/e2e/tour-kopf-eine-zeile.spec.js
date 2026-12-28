// Bereich: Touren
// Impeccable Touren 24.12.2026 (Noah «1-5a», Punkt 3): the head of the tour page. «Was noch fehlt» is the first chip of the one
// jump row (not a line of its own); the weather line follows the route; on a phone the chips break into rows (Noah «4a» 27.12.2026), the route still shows
// on the first screen. German UI, fictional data (sn2x-fixture.js), clock Friday 9 Oct 2026.
import { test, expect } from '@playwright/test';
import { writeFileSync, mkdirSync } from 'node:fs';
import { sn2xData, NEXT, D0 } from './sn2x-fixture.js';
import { openData, settle } from './settle.js';

const DATA = sn2xData();
const phone = (info) => info.project.name === 'phone';

async function start(page, context, info) {
  mkdirSync(info.project.outputDir, { recursive: true });
  const file = `${info.project.outputDir}/tour-kopf-${info.testId}.json`;
  writeFileSync(file, JSON.stringify(DATA));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.clock.setFixedTime(new Date(`${D0}T10:00:00+02:00`));
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto('./');
  const panel = await openData(page);
  await panel.getByLabel('Backup importieren').setInputFiles(file);
  await panel.getByRole('button', { name: 'Alle Daten ersetzen' }).press('Enter');
  await settle(page);
  return errors;
}

test('Tour-Kopf: missing and jump marks are one row; the route comes before the weather line', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  await page.evaluate((t) => localStorage.setItem('pack.currentTrip', t), NEXT);
  await page.goto('./#/pack');
  await settle(page);
  const main = page.locator('main');
  const nav = main.locator('[data-core-line]').getByRole('navigation', { name: 'Springen zu' });
  await expect(nav).toBeVisible();
  const chip = nav.locator('[data-plan-missing-chip]');
  const sentence = main.locator('[data-plan-missing]');
  // «Was noch fehlt» is a chip of the jump row; its sentence is closed until it is tapped
  if (await chip.count()) {
    await expect(chip).toContainText('Was noch fehlt');
    await expect(sentence).toBeHidden();
    await chip.click();
    await expect(sentence).toBeVisible();
    await chip.click();
    await expect(sentence).toBeHidden();
  }
  // one row on a computer; on a phone the chips break into a second row (Noah «4a» 27.12.2026), none is cut off at the edge
  const tops = await nav.locator('button').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
  expect(tops.length).toBeGreaterThan(2);
  if (!phone(info)) expect(new Set(tops).size, `chip tops ${tops}`).toBe(1);
  const rights = await nav.locator('button').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().right)));
  expect(Math.max(...rights), `chip rights ${rights}`).toBeLessThanOrEqual(page.viewportSize().width);
  // the page itself never scrolls sideways
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  // the weather line follows the route
  const route = await main.locator('section.rc').first().boundingBox();
  const wline = main.locator('[data-weather-line]');
  if (await wline.count()) expect((await wline.boundingBox()).y).toBeGreaterThan(route.y);
  // the route starts on the first screen
  expect(route.y).toBeLessThan(page.viewportSize().height - (phone(info) ? 60 : 120));
  expect(errors).toEqual([]);
});
