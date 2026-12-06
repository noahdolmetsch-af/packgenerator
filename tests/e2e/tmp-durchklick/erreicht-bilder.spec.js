// LOCAL ONLY, never committed: pictures of Auswerten tabs with the real backup (private).
import { test } from '@playwright/test';
import { importAndSettle, ready } from '../settle.js';
const OUT = process.env.OUT;
const BACKUP = '/mnt/project-files/private/pack-generator-2026-11-29-1923.json';
test('erreicht bilder', async ({ page, context }, info) => {
  test.setTimeout(8 * 60_000);
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => { localStorage.setItem('lang', 'de'); });
  await page.goto('./#/me/data');
  await ready(page);
  await importAndSettle(page, BACKUP);
  const sizes = info.project.name === 'phone' ? [[390, 844]] : [[1440, 800], [1440, 900]];
  for (const [w, h] of sizes) {
    await page.setViewportSize({ width: w, height: h });
    for (const [name, hash] of [['woche', '#/auswerten/woche'], ['meilensteine', '#/flow/milestones'], ['gipfelbuch', '#/flow/gipfelbuch']]) {
      await page.goto(`./${hash}`);
      await ready(page);
      await page.waitForTimeout(3500);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: `${OUT}/${name}-${w}x${h}.png` });
      const chips = await page.locator('nav.ptabs a').allInnerTexts();
      const sub = await page.locator('nav.psubs a').allInnerTexts();
      console.log('INFO', name, w, JSON.stringify(chips), JSON.stringify(sub));
    }
  }
});
