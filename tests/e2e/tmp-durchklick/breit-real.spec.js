// LOCAL ONLY, never committed: private legibility check at 1120 px with the real backup (never shared).
import { test } from '@playwright/test';
import { importAndSettle, ready } from '../settle.js';
const OUT = process.env.OUT;
const BACKUP = '/mnt/project-files/private/backups/pack-generator-2026-12-01.json';
test('breit real', async ({ page, context }) => {
  test.setTimeout(8 * 60_000);
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/me/data');
  await ready(page);
  await importAndSettle(page, BACKUP);
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const [name, hash] of [['heute', '#/auswerten'], ['woche', '#/auswerten/woche'], ['verlauf', '#/auswerten/verlauf'], ['erreicht', '#/auswerten/erreicht']]) {
    await page.goto('./' + hash);
    await ready(page);
    await page.waitForTimeout(5000);
    await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
  }
});
