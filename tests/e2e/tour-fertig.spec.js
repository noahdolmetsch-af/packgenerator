// Impeccable Touren, Punkt 3 (Noah 24.11.2026 «1-5a»): the page of a finished trip, main thing first. The green card is
// one line «Rückblick gespeichert am … · Rückblick ändern ›», no drawn hills without a photo, the numbers and the map right
// after the step bar, the question cards and the recipe further down («Daraus machen» starts with the recipe), four empty
// value cards are one line, «Alles auf einer Seite | Einzeln» is in the «…» menu, on a phone «Nochmal fahren» stays at the bottom.
// Fictional data only (sn4plus-fixture.js, clock Friday 9 October 2026).
import { test, expect } from '@playwright/test';
import { writeFileSync, mkdirSync } from 'node:fs';
import DE from '../../src/lib/i18n/de/index.js';
import { sn4plusData, P, D0 } from './sn4plus-fixture.js';
import { importAndSettle } from './settle.js';

const T = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const phone = (info) => info.project.name === 'phone';
const tour = (page) => page.locator('[data-tour-page]');
const topOf = (loc) => loc.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);

async function open(page, context, info) {
  mkdirSync(info.project.outputDir, { recursive: true });
  const file = `${info.project.outputDir}/tour-fertig-${info.testId}.json`;
  const d = sn4plusData();
  d.tables.activities = [];
  d.tables.healthDays = [];
  writeFileSync(file, JSON.stringify(d));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    localStorage.setItem('lang', 'de');
    localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.clock.setFixedTime(new Date(`${D0}T10:00:00+02:00`));
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./');
  await importAndSettle(page, file);
  await page.goto(`./#/tour/${encodeURIComponent(`t:${P}herbst`)}`);
  await expect(tour(page).locator('h1')).toHaveText('Herbsttour Hochland', { timeout: 30_000 });
  return errors;
}

test('Tour fertig: one line instead of the green card and the hills, the numbers come first', async ({ page, context }, info) => {
  const errors = await open(page, context, info);
  const line = tour(page).locator('[data-rated-line]');
  await expect(line).toBeVisible();
  await expect(line).toContainText(T('Rated|state'));
  // the state is said once: the line replaces the pill above the title
  await expect(tour(page).locator('.kline [data-state="rated"]')).toHaveCount(0);
  await expect(line.getByRole('link', { name: T('Change debrief') })).toBeVisible();
  expect(await line.evaluate((el) => el.getBoundingClientRect().height)).toBeLessThan(60);
  // no drawn hills, but the chip line stays («Zurück seit … Tagen»)
  await expect(tour(page).locator('[data-tour-landscape] svg')).toHaveCount(0);
  await expect(tour(page).locator('[data-tour-countdown]')).toBeVisible();
  // the numbers right after the step bar
  const kpis = tour(page).locator('[data-kpis]');
  await expect(kpis).toBeVisible();
  if (phone(info)) expect(await topOf(kpis)).toBeLessThan(700);
  // the question and the guess come under the numbers, never before them
  const ask = tour(page).locator('[data-tour-ask]');
  if (await ask.count()) expect(await topOf(ask)).toBeGreaterThan(await topOf(kpis));
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  expect(errors).toEqual([]);
});

test('Tour fertig: the recipe is the first line of «Daraus machen», the empty values are one line', async ({ page, context }, info) => {
  await open(page, context, info);
  const make = tour(page).locator('[data-tour-make]');
  await expect(make.locator('[data-tour-recipe]')).toBeVisible();
  expect(await topOf(make.locator('[data-tour-recipe]'))).toBeLessThan(await topOf(make.locator('[data-again]')));
  await expect(tour(page).locator('[data-tour-page] > [data-tour-recipe]')).toHaveCount(0);
  const empty = tour(page).locator('[data-ana-empty]');
  await expect(empty).toBeVisible();
  await expect(empty).toContainText(T('No power, no heart rate and no Strava ride for this tour.'));
  await expect(empty.getByRole('link', { name: T('Upload ride file ›') })).toHaveAttribute('href', '#/debrief/ride');
  // not four cards: no heading «Wie auf dem Garmin», no «Ruhepuls (Fitbit)»
  await expect(tour(page).locator('[data-ana-norest]')).toHaveCount(0);
  await expect(tour(page).getByRole('heading', { name: T('Like on the Garmin') })).toHaveCount(0);
});

test('Tour fertig: the view switch is in the menu, on a phone Nochmal fahren stays at the bottom', async ({ page, context }, info) => {
  await open(page, context, info);
  await expect(tour(page).locator('[data-tour-bar] [role="radiogroup"], [data-tour-bar] .seg')).toHaveCount(0);
  await expect(tour(page).locator('[data-tour-part]').first()).toBeVisible();
  await tour(page).getByRole('button', { name: T('More for {what}', { what: 'Herbsttour Hochland' }) }).click();
  await page.getByRole('menuitem', { name: new RegExp(`^${T('Show one part at a time')}`) }).click();
  await expect(tour(page).locator('[data-tour-part]')).toHaveCount(1);
  const again = page.locator('[data-again-bar]');
  if (phone(info)) {
    await expect(again).toBeVisible();
    const pos = await again.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { bottom: r.bottom, h: window.innerHeight };
    });
    expect(pos.bottom).toBeLessThanOrEqual(pos.h);
    expect(pos.bottom).toBeGreaterThan(pos.h - 200);
  } else {
    await expect(again).toHaveCount(0);
  }
});
