// LOCAL ONLY, never committed: pictures of «Alle Auswertungen» with the real backup (private).
import { test } from '@playwright/test';
import { importAndSettle, ready } from '../settle.js';
const OUT = process.env.OUT;
const AFTER = process.env.PHASE === 'nachher';
const FRAME = 'outline:3px solid #d6006f !important;outline-offset:4px;border-radius:8px;';
const frame = (page, sel) => AFTER ? page.evaluate(([q, f]) => { const el = document.querySelector(q); if (el) el.style.cssText += f; }, [sel, FRAME]) : null;
const BACKUP = '/mnt/project-files/private/pack-generator-2026-11-29-1923.json';
test('alle bilder', async ({ page, context }, info) => {
  test.setTimeout(8 * 60_000);
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/me/data');
  await ready(page);
  await importAndSettle(page, BACKUP);
  const sizes = info.project.name === 'phone' ? [[390, 844]] : [[1440, 800], [1440, 900]];
  for (const [w, h] of sizes) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto('./#/auswerten');
    await ready(page);
    await page.waitForTimeout(3500);
    await page.evaluate(() => window.scrollTo(0, 0));
    await frame(page, '[data-card-line="au:alle"]');
    await page.screenshot({ path: `${OUT}/heute-zu-${w}x${h}.png` });
    const line = page.locator('[data-card-line="au:alle"]');
    if (await line.count()) {
      await line.click();
      await page.waitForTimeout(800);
      await frame(page, '[data-alle-bereiche]');
      await page.screenshot({ path: `${OUT}/heute-offen-${w}x${h}.png` });
      await page.locator('[data-card-fold="au:alle"]').click().catch(() => {});
    }
    await page.goto('./#/flow/form');
    await ready(page);
    await page.waitForTimeout(3000);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(600);
    await frame(page, '[data-alle-auswertungen]');
    await page.screenshot({ path: `${OUT}/form-ende-${w}x${h}.png` });
    await page.goto('./#/flow/act/meditation/log');
    await ready(page);
    await page.waitForTimeout(3000);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(600);
    await frame(page, '[data-mehr-auswerten]');
    await page.screenshot({ path: `${OUT}/protokoll-ende-${w}x${h}.png` });
  }
});
