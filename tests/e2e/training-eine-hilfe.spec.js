// «Eine Hilfe-Zeile» (UI-Test Training 17.11.2026, Fund 2; «Hilfe und Inhalt zuerst» Noah 01.12.2026 «1-5a»): auf Training steht nur die Zeile
// «Was du hier tun kannst»; die Einstiegskarte steht nie auf der Seite, auch nicht beim ersten Besuch.
import { test, expect } from './clock.js';
import { ready } from './settle.js';


test('Training: genau eine Hilfe-Zeile, auch beim ersten Besuch', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/flow/training');
  await ready(page);
  await expect(page.locator('[data-intro="training"]')).toHaveCount(0); // erster Besuch: keine Einstiegskarte
  await expect(page.locator('[data-seiteninhalt-line]')).toHaveCount(1);
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-intro="training"]')).toHaveCount(0);
  await expect(page.locator('[data-seiteninhalt-line]')).toHaveCount(1);
  expect(errors).toEqual([]);
});
