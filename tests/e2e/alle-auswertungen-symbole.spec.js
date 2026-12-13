// Bereich: Auswerten und Analyse
// «Symbole in Alle Auswertungen» (Noah «1-5a» 13.12.2026, Idee 2): jeder Einstieg der Karte hat ein Symbol vor dem Wort. Keine Daten nötig.
import { test, expect } from './clock.js';
import { ready } from './settle.js';

test('Auswerten: jeder Einstieg von «Alle Auswertungen» hat ein Symbol', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    localStorage.setItem('lang', 'de');
    globalThis.__pgCardsOpen = false; // the card is a closed line first
  });
  await page.goto('./#/auswerten');
  await ready(page);
  await page.locator('[data-card-line="au:alle"]').click();
  const card = page.locator('[data-alle-bereiche]');
  await expect(card).toBeVisible();
  const n = await card.locator('[data-alle-way]').count();
  expect(n).toBeGreaterThan(5);
  expect(await card.locator('[data-alle-way] .wi svg').count()).toBe(n);
});
