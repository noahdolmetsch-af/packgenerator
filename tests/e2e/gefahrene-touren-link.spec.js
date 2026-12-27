// Bereich: Touren
// «Link zu allen gefahrenen Touren» (Noah 27.12.2026): the number «n Touren gefahren in 12 Monaten» on Touren opens the list of exactly those
// trips (no filter left on); every row has «Ohne Datum planen» (planned again, no start day, Undo) and «Nicht gemacht» in its «⋯» menu.
// German UI, phone 390 and computer 1440, fictional data (test_data_gtp_). With SHOTS=/path the test saves screenshots there.
import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { importAndSettle } from './settle.js';

const FIX = fileURLToPath(new URL('../fixtures/gesamttest/test_data_gtp_daten.json', import.meta.url));
const TODAY = '2026-10-13';
const T = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const SHOTS = process.env.SHOTS;
const shot = async (page, info, name) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: `${SHOTS}/${name}-${info.project.name === 'phone' ? 390 : 1440}.png` });
};
const wide = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

test('Touren: the number of ridden trips is a link to all of them, each with «Ohne Datum planen» and «Nicht gemacht»', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date(`${TODAY}T10:00:00+02:00`));
  await page.goto('./');
  await importAndSettle(page, FIX);
  await page.goto('./#/trips');
  const go = page.locator('[data-ridden-go]');
  await expect(go).toBeVisible();
  const n = Number((await go.innerText()).match(/\d+/)[0]);
  expect(n).toBeGreaterThan(0);
  await shot(page, info, '1-zahl-ist-link');
  await go.click();
  const list = page.locator('section[data-finished]');
  await expect(list).toBeVisible();
  await expect(list.locator('[data-list-sub]')).toContainText(String(n));
  await shot(page, info, '2-liste');
  // the menu of the first row
  const first = list.locator('[data-row-menu]').first();
  await first.click();
  const menu = page.locator('[data-row-menu-open]');
  await expect(menu.locator('[data-menu="nodate"]')).toHaveText(T('Plan without a date'));
  await expect(menu.locator('[data-menu="notdone"]')).toHaveText(T('Not done|item'));
  await shot(page, info, '3-menue');
  await menu.locator('[data-menu="nodate"]').click();
  await expect(page.getByRole('status').filter({ hasText: T('«{name}» · planned without a date', { name: '' }).split('·')[1].trim() })).toBeVisible();
  await expect(go).toContainText(String(n - 1));
  await shot(page, info, '4-ohne-datum');
  // Undo brings it back
  await page.getByRole('status').getByRole('button', { name: T('Undo') }).click();
  await expect(go).toContainText(String(n));
  expect(await wide(page)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});
