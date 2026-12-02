// Bereich: Auswerten und Analyse
// «Kategorie ändern …» im Menü «⋯» von Meine Aktivitäten (Noah 01.12.2026 «ja»): Fenster mit vier Kategorien, ein Tipp speichert,
// «Rückgängig» stellt zurück. Fictional data; the clock stands on Friday 9 October 2026; German UI, phone + desktop.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { D0 } from './aktiv-fixture.js';
import { flowSeeded } from './wall-fixture.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');

test('the menu «Kategorie ändern …» sets a category and Undo takes it back', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/flow/sports');
  await ready(page);
  await flowSeeded(page);

  const row = page.locator('[data-my-sports] > li[data-id]').first();
  await expect(row).toBeVisible();
  await row.locator('[data-row-menu]').click();
  await page.locator('[data-menu="ring"]').click();
  const sheet = page.locator('[data-ring-sheet]');
  await expect(sheet).toBeVisible();
  await expect(sheet.getByRole('heading', { level: 2 })).toHaveText(T('Change category'));
  await expect(sheet.locator('[data-ring-option]')).toHaveCount(4);
  const was = await sheet.locator('[data-ring-option][aria-checked="true"]').getAttribute('data-ring-option');
  expect(['move', 'mind', 'rest', 'everyday']).toContain(was);
  const other = was === 'everyday' ? 'move' : 'everyday';
  // fits the phone: the main button is inside the screen
  const vp = page.viewportSize();
  await expect
    .poll(async () => {
      const box = await sheet.getByRole('button', { name: T('Done') }).boundingBox();
      return box ? box.y + box.height <= vp.height : false;
    })
    .toBe(true);

  await sheet.locator(`[data-ring-option="${other}"]`).click();
  await expect(sheet).toBeHidden();
  await page.getByRole('button', { name: T('Undo') }).click();

  // after Undo the sheet shows the old category again
  await row.locator('[data-row-menu]').click();
  await page.locator('[data-menu="ring"]').click();
  await expect(page.locator(`[data-ring-option="${was}"]`)).toHaveAttribute('aria-checked', 'true');
  expect(errors).toEqual([]);
});
