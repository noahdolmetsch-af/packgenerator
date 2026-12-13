// LOCAL ONLY, never committed: pictures with the real backup (private).
import { test } from '@playwright/test';
import { importAndSettle, ready } from '../settle.js';
const OUT = process.env.OUT;
const BACKUP = '/mnt/project-files/private/pack-generator-2026-11-29-1923.json';
test('zl pictures', async ({ page, context }, info) => {
  test.setTimeout(10 * 60_000);
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/me/data');
  await ready(page);
  await importAndSettle(page, BACKUP);
  const sizes = [[390, 844], [1440, 800], [1440, 900]];
  for (const [w, h] of sizes) {
    await page.setViewportSize({ width: w, height: h });
    for (const [nm, hash] of [['aktiv', '#/flow'], ['heute', '#/']]) {
      await page.goto(`./${hash}`);
      await ready(page);
      await page.waitForTimeout(4000);
      await page.getByRole('button', { name: 'Heute nicht' }).first().click({ timeout: 1500 }).catch(() => {});
      const sel = nm === 'aktiv' ? '[data-fitbit-zaehlen]' : '[data-zaehlen-zeile]';
      const el = page.locator(sel).first();
      await el.waitFor({ state: 'attached', timeout: 12000 }).catch(() => {});
      if (await el.count()) { await el.evaluate((e) => e.scrollIntoView({ block: 'start' })); await page.evaluate(() => window.scrollBy(0, -90)); }
      await page.waitForTimeout(800);
      await page.screenshot({ path: `${OUT}/${nm}-${w}x${h}.png` });
      if (nm === 'aktiv') {
        console.log('KARTE', w, (await el.innerText().catch(() => '(keine Karte)')).replace(/\n+/g, ' | ').slice(0, 700));
        const open = page.locator('[data-fz-open]').first();
        if (await open.count()) {
          await open.click(); await page.waitForTimeout(500);
          await open.evaluate((e) => e.scrollIntoView({ block: 'start' })); await page.evaluate(() => window.scrollBy(0, -90)); await page.waitForTimeout(400);
          await page.screenshot({ path: `${OUT}/aktiv-offen-${w}x${h}.png` });
        }
      }
      if (nm === 'heute') console.log('ZEILE', w, (await el.innerText().catch(() => '(keine Zeile)')).replace(/\n+/g, ' '));
    }
  }
});
