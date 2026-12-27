// Bereich: Touren
// Impeccable-Test «Touren» 24.12.2026, Noah «1a»: «Hängt zusammen mit: …» steht nicht mehr in 2 bis 3 Zeilen über dem Titel, sondern als Chips im «?»-Fenster;
// die Pfadzeile bleibt eine Zeile, am Seitenende steht weiter «Weiter zu». German UI, no network, no data (an empty app), phone width 390.
import { test, expect } from './clock.js';
import { ready } from './settle.js';

test.use({ viewport: { width: 390, height: 800 } });

test('Weg zum Ziel: kein «Hängt zusammen mit» über dem Titel, die Chips stehen im «?»-Fenster und führen weiter', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/trips/weg');
  await ready(page);
  const nav = page.locator('main nav[data-pfadzeile]').first();
  await expect(nav).toBeVisible();
  await expect(page.locator('main [data-verbindung]')).toHaveCount(0);
  const h = (await nav.boundingBox()).height;
  expect(h, 'one line of the path').toBeLessThan(30);
  // the title starts right under the one-line path
  const title = await page.locator('main h1').first().boundingBox();
  expect(title.y).toBeLessThan((await nav.boundingBox()).y + h + 40);
  // the end of the page still has the way on
  await expect(page.locator('main nav[data-weiter]')).toHaveCount(1);
  // the window holds the chips
  await page.locator('[data-help-open]:visible').first().click();
  const win = page.locator('[data-help] [data-verbindung]');
  await expect(win).toBeVisible();
  await expect(win).toContainText('Hängt zusammen mit');
  await win.locator('a').first().click();
  await expect(page.locator('[data-help]')).toBeHidden();
  await expect(page).not.toHaveURL(/#\/trips\/weg$/);
});
