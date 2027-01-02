// Bereich: Touren
// «Packvorlagen einfach auffindbar», Schritt 2 (Noah 18.12.2026 «2a»): «Neue Tour» zeigt die eigenen Vorlagen als Reihe unter der
// Sportart (Standard zuerst), die passende steht als «Passt zu dieser Tour» mit «Nehmen», nie von selbst gewählt.
// Fictional fixture (test_data_gtp_), German, phone + desktop.
import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { importAndSettle } from './settle.js';
import { openShort } from './kurz-open.js';

const FIX = fileURLToPath(new URL('../fixtures/gesamttest/test_data_gtp_daten.json', import.meta.url));
const T = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const wide = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

test('Neue Tour: Deine Vorlagen unter der Sportart, Standard zuerst, Passt zu dieser Tour mit Nehmen', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date('2026-10-12T10:00:00+02:00'));
  await page.goto('./');
  await importAndSettle(page, FIX);
  await page.goto('./#/trips');
  await openShort(page);
  await page.locator('section[data-planned] [data-plan-new]').click();
  const dlg = page.getByRole('dialog', { name: T('Conditions|newtrip') });
  await expect(dlg).toBeVisible();

  // the row stands right after the sport, Standard first and chosen: nothing is chosen behind the back
  await dlg.locator('[data-fast-head]').click(); // Noah «1a» 02.01.2027: the row stands in «Schneller starten»
  const row = dlg.locator('[data-tpl-row]');
  await expect(row).toBeVisible();
  const order = await dlg.evaluate((d) => {
    const sport = [...d.querySelectorAll('fieldset')].find((f) => f.querySelector('.areas'));
    const tpl = d.querySelector('[data-tpl-row]');
    return sport && tpl ? !!(sport.compareDocumentPosition(tpl) & Node.DOCUMENT_POSITION_FOLLOWING) : null;
  });
  expect(order).toBe(true);
  const chips = row.getByRole('button');
  await expect(chips.first()).toContainText(T('Standard'));
  await expect(chips.first()).toHaveAttribute('aria-pressed', 'true');
  await expect(row.getByRole('button', { name: 'test_data_gtp_ Evening loop' })).toBeVisible();

  // the fitting template is named; «Nehmen» chooses it and the line goes away
  const fit = dlg.locator('[data-tpl-fit]');
  await expect(fit).toContainText(T('Fits this trip: {name}', { name: '' }).trim());
  const name = (await fit.locator('span').innerText()).split(': ')[1];
  await fit.getByRole('button', { name: T('Take it') }).click();
  await expect(row.getByRole('button', { name })).toHaveAttribute('aria-pressed', 'true');
  await expect(chips.first()).toHaveAttribute('aria-pressed', 'false');
  await expect(fit).toHaveCount(0);

  // Standard brings the normal start back
  await chips.first().click();
  await expect(chips.first()).toHaveAttribute('aria-pressed', 'true');
  expect(await wide(page)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});
