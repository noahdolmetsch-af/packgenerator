// V4b2 (Noah 22.11.2026 «1a»), «Eine Wochenansicht» (Noah 29.11.2026 «1-5a», 2a): the button «Art: Normal ▾» on top of Training › Woche opens the
// kinds of the week (lighter, harder, focus, ski tour, rain) and «Stunden nur diese Woche». A week is lighter or harder, never both.
// German, phone + desktop, fictional data only, clock fixed (Tuesday 10 Nov 2026).
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');

async function open(page, context, hash) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date('2026-11-10T09:00:00+01:00'));
  await page.goto(hash);
  await ready(page);
  return errors;
}

test('Training: without a weekly plan the bar offers the way to the plan and the older suggestion stays', async ({ page, context }) => {
  const errors = await open(page, context, './#/flow/training');
  const row = page.locator('[data-week-modes]');
  await expect(row.locator('[data-wm-open]')).toHaveCount(0);
  await expect(row.locator('[data-wm-plan]')).toHaveAttribute('href', '#/flow/wochenplan');
  await expect(row.locator('[data-wm-adjust]')).toHaveAttribute('href', '#/flow/wochenplan');
  await expect(row.locator('a.btn')).toHaveCount(1); // one button, not «Set up» and «Adjust» side by side (Impeccable Training 01.01.2027 N5)
  await expect(page.locator('[data-suggest-open]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Training: «Härter» and «Leichter» switch the week, never both, and the plan page shows the same hours', async ({ page, context }) => {
  const errors = await open(page, context, './#/flow/wochenplan');
  await page.locator('[data-wochenplan] [data-empty] button').first().click();
  await expect(page.locator('[data-wp-hvalue]')).toHaveText('15 h');
  await page.goto('./#/flow/training');
  await ready(page);
  const row = page.locator('[data-week-modes]');
  await expect(row.locator('[data-wm-open]')).toContainText(T('Normal'));
  await expect(page.locator('[data-suggest]')).toHaveCount(0); // with a weekly plan the older suggestion is not shown
  await row.locator('[data-wm-open]').click();
  const sheet = page.locator('[data-kind-sheet]');
  await expect(sheet.locator('[data-wm-mode]')).toHaveCount(6);
  await expect(sheet.locator('[data-wm-mode="hard"]')).toHaveAttribute('aria-pressed', 'false');
  await sheet.locator('[data-wm-mode="hard"]').click();
  await expect(sheet.locator('[data-wm-mode="hard"]')).toHaveAttribute('aria-pressed', 'true');
  await sheet.locator('[data-wm-mode="light"]').click();
  await expect(sheet.locator('[data-wm-mode="light"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(sheet.locator('[data-wm-mode="hard"]')).toHaveAttribute('aria-pressed', 'false');
  await sheet.locator('[data-wm-mode="hard"]').click();
  await expect(sheet.locator('[data-wm-mode="hard"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(sheet.locator('[data-wm-mode="light"]')).toHaveAttribute('aria-pressed', 'false');
  await sheet.getByRole('button', { name: T('Done|sheet') }).click();
  await expect(row.locator('[data-wm-open]')).toContainText(T('Harder week'));
  // the plan page shows a harder week: 120 percent of 15 h
  await page.goto('./#/flow/wochenplan');
  await ready(page);
  await expect(page.locator('[data-wp-hint]')).toContainText('18');
  // a tap again takes it back
  await page.goto('./#/flow/training');
  await ready(page);
  await row.locator('[data-wm-open]').click();
  await sheet.locator('[data-wm-mode="hard"]').click();
  await expect(sheet.locator('[data-wm-mode="hard"]')).toHaveAttribute('aria-pressed', 'false');
  expect(errors).toEqual([]);
});

test('Training: «Stunden nur diese Woche» replaces lighter and harder for this week, the goal of the other weeks stays', async ({ page, context }) => {
  const errors = await open(page, context, './#/flow/wochenplan');
  await page.locator('[data-wochenplan] [data-empty] button').first().click();
  await expect(page.locator('[data-wp-hvalue]')).toHaveText('15 h');
  await page.goto('./#/flow/training');
  await ready(page);
  await expect(page.locator('[data-ws-done]')).toContainText('von 15 h Ziel');
  await page.locator('[data-wm-open]').click();
  const sheet = page.locator('[data-kind-sheet]');
  await expect(sheet.locator('[data-wm-hvalue]')).toHaveText('–');
  for (let n = 0; n < 7; n++) await sheet.locator('[data-wm-hdec]').click(); // from the goal (15) down to 8
  await expect(sheet.locator('[data-wm-hvalue]')).toHaveText('8 h');
  await expect(sheet.locator('[data-wm-mode="light"]')).toBeDisabled();
  await expect(sheet.locator('[data-wm-mode="hard"]')).toBeDisabled();
  await sheet.getByRole('button', { name: T('Done|sheet') }).click();
  await expect(page.locator('[data-ws-done]')).toContainText('von 8 h Ziel');
  await expect(page.locator('[data-wm-open]')).toContainText('8 h');
  // kept after a reload, and on the plan page the hint says it is for this week only
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-ws-done]')).toContainText('von 8 h Ziel');
  await page.goto('./#/flow/wochenplan');
  await ready(page);
  await expect(page.locator('[data-wp-hvalue]')).toHaveText('15 h'); // the goal of the plan stays
  await expect(page.locator('[data-wp-hint]')).toContainText('8');
  // «Zurück zum Ziel» ends it
  await page.goto('./#/flow/training');
  await ready(page);
  await page.locator('[data-wm-open]').click();
  await sheet.locator('[data-wm-hreset]').click();
  await expect(sheet.locator('[data-wm-hvalue]')).toHaveText('–');
  await sheet.getByRole('button', { name: T('Done|sheet') }).click();
  await expect(page.locator('[data-ws-done]')).toContainText('von 15 h Ziel');
  expect(errors).toEqual([]);
});
