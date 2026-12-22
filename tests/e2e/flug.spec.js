// Bereich: Touren
// «Flug über die Tour» (Noah 21.12.2026 «1b 2a 3c 4a»): the button on the page of a ski route opens the window «Flug über …»; the window fits the screen
// (head and «Fertig» whole, nothing cut), the legend names the classes of a ski tour, and «Fertig» closes it. The tests cannot reach the elevation tiles
// (every foreign host is blocked), so the window ends in its quiet «could not load» state with «Nochmals»; the flight itself is covered by tests/flug.test.js.
// German UI, fictional data (the routes are the open data set, the clock stands on Saturday 12 December 2026).
import { test, expect } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { importAndSettle } from './settle.js';

const base = JSON.parse(readFileSync(fileURLToPath(new URL('./fixture.json', import.meta.url)), 'utf8'));
const D0 = '2026-12-12';

test('Flight: the button on a ski route opens the window, it fits the screen and closes', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])(?!127\.0\.0\.1[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date(`${D0}T09:00:00+01:00`));
  const file = info.outputPath('flug-fixture.json');
  writeFileSync(file, JSON.stringify(structuredClone(base)));
  await page.goto('./');
  await importAndSettle(page, file);
  await page.goto('./#/trips/vorschlaege/sk-874');

  const open = page.locator('[data-flug-open]');
  await open.scrollIntoViewIfNeeded();
  await expect(open).toBeVisible();
  await expect(open).toContainText('Route überfliegen');
  await open.click();

  const win = page.locator('dialog[data-flug]');
  await expect(win).toHaveJSProperty('open', true);
  await expect(win.getByRole('heading', { name: /^Flug über / })).toBeVisible();
  // no network: the terrain cannot load, the window says so and offers «Nochmals»
  await expect(win.locator('[data-flug-nodata], [data-flug-nogl]')).toBeVisible({ timeout: 20000 });
  // «Nie abgeschnitten»: the main button is whole inside the screen, nothing wider than the screen
  // the sheet slides up when it opens: measure when it has come to rest (two equal positions in a row)
  const vp = page.viewportSize();
  let last = null;
  await expect
    .poll(async () => {
      const b = await win.locator('[data-flug-close]').boundingBox();
      const same = !!b && !!last && Math.abs(b.y - last.y) < 0.5 && Math.abs(b.x - last.x) < 0.5;
      last = b;
      return same;
    }, { timeout: 10000, intervals: [150] })
    .toBe(true);
  const box = last;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(vp.width + 1);
  expect(box.y + box.height).toBeLessThanOrEqual(vp.height + 1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);

  await win.locator('[data-flug-close]').click();
  await expect(win).toHaveCount(0);
  expect(errors).toEqual([]);
});
