// V4b2 (Noah 22.11.2026 «2a»): the card «Dein Stand» on Training › Woche: quiet lines with a tap to Auswerten; no data, no card.
// German, phone + desktop, fictional data only, clock fixed (Tuesday 10 Nov 2026).
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');

test('Training: «Dein Stand» stands once there is something to say, and leads to Auswerten', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date('2026-11-10T09:00:00+01:00'));
  await page.goto('./#/flow/training');
  await ready(page);
  await expect(page.locator('[data-section="stand"]')).toHaveCount(0); // nothing to say yet
  // «Eine Wochenansicht» (29.11.2026): the training goal stands behind «Details» of the card «Diese Woche»
  await page.locator('[data-ws-details]').click();
  await page.getByRole('button', { name: T('Set a goal') }).click();
  await page.locator('[data-goal-hours]').fill('8');
  await page.getByRole('button', { name: T('Save'), exact: true }).first().click();
  // the hours of the week and the race stand once, in the card «Diese Woche»; «Dein Stand» keeps readiness and resting pulse
  await expect(page.locator('[data-section="week-status"] [data-ws-done]')).toContainText('von 8 h Ziel');
  await expect(page.locator('[data-section="stand"]')).toHaveCount(0);
  await page.getByRole('link', { name: T('Week in review') }).first().click();
  await expect(page).toHaveURL(/#\/auswerten\/woche/);
  expect(errors).toEqual([]);
});
