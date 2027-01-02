// Bereich: Touren
// «Zwei grosse Wege» (Noah «1-5a» 02.01.2027, Frage 1a): Touren beginnt mit «Neue Tour» und «Vorschlaege», eine Reihe, volle Breite
// auf dem Handy, je ein Knopf; «Neue Tour» steht nicht mehr im Kopf von «Geplant». Erfundene Daten (test_data_gtp_), Deutsch.
import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { importAndSettle } from './settle.js';
import { openShort } from './kurz-open.js';

const FIX = fileURLToPath(new URL('../fixtures/gesamttest/test_data_gtp_daten.json', import.meta.url));
const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');

async function start(page, context) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date('2026-10-12T10:00:00+02:00'));
  await page.goto('./');
  await importAndSettle(page, FIX);
  await page.goto('./#/trips');
  await openShort(page);
}

test('Touren: two big ways on top, one row, inside the screen, one button each', async ({ page, context }) => {
  await start(page, context);
  const ways = page.locator('[data-zwei-wege]');
  await expect(ways).toBeVisible();
  const neu = ways.getByRole('button', { name: T('New trip'), exact: true });
  const vor = ways.getByRole('link', { name: T('Suggestions|tab'), exact: true });
  await expect(neu).toBeVisible();
  await expect(vor).toBeVisible();
  // the lines under the names say what each way is for
  await expect(ways).toContainText(T('You know where to go'));
  await expect(ways).toContainText(T('Tours picked for you'));
  // side by side, both fully inside the screen, no sideways scroll
  const a = await neu.boundingBox();
  const b = await vor.boundingBox();
  const vw = page.viewportSize().width;
  expect(Math.abs(a.y - b.y)).toBeLessThan(4);
  expect(a.x).toBeGreaterThanOrEqual(0);
  expect(b.x + b.width).toBeLessThanOrEqual(vw);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  // the head of «Geplant» has «Fahrt hochladen» but no second «Neue Tour»
  const planned = page.locator('section[data-planned]');
  await expect(planned.locator('[data-plan-new]')).toHaveCount(0);
  await expect(planned.locator('[data-upload-ride]')).toBeVisible();
  // the ways stand above the list of planned trips
  const w = await ways.boundingBox();
  const p = await planned.boundingBox();
  expect(w.y).toBeLessThan(p.y);
});

test('Touren: «Neue Tour» opens the window', async ({ page, context }) => {
  await start(page, context);
  await page.locator('[data-zwei-wege] [data-weg="neu"]').click();
  await expect(page.locator('dialog.trip-dlg')).toBeVisible();
});

test('Touren: «Vorschlaege» opens the suggestions', async ({ page, context }) => {
  await start(page, context);
  await page.locator('[data-zwei-wege] [data-weg="vorschlaege"]').click();
  await expect(page).toHaveURL(/#\/trips\/vorschlaege/);
});
