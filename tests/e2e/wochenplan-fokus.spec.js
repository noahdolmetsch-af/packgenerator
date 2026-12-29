// «Fokus Intervalle / Kraft» as a kind of week (Noah 23.11.2026 «3a»): two more switches in the weekly plan, exclusive with each other,
// kept per week, with Undo; the units change, the hours stay. German, phone + desktop, fictional data only, clock fixed (Tuesday 10 Nov 2026).
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';
import { toTraining, toggleKind, closeKind, undoToast } from './woche-ansicht.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');

async function open(page, context) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date('2026-11-10T09:00:00+01:00'));
  await page.goto('./#/flow/wochenplan');
  await ready(page);
  await page.locator('[data-wochenplan] [data-empty] button').first().click();
  await expect(page.locator('[data-wp-hvalue]')).toHaveText('15 h');
  return errors;
}

test('Wochenplan: the focus intervals marks two bike units, the focus strength gives three gym sessions, never both, with Undo', async ({ page, context }) => {
  const errors = await open(page, context);
  await toTraining(page);
  const gyms = () => page.locator('[data-sug-row][data-unit^="gym"]:not(.quiet)');
  const tagged = () => page.locator('[data-sug-row] .sub', { hasText: T('intervals') });
  const kind = (k) => page.locator(`[data-kind-sheet] [data-wm-mode="${k}"]`);
  await page.locator('[data-wm-open]').click();
  await expect(kind('hit')).toHaveText(T('Focus intervals'));
  await expect(kind('kraft')).toHaveText(T('Focus strength'));
  await closeKind(page);
  await expect(tagged()).toHaveCount(1);
  expect(await gyms().count()).toBe(2);

  await toggleKind(page, 'hit');
  await expect(kind('hit')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-wm-hint="hit"]')).toContainText(T('Two bike units are intervals, the others easy. Small units make room, your hours stay.'));
  await closeKind(page);
  await expect(tagged()).toHaveCount(2);
  await expect(page.locator('[data-ws-done]')).toContainText('von 15 h Ziel'); // the goals stay

  // strength takes intervals away: never both
  await toggleKind(page, 'kraft');
  await expect(kind('kraft')).toHaveAttribute('aria-pressed', 'true');
  await expect(kind('hit')).toHaveAttribute('aria-pressed', 'false');
  await closeKind(page);
  await expect(tagged()).toHaveCount(0);
  expect(await gyms().count()).toBe(3);

  // Undo takes the last switch back (the intervals come back)
  await undoToast(page);
  await expect(page.locator('[data-wm-open]')).toContainText(T('Focus intervals'));
  await expect(tagged()).toHaveCount(2);
  expect(await gyms().count()).toBe(2);

  // kept after a reload; next week has its own switches
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-wm-open]')).toContainText(T('Focus intervals'));
  await page.getByRole('button', { name: T('Week after') }).click();
  await expect(page.locator('[data-wm-open]')).toContainText(T('Normal'));
  expect(errors).toEqual([]);
});

test('Wochenplan: in a ski tour week the focus does not apply and the page says so', async ({ page, context }) => {
  const errors = await open(page, context);
  await toTraining(page);
  await toggleKind(page, 'kraft');
  await toggleKind(page, 'ski');
  await expect(page.locator('[data-wp-focus-ski]')).toHaveText(T('In a ski tour week the focus does not apply.'));
  await closeKind(page);
  await expect(page.locator('[data-sug-row][data-unit^="gym"]:not(.quiet)')).toHaveCount(2);
  expect(errors).toEqual([]);
});
