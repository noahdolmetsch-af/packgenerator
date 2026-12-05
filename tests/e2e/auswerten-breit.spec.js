// Bereich: Auswerten und Analyse
// «Auswerten am Computer so breit wie die anderen Orte» (Noah 04.12.2026 «1a»): the content of Heute, Woche and Verlauf is as wide as the
// place (1120 px on a computer), not a narrower centred column. Phone: no sideways scroll. Fictional data, German UI.
import { test, expect } from './clock.js';
import { ready } from './settle.js';

const PAGES = [['#/auswerten', '.heute'], ['#/auswerten/woche', '.wo'], ['#/auswerten/verlauf', '.vl']];

for (const [hash, sel] of PAGES) {
  test(`Auswerten ${hash} fills the width of the place`, async ({ page, context }, info) => {
    await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
    await context.addInitScript(() => localStorage.setItem('lang', 'de'));
    await page.goto(`./${hash}`);
    await ready(page);
    const col = page.locator(sel).first();
    await expect(col).toBeVisible();
    const w = await col.evaluate((el) => Math.round(el.getBoundingClientRect().width));
    const sw = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    expect(sw, 'no sideways scroll').toBe(true);
    if (info.project.name === 'desktop') {
      expect(w).toBeGreaterThan(1000); // not the old 880 px column
      expect(w).toBeLessThanOrEqual(1120);
    }
  });
}
