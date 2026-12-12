// Bereich: Aussehen und Bedienung
// Täglicher Test 12.12.2026 (Fund F-07): Die Wochenpfeile auf «Woche» und der Knopf «Ändern» in «Alles hier» waren ungestaltete Standard-Knöpfe (eckig, grau). Jetzt haben sie die Form der App: rund, mit dünnem Rand, 44 px auf dem Handy.
// Erfundener Stand (tests/fixtures/gesamttest, test_data_gtp_), nichts verlässt den Vorschau-Server.
import { test, expect } from '@playwright/test';
import { start } from './gesamttest/lib.js';

const shape = (loc) =>
  loc.evaluate((el) => {
    const cs = getComputedStyle(el);
    const b = el.getBoundingClientRect();
    return { radius: parseFloat(cs.borderTopLeftRadius), bg: cs.backgroundColor, h: Math.round(b.height), w: Math.round(b.width) };
  });

test('Woche: the week arrows and «Alles hier › Ändern» have the shape of the app buttons', async ({ page, context }, info) => {
  await start(page, context, info);
  await page.goto('./#/week');
  const prev = page.locator('[data-week-prev]');
  await expect(prev).toBeVisible();
  const ref = await shape(page.locator('main .btn.sm').first()); // a button of the app next to it, e.g. «Wochen-Abschluss zeigen»
  for (const loc of [prev, page.locator('[data-week-next]'), page.locator('[data-all-here-edit]')]) {
    await loc.scrollIntoViewIfNeeded();
    const s = await shape(loc);
    expect(s.radius, 'round like the other buttons, not the square default').toBeGreaterThanOrEqual(Math.min(16, ref.radius));
    expect(s.bg, 'not the grey default fill').not.toBe('rgb(239, 239, 239)');
    expect(s.h).toBeGreaterThanOrEqual(info.project.name === 'phone' ? 44 : 32);
  }
});
