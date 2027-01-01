// Bereich: Notizen, Dokumente und Eingang
// Noah «alle» 01.01.2027: Themen als Chip-Zeile, Vorschau in der Liste, saubere Titel, Anfüge-Werkzeuge hinter einem Knopf.
import { test, expect } from './clock.js';
import { prep, noSideScroll } from './notes-helpers.js';

test('notes on a phone: topic chips above the list, a preview line, a clean title, tools behind one button', async ({ page, context }) => {
  const errors = await prep(page, context);
  await page.locator('form.cap textarea').fill('-. Kette oelen #velo\nNach der Regenfahrt\nnoch Schrauben pruefen');
  await page.locator('form.cap button[type="submit"]').click();
  const card = page.locator('li.ncard', { hasText: 'Kette oelen' });
  await expect(card).toBeVisible();
  await expect(card.locator('b').first()).not.toContainText('#');
  await expect(card.locator('b').first()).not.toContainText('-.');
  await expect(card.locator('.pv').first()).toContainText('Nach der Regenfahrt');
  await expect(page.locator('[data-topic-strip]')).toBeVisible();
  await card.locator('button').first().click();
  const sheet = page.locator('dialog.nsheet');
  await expect(sheet).toBeVisible();
  const fold = sheet.locator('[data-note-addfold]');
  await expect(fold).toHaveAttribute('aria-expanded', 'false');
  await expect(sheet.locator('[data-add-scan]')).toBeHidden();
  await fold.click();
  await expect(sheet.locator('[data-add-scan]')).toBeVisible();
  await noSideScroll(page);
  expect(errors).toEqual([]);
});
