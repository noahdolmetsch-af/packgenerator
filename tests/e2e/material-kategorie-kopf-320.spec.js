// Bereich: Material
// Handy 320 px: die Kategorie-Köpfe im Material haben zwei Zeilen, Zahl unter dem Namen, Gewicht rechts (Noah, Abnahme im Herbst 2026, früher ein Fall in «abnahme045»). Erfundener Stand pf-fixture.json (test_data_gtp_), nichts verlässt den Vorschau-Server.
import { test, expect } from './clock.js';
import { load } from './pf-laden.js';

test('6. gear category heads at 320 px: two lines, count under the name, weight on the right', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'phone', 'phone only');
  await load(page, context, info);
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('./#/gear');
  // v0.47.2: the category heads are in the list display ("Cards · List")
  await page.evaluate(() => localStorage.setItem('gear.display', 'list'));
  await page.reload();
  const heads = page.locator('h2.ch button');
  await expect(heads.first()).toBeVisible();
  const n = await heads.count();
  for (let i = 0; i < n; i++) {
    const g = await heads.nth(i).evaluate((b) => {
      const box = (s) => b.querySelector(s).getBoundingClientRect();
      return { b: b.getBoundingClientRect(), title: box('.title'), k: box('.k'), m: box('.m') };
    });
    expect(g.m.top, 'count under the name').toBeGreaterThanOrEqual(g.title.bottom - 2);
    expect(Math.abs(g.k.top + g.k.height / 2 - (g.title.top + g.title.height / 2)), 'weight on the name row').toBeLessThan(14);
    expect(g.k.right, 'weight on the right').toBeGreaterThan(g.b.right - 60);
    expect(g.b.height, 'at most about two lines').toBeLessThanOrEqual(72);
  }
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
