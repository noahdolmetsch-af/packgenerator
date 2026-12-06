// LOCAL ONLY, never committed: pictures «Auswerten so breit wie die anderen Orte» with the fictional Gesamttest data.
import { test } from '@playwright/test';
import { start } from '../gesamttest/lib.js';
const OUT = process.env.OUT;
const AFTER = process.env.PHASE === 'nachher';
const FRAME = 'outline:4px solid #d00000 !important;outline-offset:4px;';
const PAGES = [['heute', '#/auswerten', '.heute'], ['woche', '#/auswerten/woche', '.wo'], ['verlauf', '#/auswerten/verlauf', '.vl']];
test('breit bilder', async ({ page, context }, info) => {
  test.setTimeout(10 * 60_000);
  await start(page, context, info);
  const sizes = info.project.name === 'phone' ? [[390, 844]] : [[1440, 900]];
  for (const [w, h] of sizes) {
    await page.setViewportSize({ width: w, height: h });
    for (const [name, hash, sel] of PAGES) {
      if (w === 390 && name !== 'heute') continue;
      await page.goto('./' + hash);
      await page.locator('main').waitFor();
      await page.waitForTimeout(3500);
      await page.evaluate(() => window.scrollTo(0, 0));
      if (AFTER && w > 400) await page.evaluate(([q, f]) => { const el = document.querySelector(q); if (el) el.style.cssText += f; }, [sel, FRAME]);
      await page.screenshot({ path: `${OUT}/${name}-${w}x${h}.png` });
      const m = await page.evaluate((q) => { const el = document.querySelector(q); const r = el?.getBoundingClientRect(); return r ? [Math.round(r.left), Math.round(r.width)] : null; }, sel);
      console.log('MASS', name, w, JSON.stringify(m));
    }
  }
});
