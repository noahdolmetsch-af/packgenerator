// Bereich: Touren
// «Mehr Filter» der Tourenvorschläge (Noah «1a und b» 17.12.2026): hinter «Mehr Filter» wählt man Länge, Anstiege und Untergrund; die Zahl der
// passenden Touren sinkt, eine zweite Wahl derselben Stufe nimmt sie zurück, «Zurücksetzen» löscht alle Wahlen. Am Handy stehen die Filter im Fenster.
import { test, expect } from './clock.js';
import { ready } from './settle.js';

test('Tour suggestions: more filters narrow the list and one more tap takes a step back', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1)/, (r) => r.abort());
  await page.goto('./#/trips/vorschlaege');
  await ready(page);
  const open = page.locator('[data-vs-filters-open]');
  if (await open.isVisible()) await open.click();

  const count = page.locator('[data-vs-fcount]');
  const num = async () => Number((await count.innerText()).match(/\d+/)[0]);
  // the standard filters show only the hard tours; show every fitness level so that the lengths have something to choose from
  await page.locator('[data-vs-cond="easy"]').click();
  await page.locator('[data-vs-cond="medium"]').click();
  const all = await num();
  expect(all).toBeGreaterThan(50);

  await page.locator('[data-vs-mass] summary').click();
  const step = page.locator('[data-vs-mass="km.k20"]');
  await expect(step).toBeVisible();
  await expect(step).toHaveAttribute('aria-pressed', 'false');
  await step.click();
  await expect(step).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(num).toBeLessThan(all);
  await expect(page.locator('[data-vs-mass] summary')).toContainText('Mehr Filter · 1 gewählt');

  // a second group narrows further, a second tap on the same step takes it back
  await page.locator('[data-vs-mass="ground.trail"]').click();
  const both = await num();
  expect(both).toBeLessThanOrEqual(all);
  await step.click();
  await expect(step).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(num).toBeGreaterThanOrEqual(both);

  await page.locator('[data-vs-reset]').click();
  await expect(page.locator('[data-vs-mass="ground.trail"]')).toHaveAttribute('aria-pressed', 'false');
  expect(errors).toEqual([]);
});
