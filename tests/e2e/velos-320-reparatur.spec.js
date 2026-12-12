// Bereich: Velos und Pflege
// Handy 320 px (täglicher Test 12.12.2026): «Werte erfassen» schiebt nicht seitlich, und die Knöpfe in «Jetzt fällig» (Pflege) liegen ganz auf dem Bildschirm.
// Erfundener Stand (tests/fixtures/gesamttest, test_data_gtp_), nichts verlässt den Vorschau-Server.
import { test, expect } from '@playwright/test';
import { start, sideways, cutOff } from './gesamttest/lib.js';

test.describe('Velos bei 320 px', () => {
  test('Werte erfassen does not push the page sideways', async ({ page, context }, info) => {
    test.skip(info.project.name !== 'phone', 'phone only');
    await start(page, context, info);
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('./#/bikes?tab=compare&view=enter');
    await page.locator('main section.grp').first().waitFor();
    const sw = await sideways(page);
    expect(sw.sw, `wide: ${sw.wide.join(' | ')}`).toBeLessThanOrEqual(sw.w + 1);
    expect(await cutOff(page)).toEqual([]);
  });

  test('the buttons of a due row in Pflege stay inside their card', async ({ page, context }, info) => {
    test.skip(info.project.name !== 'phone', 'phone only');
    await start(page, context, info);
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('./#/bikes?tab=care');
    const rows = page.locator('.dcard .rowacts');
    await expect(rows.first()).toBeVisible();
    const out = await rows.evaluateAll((els) =>
      els.flatMap((row) => {
        const card = row.closest('.vlist').getBoundingClientRect();
        return [...row.children].filter((b) => b.getBoundingClientRect().left < card.left - 1 || b.getBoundingClientRect().right > card.right + 1).map((b) => b.textContent.trim());
      }),
    );
    expect(out, 'a button reaches past the card').toEqual([]);
    expect(await cutOff(page)).toEqual([]);
    const sw = await sideways(page);
    expect(sw.sw).toBeLessThanOrEqual(sw.w + 1);
  });
});
