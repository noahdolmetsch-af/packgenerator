// LOCAL ONLY, never committed: pictures of «Alltag» with the real backup (private).
import { test } from '@playwright/test';
import { importAndSettle, ready } from '../settle.js';
const OUT = process.env.OUT;
const AFTER = process.env.PHASE === 'nachher';
const FRAME = 'outline:3px solid #d6006f !important;outline-offset:4px;border-radius:8px;';
const BACKUP = '/mnt/project-files/private/pack-generator-2026-11-29-1923.json';
test('alltag bilder', async ({ page, context }, info) => {
  test.setTimeout(8 * 60_000);
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(process.env.NOW || '2026-11-30T10:00:00+01:00') });
  await page.goto('./#/me/data');
  await ready(page);
  await importAndSettle(page, BACKUP);
  const sizes = info.project.name === 'phone' ? [[390, 844]] : [[1440, 800], [1440, 900]];
  for (const [w, h] of sizes) {
    await page.setViewportSize({ width: w, height: h });
    if (AFTER) {
      await page.goto('./#/flow/edit/act-mv3pdnk7?from=activity');
      await ready(page);
      await page.waitForTimeout(1500);
      await page.locator('#ed-ring ~ * button, [aria-labelledby="ed-ring"] button').filter({ hasText: 'Alltag' }).first().scrollIntoViewIfNeeded().catch(() => {});
      await page.screenshot({ path: `${OUT}/editor-${w}x${h}.png` });
      await page.locator('[aria-labelledby="ed-ring"] button').filter({ hasText: 'Alltag' }).first().click();
      await page.waitForTimeout(400);
      await page.evaluate((f) => { for (const b of document.querySelectorAll('[aria-labelledby="ed-ring"] button')) if (b.textContent.trim() === 'Alltag') b.style.cssText += f; }, FRAME);
      await page.screenshot({ path: `${OUT}/editor-alltag-${w}x${h}.png` });
      const save = page.locator('button', { hasText: /^(Fertig|Speichern)$/ }).first();
      if (await save.count()) await save.click();
      await page.waitForTimeout(800);
    }
    await page.goto('./#/');
    await ready(page);
    await page.waitForTimeout(3500);
    const g = page.locator('[data-gk-groups]').first();
    await g.scrollIntoViewIfNeeded().catch(() => {});
    await page.evaluate(() => { const el = document.querySelector('[data-gk-when]'); if (el) el.scrollIntoView({ block: 'start' }); window.scrollBy(0, -90); });
    await page.waitForTimeout(500);
    if (AFTER) await page.evaluate((f) => { const el = document.querySelector('[data-gk-group="everyday"]'); if (el) el.style.cssText += f; }, FRAME);
    console.log(w, await page.locator('[data-gk-groups]').innerText().catch(() => '(keine Gruppen)'));
    await page.screenshot({ path: `${OUT}/gestern-${w}x${h}.png` });
  }
});
