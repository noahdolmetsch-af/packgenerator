// «Cardio-Belastung» Idee D (Noah 07.11.2026 «alle A–F»): «Wie wird gerechnet?» folds open and shows the weights and a
// real day as the example. German, phone + desktop; fictional Fitbit days; the clock stands on Friday 9 October 2026.
import { test, expect } from './clock.js';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';

test('Cardio load: «Wie wird gerechnet?» shows the weights and the newest day as an example', async ({ page, context }, info) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow');
  await ready(page);
  const healthDays = [0, 1, 2].map((i) => ({ date: addDays(TODAY, -i), restingHr: 50, hrZones: { light: 60, mod: 12, vig: 4, peak: 0 }, src: 'google', at: `${addDays(TODAY, -i)}T08:00:00Z` }));
  await put(page, { healthDays });
  await page.goto('./#/auswerten/analyse/cardioLoad');
  await page.reload();
  await ready(page);
  const calc = page.locator('[data-calc]');
  await expect(calc.locator('summary')).toHaveText('Wie wird gerechnet?');
  await expect(calc.locator('[data-calc-example]')).toBeHidden(); // folded
  await calc.locator('summary').click();
  await expect(calc.locator('.zw li')).toHaveCount(4);
  await expect(calc.locator('.zw')).toContainText('×4');
  await expect(calc.locator('[data-calc-example]')).toContainText('60 min leicht ×1 + 12 min mittel ×2 + 4 min hart ×3 = 96 Punkte');
  if (process.env.ANALYSE_SHOTS) await page.screenshot({ path: `qa/analyse/analyse-rechnung-${info.project.name}.png`, fullPage: true });
  // the «?» under the title explains «Punkte», «hart» and «Spitze» (and closes again)
  const words = page.locator('[data-words]');
  await expect(words).toContainText('Was heissen «Punkte», «hart» und «Spitze»?');
  await expect(words.locator('[data-help]')).toHaveCount(0);
  await words.getByRole('button').click();
  await expect(words.locator('[data-help]')).toContainText('mehr Arbeit für dein Herz');
  await expect(words.locator('[data-help]')).toContainText('Spitze (nahe am Limit');
  if (process.env.ANALYSE_SHOTS) await page.screenshot({ path: `qa/analyse/analyse-woerter-${info.project.name}.png`, fullPage: false });
  await words.getByRole('button').click();
  await expect(words.locator('[data-help]')).toHaveCount(0);
  // other values have no cardio example and no «?»; since the Datenvertrag (P0, Noah «3b» 16.12.2026) every value has the fold
  // «Wie wird gerechnet?» with what it is (tests/e2e/datenvertrag.spec.js), so the fold is there but without the zones
  await page.goto('./#/auswerten/analyse/rhr');
  await expect(page.locator('[data-calc] [data-vertrag]')).toHaveCount(1);
  await expect(page.locator('[data-calc-example]')).toHaveCount(0);
  await expect(page.locator('[data-calc] .zw')).toHaveCount(0);
  await expect(page.locator('[data-words]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
