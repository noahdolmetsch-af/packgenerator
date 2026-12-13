// Bereich: Heute
// Heute zeigt jede Sache nur einmal (Noah 30.11.2026 «2a» und «3a», Gesamttest Funde 2 und 3): Meditation in «Für heute» und seit 13.12.2026
// (Noah «Meditation auch bei heute abhaken») als eine Kachel in «Heute abhaken», sonst nirgends (keine Karte, keine Haken-Hinweis-Zeile),
// App-Hinweise (Backup, Eingang) nicht in «Jetzt dran», dafür höchstens eine leise Zeile bei Dringendem. Deutsch, erfundene Daten (home0460-fixture).
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';

test('Meditation steht in Fuer heute und als eine Kachel im Haken-Block: keine Karte, keine Haken-Hinweis-Zeile', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { hour: 9 });
  await expect(page.locator('[data-cl-med]')).toHaveCount(1);
  await expect(page.locator('[data-haken-top] [data-act="meditation"]')).toHaveCount(1);
  await expect(page.locator('[data-habits]')).toHaveCount(0);
  expect((await page.locator('[data-haken-hinweis]').allTextContents()).join(' ')).not.toMatch(/Meditation/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('App-Hinweise stehen nicht in Jetzt dran; bei Dringendem eine leise Zeile, die zu Ich fuehrt', async ({ page, context }, info) => {
  await openHome(page, context, info, { hour: 9 });
  const jetzt = page.locator('section.imp');
  if (await jetzt.count()) {
    await expect(jetzt.locator('[data-row="backup"]')).toHaveCount(0);
    await expect(jetzt.locator('[data-row="inbox"]')).toHaveCount(0);
  }
  const line = page.locator('[data-app-wartet]');
  await expect(line).toHaveCount(1); // the fixture has no backup yet
  await expect(line).toHaveAttribute('href', '#/me');
  await expect(line).toContainText(/Die App wartet auf dich/);
  await expect(page.locator('[data-say]')).not.toContainText(/Backup/);
});
