// Bereich: Auswerten und Analyse
// «Erkenntniskarten» (P1 aus Noahs Entwurf «Auswerten Soll-Ist», Noah «3b» 16.12.2026): a question on Stand carries the one proof line,
// how sure and how many days stand behind the answer. Fictional Fitbit days; the clock stands on Friday 9 October 2026.
import { test, expect } from './clock.js';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';

test('Erkenntniskarten: the resting pulse question names how sure and its days', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow');
  await ready(page);
  const healthDays = Array.from({ length: 200 }, (_, i) => addDays(TODAY, -i - 1)).map((date, i) => ({ date, restingHr: 48 + (i % 5), src: 'google', at: `${date}T08:00:00Z` }));
  await put(page, { healthDays });
  await page.goto('./#/auswerten');
  await page.reload();
  await ready(page);
  const q = page.locator('[data-frage="koerper"]');
  await expect(q).toBeVisible();
  const sum = q.locator('summary');
  if (await sum.count()) await sum.first().click();
  const b = q.locator('[data-beleg]');
  await expect(b).toHaveAttribute('data-beleg', 'sure');
  await expect(b).toContainText('Viele Daten');
  await expect(b).toContainText('aus 200 Tagen in 12 Monaten');
  expect(errors).toEqual([]);
});
