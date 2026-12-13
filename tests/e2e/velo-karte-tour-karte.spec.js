// Bereich: Velos und Pflege
// «Velo-Karte und Tour-Karte mit Symbolen» (Noah «1-5a» 13.12.2026, Ideen 3 und 4). Erfundene Daten (Gesamttest).
import { test, expect } from './clock.js';
import { start } from './gesamttest/lib.js';

test('Velos: jede Karte zeichnet ihre Art und zeigt Kette, Reifen und Bremsen', async ({ page, context }, info) => {
  test.setTimeout(120_000);
  await start(page, context, info);
  await page.goto('./#/bikes');
  const cards = page.locator('[data-velo-card]');
  await expect(cards.first()).toBeVisible();
  const arts = await cards.evaluateAll((els) => els.map((e) => e.querySelector('svg[data-art]')?.getAttribute('data-art')));
  expect(arts.every(Boolean)).toBe(true);
  expect(new Set(arts).size).toBeGreaterThan(1); // nicht mehr alle dasselbe Rennrad
  const chips = cards.first().locator('[data-velo-zustand] [data-part]');
  const n = await chips.count();
  expect([0, 3]).toContain(n); // drei Teile, oder nichts bei einem Velo ohne Daten
  for (let i = 0; i < n; i++) await expect(chips.nth(i)).toHaveAttribute('data-state', /^(ok|soon|due)$/);
});

test('Touren: jede geplante Tour hat ein Art-Symbol, mit Packliste einen Bereit-Ring', async ({ page, context }, info) => {
  test.setTimeout(120_000);
  await start(page, context, info);
  await page.goto('./#/trips');
  const cards = page.locator('article.pc');
  await expect(cards.first()).toBeVisible();
  const n = await cards.count();
  for (let i = 0; i < n; i++) await expect(cards.nth(i).locator('[data-tour-symbol]')).toHaveCount(1);
  const rings = page.locator('article.pc [data-bereit-ring]');
  if (await rings.count()) await expect(rings.first()).toBeVisible();
});
