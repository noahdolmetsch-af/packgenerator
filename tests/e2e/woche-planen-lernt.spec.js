// Bereich: Training, Woche und Challenge
// «Der Wochenplan lernt mit» (Noah «1c 2c 3b 4a 5b» 30.12.2026): «Woche planen» schlaegt fuer den langen Tag der idealen Woche eine haertere Einheit vor, mit Grund;
// ein Tipp oeffnet das Fenster (nichts wird von allein eingeplant), «Nie mehr vorschlagen» wird gemerkt und laesst sich zuruecknehmen. Erfundene Daten.
import { test, expect } from './clock.js';
import { openHome, homeFixture, day } from './home0460-fixture.js';

const SAT = day(1); // the clock stands on Friday 9 October 2026, the week of the mask is 5.–11. October

/** 150 days of nights and a four hour ride on every Saturday, so «Meine ideale Woche» finds Saturday as the long day. */
function fixture(extra = []) {
  const data = homeFixture();
  const T = data.tables;
  const health = [];
  const acts = [];
  for (let n = 1; n <= 150; n++) {
    const d = day(-n);
    health.push({ date: d, restingHr: 50, hrvMs: 60, sleep: { asleepMin: 450 }, steps: 8000, src: 'test' });
    if (new Date(`${d}T12:00:00Z`).getUTCDay() === 6) {
      acts.push({ id: `test_data_ideal_${n}`, day: d, time: '09:00', start: `${d}T07:00:00Z`, name: 'test_data_ideal_ Lange Fahrt', type: 'Ride', kind: 'bike', km: 90, hm: 800, movingS: 4 * 3600, elapsedS: 4.5 * 3600, commute: false, trainer: false });
    }
  }
  T.healthDays = health;
  T.activities = [...acts, ...extra];
  return data;
}

async function open(page, context, info, extra = []) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { data: fixture(extra) });
  await page.goto('./#/week/plan');
  await expect(page.locator('[data-plan-days]')).toBeVisible();
  return errors;
}

const row = (page) => page.locator(`[data-plan-day="${SAT}"] [data-tag-proposal]`);

test('Woche planen: the long day of the ideal week gets a harder session with its reason, and a tap plans it only after the window', async ({ page, context }, info) => {
  const errors = await open(page, context, info);
  await expect(row(page)).toHaveCount(1);
  await expect(row(page)).toHaveAttribute('data-tag-kind', 'hard');
  await expect(row(page)).toContainText('Härtere Einheit');
  await expect(row(page)).toContainText('4 h');
  await expect(row(page)).toContainText('Dein langer Tag in «Meine ideale Woche»');
  // nothing is planned by itself
  await expect(page.locator(`[data-plan-day="${SAT}"] [data-session]`)).toHaveCount(0);

  await row(page).locator('.ib.ok').click();
  const sheet = page.locator('[data-plan-sheet]');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('[data-plan-why]')).toContainText('langer Tag');
  await expect(sheet.locator('[data-plan-never-btn]')).toContainText('Nie mehr eine härtere Einheit am Samstag vorschlagen');
  await sheet.locator('[data-plan-save]').click();
  await expect(sheet).toHaveCount(0);
  await expect(page.locator(`[data-plan-day="${SAT}"] [data-session]`)).toHaveCount(1);
  await expect(row(page)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Woche planen: never-suggest is remembered, listed, and can be taken back', async ({ page, context }, info) => {
  const errors = await open(page, context, info);
  await row(page).locator('.tx').click();
  await page.locator('[data-plan-never-btn]').click();
  await expect(page.locator('[data-plan-sheet]')).toHaveCount(0);
  await expect(row(page)).toHaveCount(0);
  await expect(page.locator(`[data-plan-day="${SAT}"] [data-session]`)).toHaveCount(0); // nothing was planned

  await page.reload();
  await expect(page.locator('[data-plan-days]')).toBeVisible();
  await expect(row(page)).toHaveCount(0);
  const list = page.locator('[data-never-list]');
  await expect(list).toContainText('Nicht mehr vorgeschlagen (1)');
  await list.locator('summary').click();
  await expect(list).toContainText('Nie mehr eine härtere Einheit am Samstag vorschlagen');
  await list.locator('[data-never-back]').click();
  await expect(page.locator('[data-never-list]')).toHaveCount(0);
  await expect(row(page)).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('Woche planen: leaving a proposal out hides it for this visit only and plans nothing', async ({ page, context }, info) => {
  const errors = await open(page, context, info);
  await row(page).locator('.ib:not(.ok)').click();
  await expect(row(page)).toHaveCount(0);
  await expect(page.locator('[data-never-list]')).toHaveCount(0);
  await page.reload();
  await expect(row(page)).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('Woche planen: the day after a long ride says what the nights showed after long days', async ({ page, context }, info) => {
  const tue = day(-3); // Tuesday of the week of the mask: a four hour ride
  const ride = { id: 'test_data_erh_tue', day: tue, time: '09:00', start: `${tue}T07:00:00Z`, name: 'test_data_erh_ Lange Fahrt', type: 'Ride', kind: 'bike', km: 90, hm: 800, movingS: 4 * 3600, elapsedS: 4.5 * 3600, commute: false, trainer: false };
  const errors = await open(page, context, info, [ride]);
  const line = page.locator(`[data-plan-day="${day(-2)}"] [data-erholung-zeile]`);
  await expect(line).toHaveCount(1);
  await expect(line).toContainText('keine Erholungszeit');
  await expect(page.locator(`[data-plan-day="${day(-1)}"] [data-erholung-zeile]`)).toHaveCount(0);
  expect(errors).toEqual([]);
});
