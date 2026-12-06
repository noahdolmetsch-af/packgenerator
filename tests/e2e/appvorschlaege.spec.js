// Bereich: Suche und Finden
// «Vorschläge der App» (Noah 05.12.2026 «1a 2a 3a 4a 5b»): the links the app picked, on Inspiration under their own chip,
// sorted by theme, with «Only German», «Not for me» (with Undo) and «Keep as my link»; and one quiet row in the «?» window
// of a page that fits a theme. Fictional: the app starts empty, no outside page is opened.
import { test, expect } from './clock.js';

test.beforeEach(async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.goto('./#/inspiration');
});

const noSideways = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);

test('Inspiration: Vorschlaege der App nach Thema, Nur Deutsch, weglegen und merken', async ({ page }) => {
  await page.locator('[data-insp-app]').click();
  const list = page.locator('[data-insp-app-list]');
  await expect(list.locator('[data-vorschlag]')).toHaveCount(43);

  // a theme chip
  await list.locator('[data-insp-theme="ski"]').click();
  const ski = await list.locator('[data-vorschlag]').count();
  expect(ski).toBeGreaterThan(3);
  await expect(list.locator('[data-vorschlag][data-lang="en"]')).toHaveCount(0);
  await list.locator('[data-insp-theme="training"]').click();
  await expect(list.locator('[data-vorschlag][data-lang="en"]').first()).toBeVisible();
  await expect(list.locator('[data-vorschlag][data-lang="en"] .vk-en').first()).toHaveText('EN');

  // «Nur Deutsch» hides the English pages
  await list.locator('[data-insp-onlyde]').check();
  await expect(list.locator('[data-vorschlag][data-lang="en"]')).toHaveCount(0);
  await list.locator('[data-insp-onlyde]').uncheck();
  await expect(list.locator('[data-vorschlag][data-lang="en"]').first()).toBeVisible();

  // «Nicht für mich» puts a link away, Undo brings it back
  await list.locator('[data-insp-theme="ski"]').click();
  await list.locator('[data-vorschlag]').first().getByRole('button', { name: 'Nicht für mich' }).click();
  await expect(list.locator('[data-vorschlag]')).toHaveCount(ski - 1);
  await page.getByRole('button', { name: 'Rückgängig' }).first().click();
  await expect(list.locator('[data-vorschlag]')).toHaveCount(ski);
  // and away again: «Zurückholen» brings it back
  await list.locator('[data-vorschlag]').first().getByRole('button', { name: 'Nicht für mich' }).click();
  await expect(list.locator('[data-insp-back]')).toBeVisible();
  await list.locator('[data-insp-back]').click();
  await expect(list.locator('[data-vorschlag]')).toHaveCount(ski);

  // «Als eigenen Link merken» opens the dialog of Inspiration with the link
  await list.locator('[data-vorschlag]').first().getByRole('button', { name: 'Als eigenen Link merken' }).click();
  const dlg = page.getByRole('dialog', { name: 'Neuer Link' });
  await expect(dlg).toBeVisible();
  await expect(dlg.getByLabel('Titel')).not.toHaveValue('');
  await noSideways(page);
});

test('Inspiration: ohne eigene Links stehen die Vorschlaege als Weg im leeren Zustand', async ({ page }) => {
  await expect(page.getByText('Noch keine Links', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Vorschläge der App ansehen' }).click();
  await expect(page.locator('[data-insp-app-list] [data-vorschlag]').first()).toBeVisible();
});

test('«?»-Fenster: eine Zeile mit den Links der App zum Thema der Seite', async ({ page }) => {
  await page.goto('./#/flow/act/meditation');
  await page.locator('[data-help-open]:visible').first().click();
  const row = page.locator('[data-vorschlag-row="meditation"]');
  await expect(row).toBeVisible();
  await expect(row).toContainText('Meditation');
  await row.click();
  await expect(page).toHaveURL(/#\/inspiration\?thema=meditation/);
  const list = page.locator('[data-insp-app-list]');
  await expect(list.locator('[data-vorschlag]').first()).toBeVisible();
  for (const card of await list.locator('[data-vorschlag] .vk-badge').allTextContents()) expect(card).toBe('Meditation');
});

test('«?»-Fenster von Inspiration selbst hat die Zeile nicht', async ({ page }) => {
  await page.locator('[data-help-open]:visible').first().click();
  await expect(page.locator('[data-help]')).toBeVisible();
  await expect(page.locator('[data-vorschlag-row]')).toHaveCount(0);
});
