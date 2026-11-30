// Bereich: Kochen und Alltag
// Menschen: eine gemeinsame Idee macht aus der Erinnerung eine Einladung, nach dem Treffen kommt die nächste (Noah 25.10.2026 «bitte umsetzten und fortfahren», früher ein Fall in «a-einzeln»). Erfundene Daten (test_data_gtp_), die Uhr steht auf Freitag 9. Oktober 2026.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';
import { tap, noSideways, data } from './einzelideen-fixture.js';

test('People: an idea together turns the reminder into an invitation, and moves on after meeting', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  await openHome(page, context, info, { data: data() });
  await page.goto('./#/me/alltag/menschen');
  const row = page.locator('[data-person="test_data_gtp_ Alex"]');
  await expect(row.locator('[data-person-idea]')).toContainText('test_data_gtp_ Kaffee am See');
  await tap(row.locator('[data-person-invite]'), info);
  await tap(row.locator('[data-person-seen]'), info);
  await expect(row.locator('[data-person-idea]')).toContainText('test_data_gtp_ Velotour');
  await expect(row.locator('[data-person-invite]')).toHaveCount(0);
  expect(await noSideways(page)).toBe(0);
  expect(errors).toEqual([]);
});
