// LOCAL ONLY: where does #/flow/review stick out at 320 px?
import { test } from '@playwright/test';
import { ready } from '../settle.js';
test('breit 320', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  for (const hash of ['#/flow/review', '#/auswerten/woche', '#/auswerten']) {
    for (const w of [390, 320]) {
      await page.setViewportSize({ width: w, height: 844 });
      await page.goto('./' + hash);
      await ready(page);
      await page.waitForTimeout(2500);
      const r = await page.evaluate((w) => {
        const sw = document.documentElement.scrollWidth;
        const wide = [];
        for (const e of document.querySelectorAll('main *, header *, nav *')) {
          const b = e.getBoundingClientRect();
          if (b.width && b.right > w + 1) {
            // inside a scroller that clips it?
            let p = e.parentElement, clipped = false;
            while (p && p !== document.body) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') { clipped = true; break; } p = p.parentElement; }
            if (!clipped) wide.push(`${e.tagName.toLowerCase()}.${(e.className || '').toString().slice(0, 40)} right=${Math.round(b.right)} "${(e.textContent || '').trim().slice(0, 30)}"`);
          }
        }
        return { sw, wide: wide.slice(0, 8), url: location.hash };
      }, w);
      console.log('BREIT', hash, w, JSON.stringify(r));
    }
  }
});
