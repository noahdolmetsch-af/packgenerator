// LOCAL ONLY, never committed: pictures of Auswerten > Woche with the real backup (private).
import { test } from '@playwright/test';
import { importAndSettle, ready } from '../settle.js';
const OUT = process.env.OUT;
const BACKUP = '/mnt/project-files/private/pack-generator-2026-11-29-1923.json';
test('woche bilder', async ({ page, context }, info) => {
  test.setTimeout(8 * 60_000);
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/me/data');
  await ready(page);
  await importAndSettle(page, BACKUP);
  const sizes = info.project.name === 'phone' ? [[390, 844]] : [[1440, 800], [1440, 900]];
  for (const [w, h] of sizes) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto('./#/auswerten/woche');
    await ready(page);
    await page.waitForTimeout(5000);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: `${OUT}/woche-oben-${w}x${h}.png` });
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    console.log('HOEHE', w, h, total);
    // one screen further down
    const first = page.locator('[data-card-line]').first();
    if (await first.count()) await first.evaluate((e) => e.scrollIntoView({ block: 'center' }));
    else await page.evaluate((hh) => window.scrollTo(0, hh * 0.9), h);
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${OUT}/woche-zeilen-${w}x${h}.png` });
    // after: open one line
    const line = page.locator('[data-card-line="wo:verlauf"]');
    if (await line.count()) {
      await line.click();
      await page.waitForTimeout(1500);
      await page.locator('[data-haken-verlauf]').first().scrollIntoViewIfNeeded();
      await page.waitForTimeout(600);
      await page.screenshot({ path: `${OUT}/woche-offen-${w}x${h}.png` });
      await page.locator('[data-card-fold="wo:verlauf"]').click().catch(() => {});
    }
  }
});
