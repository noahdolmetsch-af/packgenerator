// Bereich: Touren
// «Packvorlagen einfach auffindbar», Schritt 3 (Noah 18.12.2026 «3a»): «Als Vorlage speichern» steht in der Karte «Bereit zur Abfahrt?»
// und im Rückblick sichtbar (nicht nur im ⋯-Menü). Fictional fixture (test_data_gtp_), German, phone + desktop.
import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { importAndSettle } from './settle.js';

const FIX = fileURLToPath(new URL('../fixtures/gesamttest/test_data_gtp_daten.json', import.meta.url));
const T = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const TRIP = 'test_data_gtp_trip01'; // rated: its Rückblick
const PLANNED = 'test_data_gtp_trip27'; // still planned (14. October): its packing page

async function start(page, context) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date('2026-10-12T10:00:00+02:00'));
  await page.goto('./');
  await importAndSettle(page, FIX);
}

test('Bereit zur Abfahrt? hat «Als Vorlage speichern» und der Knopf oeffnet das Fenster', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context);
  await page.evaluate((x) => localStorage.setItem('pack.currentTrip', x), PLANNED);
  await page.goto('./#/pack');
  await page.reload();
  const card = page.locator('details.ampel');
  await expect(card).toBeVisible();
  await card.locator('summary').click();
  const save = card.locator('[data-ampel-template]').getByRole('button', { name: T('Save as template') });
  await expect(save).toBeVisible();
  await save.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Rueckblick: «Als Vorlage speichern» steht sichtbar unter Fertig. Gute Tour und legt die Vorlage an', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context);
  await page.goto(`./#/debrief/${TRIP}`);
  await expect(page.locator('[data-saved]')).toBeVisible();
  const line = page.locator('[data-tpl-line]');
  await expect(line).toBeVisible();
  await line.getByRole('button', { name: T('Save as template') }).click();
  const form = page.getByRole('form', { name: /./ });
  await expect(form).toBeVisible();
  await form.getByRole('button', { name: T('Save template') }).click();
  await expect(page.getByRole('status').filter({ hasText: /gespeichert/ })).toBeVisible();
  expect(errors).toEqual([]);
});
