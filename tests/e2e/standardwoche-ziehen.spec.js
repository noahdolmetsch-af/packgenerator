// «Standardwoche» on a phone (Noah 30.11.2026 «fortfahren», the finding of the live check of 29.11.): in the list of the standard week a place is
// pressed and held for about half a second and then pulled onto the row of another day (the shared pull block, src/lib/ui/timedrag.js), with
// «Undo» in the line above. A short swipe on a place still scrolls the page and a tap still opens the window of the place.
// German, fictional data only, clock fixed (Tuesday 10 Nov 2026). The computer has the grid with its own pulling (wochenplan-standardwoche.spec.js).
// Bereich: Training, Woche und Challenge
import { test, expect } from '@playwright/test';
import { ready } from './settle.js';

async function open(page, context) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date('2026-11-10T09:00:00+01:00'));
  await page.goto('./#/flow/wochenplan');
  await ready(page);
  await page.locator('[data-wochenplan] [data-empty] button').first().click();
  await expect(page.locator('[data-wp-hvalue]')).toHaveText('15 Std');
  await page.locator('[data-wochenplan] button', { hasText: 'Standardwoche' }).first().click();
  await expect(page.locator('[data-sw-list]')).toBeVisible();
  return errors;
}

/** Press-hold-move with a finger (touch events through the browser's own protocol). */
async function pull(page, place, from, to) {
  const cdp = await page.context().newCDPSession(page);
  const pt = (p) => [{ x: p.x, y: p.y }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(from) });
  await expect(place).toHaveClass(/td-lift/); // the hold: the place lifts
  for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt({ x: from.x + ((to.x - from.x) * i) / 8, y: from.y + ((to.y - from.y) * i) / 8 }) });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}
const mid = (b) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 });

test('Standardwoche phone: a place is pressed, held and pulled onto another day, Undo takes it back', async ({ page, context }) => {
  test.skip((page.viewportSize()?.width ?? 0) >= 900, 'the list with pressing and pulling is for the phone; the computer has the grid');
  const errors = await open(page, context);
  const list = page.locator('[data-sw-list]');
  const place = list.locator('[data-sw-entry="tennis@1"]'); // Tuesday 10:00, fixed
  await place.evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await page.evaluate(() => window.scrollBy(0, -140)); // the header must not cover it
  const a = await place.boundingBox();
  const row = await list.locator('[data-sw-day-row="2"] .dn').boundingBox(); // the name of Wednesday
  expect(row.y + row.height).toBeLessThan(page.viewportSize().height - 90); // both on the screen (the bar at the bottom takes about 90)
  await pull(page, place, mid(a), mid(row));
  await expect(list.locator('[data-sw-day-row="2"] [data-sw-entry="tennis@2"]')).toBeVisible();
  await expect(list.locator('[data-sw-entry="tennis@1"]')).toHaveCount(0);
  await expect(page.locator('[data-wp-msg]')).toContainText('Mittwoch');
  await expect(page.locator('[data-sw-sheet]')).toHaveCount(0); // the pull did not open the window
  await page.locator('[data-wp-undo]').click();
  await expect(list.locator('[data-sw-day-row="1"] [data-sw-entry="tennis@1"]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Standardwoche phone: a tap still opens the window of the place', async ({ page, context }) => {
  test.skip((page.viewportSize()?.width ?? 0) >= 900, 'the list is for the phone');
  const errors = await open(page, context);
  const place = page.locator('[data-sw-list] [data-sw-entry="tennis@1"]');
  await place.scrollIntoViewIfNeeded();
  await place.tap();
  await expect(page.locator('[data-sw-sheet]')).toBeVisible();
  expect(errors).toEqual([]);
});
