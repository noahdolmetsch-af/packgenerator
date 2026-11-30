// Bereich: Mein Tag
// Geburtstag: die kleinen Schritte dieses Jahres haken sich in «Merken» ab (Noah 25.10.2026 «bitte umsetzten und fortfahren», früher ein Fall in «a-einzeln»). Erfundene Daten (test_data_gtp_), die Uhr steht auf Freitag 9. Oktober 2026.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';
import { tap, noSideways, setting, data, day } from './einzelideen-fixture.js';

test('Birthday: the small steps for this year tick off in Remember', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { data: data() });
  await page.goto('./#/calendar');
  const plan = page.locator('[data-bday-plan="test_data_gtp_bd"]');
  await expect(plan.locator('[data-bday-step]')).toHaveCount(2);
  await tap(plan.locator('[data-bday-step="gift"]'), info);
  await expect(plan.locator('[data-bday-step="gift"]')).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(async () => (await setting(page, 'merken'))?.[0]?.bdone?.gift).toBe(Number(day(5).slice(0, 4)));
  expect(await noSideways(page)).toBe(0);
  expect(errors).toEqual([]);
});
