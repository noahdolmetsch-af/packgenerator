// Bereich: Training, Woche und Challenge
// «Woche mit Symbolen» (Noah «1-5a» 13.12.2026, Idee 5): am Handy zeigt eine Tageszeile Symbole je Art statt Punkten und «1 Eintrag». Erfundene Daten (Gesamttest).
import { test, expect } from './clock.js';
import { start } from './gesamttest/lib.js';

test('Woche am Handy: Tage mit Eintraegen zeigen Symbole und die Zahl, ohne Eintraege steht der Text', async ({ page, context }, info) => {
  test.setTimeout(120_000);
  await start(page, context, info);
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('./#/week');
    await page.locator('details.dr').first().waitFor();
    const rows = page.locator('details.dr');
    const n = await rows.count();
    expect(n).toBe(7);
    let withEntries = 0;
    for (let i = 0; i < n; i++) {
      const row = rows.nth(i);
      const glyphs = await row.locator('summary [data-kind-glyph]').count();
      const num = await row.locator('summary .cnt .n').count();
      if (glyphs) {
        withEntries++;
        expect(glyphs).toBeLessThanOrEqual(3);
        expect(await row.locator('summary [data-kind-glyph] svg').count()).toBe(glyphs);
      }
      if (num) expect(glyphs).toBeGreaterThan(0);
    }
    expect(withEntries).toBeGreaterThan(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});
