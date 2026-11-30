// Bereich: Velos und Pflege
// Handy: die Stellen auf der Velo-Zeichnung haben 44 px Tippfläche und liegen nie übereinander (Noah, Abnahme im Herbst 2026, früher ein Fall in «abnahme045»). Erfundener Stand pf-fixture.json (test_data_gtp_), nichts verlässt den Vorschau-Server.
import { test, expect } from './clock.js';
import { P, load } from './pf-laden.js';
import { openMore } from './bike-more.js';

test('4. touch: the bike drawing places have 44 px tap areas that never overlap', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'phone', 'touch only');
  await load(page, context, info);
  await page.goto(`./#/bikes?tab=setup&bike=${P}gravel`);
  await page.reload();
  await openMore(page); // v0.95.0 «Velo kurz»: this lives under «More»
  const spots = page.locator('.drawing .spot');
  await expect(spots.first()).toBeVisible();
  // 0.65.0: the «Masse» card sits above the drawing; bring the drawing on screen before hit-testing.
  await page.locator('.drawing').scrollIntoViewIfNeeded();
  const res = await spots.evaluateAll((els) => els.map((el) => {
    const r = el.getBoundingClientRect();
    const a = getComputedStyle(el, '::after');
    const px = (v) => parseFloat(v) || 0;
    const bw = px(getComputedStyle(el).borderLeftWidth);
    // the ::after box in the page (its insets are measured from the padding box)
    const area = { x1: r.left + bw + px(a.left), y1: r.top + bw + px(a.top), x2: r.right - bw - px(a.right), y2: r.bottom - bw - px(a.bottom) };
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return { w: r.width, h: r.height, area, self: hit === el || el.contains(hit) };
  }));
  expect(res.length).toBeGreaterThan(3);
  expect(res.every((s) => s.self), 'each place answers its own centre').toBe(true);
  // the list below the drawing stays
  await expect(page.locator('.drawing').locator('xpath=following::*[self::ul or self::ol][1]')).toHaveCount(1);
  const small = res.filter((s) => s.w < 44 || s.h < 44);
  expect(small.length, 'the drawing has small places on a phone').toBeGreaterThan(0);
  expect(small.some((s) => s.area.x2 - s.area.x1 >= 43.5 && s.area.y2 - s.area.y1 >= 43.5), 'a small place with room around it reaches 44 × 44').toBe(true);
  for (let i = 0; i < res.length; i++) {
    for (let j = i + 1; j < res.length; j++) {
      const a = res[i].area;
      const b = res[j].area;
      const ox = Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1);
      const oy = Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1);
      expect(ox > 0.5 && oy > 0.5, `tap areas ${i} and ${j} overlap`).toBe(false);
    }
  }
});
