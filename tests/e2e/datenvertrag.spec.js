// Bereich: Auswerten und Analyse
// «Datenvertrag» (P0 aus Noahs Entwurf «Auswerten Soll-Ist», Noah «3b» 16.12.2026): the page of a value says in its source line on how
// many days of the 12 months it was measured, «Wie wird gerechnet?» says what it is, what a missing day does and the longest gap, and
// Datenquellen lists every value with its days behind «Pro Wert». Fictional Fitbit days; the clock stands on Friday 9 October 2026.
import { test, expect } from './clock.js';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';

// 200 days with a resting pulse up to yesterday, without the 5 days 50 to 54 days ago: 195 of 365 days, one gap of 5 days
const healthDays = Array.from({ length: 200 }, (_, i) => i + 1)
  .filter((i) => i < 50 || i > 54)
  .map((i) => ({ date: addDays(TODAY, -i), restingHr: 48 + (i % 5), src: 'google', at: `${addDays(TODAY, -i)}T08:00:00Z` }));

test.beforeEach(async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/flow');
  await ready(page);
  await put(page, { healthDays });
});

test('Datenvertrag: the value page names its days and explains what the value is', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/auswerten/analyse/rhr');
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-source-note]')).toHaveText('an 195 von 365 Tagen gemessen');
  const calc = page.locator('[data-calc]');
  await expect(calc.locator('[data-vertrag-what]')).toBeHidden(); // folded
  await calc.locator('summary').click();
  await expect(calc.locator('[data-vertrag-what]')).toHaveText('Dein tiefster ruhiger Puls des Tages, wie ihn deine Uhr meldet.');
  await expect(calc).toContainText('Zählt nicht mit, nie als 0.');
  await expect(calc).toContainText('Üblich: die mittlere Hälfte der letzten 12 Monate, ab 30 Tagen.');
  await expect(calc.locator('[data-vertrag-double]')).toHaveText('Nein, eine Quelle.');
  await expect(calc.locator('[data-vertrag-days]')).toContainText('195 von 365 Tagen in den letzten 12 Monaten.');
  await expect(calc.locator('[data-vertrag-days]')).toContainText('5 Tage ohne Wert, die längste Lücke 5 Tage');
  // a Strava total says why nothing counts twice
  await page.goto('./#/auswerten/analyse/kmAll');
  await ready(page);
  await page.locator('[data-calc] summary').click();
  await expect(page.locator('[data-vertrag-double]')).toHaveText('Nein: nur Strava. Trainings der Uhr kommen nicht dazu.');
  expect(errors).toEqual([]);
});

test('Datenvertrag: Datenquellen lists the days per value behind a closed line', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/auswerten/quellen');
  await page.reload();
  await ready(page);
  const pw = page.locator('[data-quellen-prowert]');
  await expect(pw.locator('[data-prowert-row]')).toHaveCount(0); // closed: nothing loaded
  await pw.locator('summary').click();
  const row = pw.locator('[data-prowert-row="rhr"]');
  await expect(row).toContainText('Ruhepuls');
  await expect(row).toContainText('195 / 365');
  await expect(pw.locator('[data-prowert-empty]')).toContainText('weitere Werte haben keinen Tag in den letzten 12 Monaten.');
  await row.click();
  await expect(page).toHaveURL(/#\/auswerten\/analyse\/rhr/);
  expect(errors).toEqual([]);
});
