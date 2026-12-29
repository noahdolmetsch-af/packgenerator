// «Wochenplan» Teil 4 (Noah 09.11.2026): fixed days with a wish time, moving a unit, «Warum hier?», and a conflict that offers
// two ways (the fix, or leave it). German, phone + desktop, fictional data only, clock fixed (Tuesday 10 Nov 2026).
// WOCHENPLAN_SHOTS=<dir> saves screenshots.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';
import { toTraining, openMenu, closeMenu, moveUnit, undoToast, dayRow } from './woche-ansicht.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');
const SHOTS = process.env.WOCHENPLAN_SHOTS || '';

async function shot(page, info, name) {
  if (!SHOTS) return;
  const w = info.project.name === 'phone' ? 390 : 1440;
  await page.evaluate(() => window.scrollTo(0, 0));
  const vp = page.viewportSize();
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.setViewportSize({ width: vp.width, height: Math.max(vp.height, h) });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${SHOTS}/${name}-${w}.png`, fullPage: true });
  await page.setViewportSize(vp);
}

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

test('Wochenplan: fixed days and the wish time change the week, and Undo takes them back', async ({ page, context }, info) => {
  const errors = await open(page, context);
  const root = page.locator('[data-wochenplan]');
  // since 26.11.2026 the fixed days and times are the places of the «Standard week» (the card «Units per week» only counts)
  await root.locator('button', { hasText: T('Standard week') }).first().click();
  const std = root.locator('[data-sw]');
  // the basic plan has tennis fixed on Tuesday, Thursday, Saturday
  for (const d of [1, 3, 5]) await expect(std.locator(`[data-sw-entry="tennis@${d}"]`)).toHaveAttribute('data-sw-kind-of', 'fix');
  await expect(std.locator('[data-sw-entry="tennis@2"]')).toHaveCount(0);
  await shot(page, info, 'fixtage');
  // Wednesday becomes a fixed tennis day: a fourth unit, at its usual time
  await std.locator('[data-sw-add="2"]').first().click();
  const sheet = page.locator('[data-sw-sheet]');
  await sheet.locator('[data-sw-type="tennis"]').click();
  await sheet.locator('[data-sw-kind="fix"]').click();
  await sheet.locator('[data-sw-save]').click();
  await expect(std.locator('[data-sw-entry="tennis@2"]')).toHaveAttribute('data-sw-kind-of', 'fix');
  await expect(root.locator('[data-wp-count="tennis"]')).toHaveText('4');
  await expect(root.locator('[data-wp-msg]')).toContainText(T('{what} is fixed on {day} at {time}.').replace('{what}', T('Tennis')).replace('{day}', 'Mittwoch').split('{time}')[0]);
  await root.locator('[data-wp-undo]').click();
  await expect(root.locator('[data-wp-count="tennis"]')).toHaveText('3');
  await expect(std.locator('[data-sw-entry="tennis@2"]')).toHaveCount(0);
  // the wish time of the Tuesday unit
  await std.locator('[data-sw-entry="tennis@1"]').click();
  await sheet.locator('[data-sw-time]').selectOption('17:30');
  await sheet.locator('[data-sw-save]').click();
  // the week stands in Training › Woche
  await toTraining(page);
  await expect(page.locator('[data-sug-row][data-unit="tennis@1"] .tm')).toHaveText('17:30');
  // saved: after a reload the same
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-sug-row][data-unit="tennis@1"] .tm')).toHaveText('17:30');
  expect(errors).toEqual([]);
});

test('Wochenplan: move a unit, the week plans anew, Undo and «Back to the suggestion»', async ({ page, context }, info) => {
  const errors = await open(page, context);
  await toTraining(page);
  const sheet = await openMenu(page, 'tennis@1');
  await sheet.locator('[data-wp-move-btn="tennis@1"]').click();
  await expect(sheet.locator('[data-wp-move="tennis@1"]')).toBeVisible();
  await shot(page, info, 'verschieben');
  await sheet.locator('[data-wp-move-day="tennis@1"]').selectOption('4');
  await closeMenu(page);
  const row = () => page.locator('[data-sug-row][data-unit="tennis@1"]');
  await expect(dayRow(page, 4, '2026-11-09').locator('[data-unit="tennis@1"]')).toBeVisible();
  await expect(row().locator('.sub')).toContainText(T('moved'));
  await expect(page.getByText(/Verschoben: /).first()).toBeVisible();
  // kept after a reload
  await page.reload();
  await ready(page);
  await expect(dayRow(page, 4, '2026-11-09').locator('[data-unit="tennis@1"]')).toBeVisible();
  // Undo puts it back (the page was reloaded: the new time, then Undo)
  await moveUnit(page, 'tennis@1', { time: '18:00' });
  await expect(row().locator('.tm')).toHaveText('18:00');
  await undoToast(page);
  await expect(row().locator('.tm')).not.toHaveText('18:00');
  await expect(dayRow(page, 4, '2026-11-09').locator('[data-unit="tennis@1"]')).toBeVisible();
  // back on the suggestion: Tuesday again, no «moved»
  await openMenu(page, 'tennis@1');
  await page.locator('[data-wp-unmove="tennis@1"]').click();
  await expect(dayRow(page, 1, '2026-11-09').locator('[data-unit="tennis@1"]')).toBeVisible();
  await expect(row().locator('.sub')).toContainText(T('Fixed slot'));
  expect(errors).toEqual([]);
});

test('Wochenplan: «Why here?» says the reason, and next week can be moved', async ({ page, context }, info) => {
  const errors = await open(page, context);
  await toTraining(page);
  await openMenu(page, 'tennis@1');
  await expect(page.locator('[data-wp-why="tennis@1"]')).toHaveText(T('A fixed day you chose.'));
  await closeMenu(page);
  // a free unit: its reason starts «Here, because …» or says the best free place
  await openMenu(page, 'bikeOut#1');
  await expect(page.locator('[data-wp-why="bikeOut#1"]')).toHaveText(/Hier, weil|Der beste freie Platz|Intervalle hier/);
  await shot(page, info, 'warum-hier');
  await closeMenu(page);
  // meditation and stretching have no «⋯» button
  await expect(page.locator('[data-sug-row][data-unit^="med@"] [data-wp-menu]')).toHaveCount(0);
  // next week
  await page.getByRole('button', { name: T('Week after') }).click();
  await expect(page.locator('[data-wp-menu="tennis@1"]')).toBeVisible();
  // the other season shows an example week on the plan page and says so
  await page.goto('./#/flow/wochenplan');
  await ready(page);
  const root = page.locator('[data-wochenplan]');
  await root.locator('button, [role="radio"]', { hasText: T('Summer') }).first().click();
  await expect(root.locator('.hint', { hasText: T('This is the plan for the {season} season, shown with an example week.').split('{season}')[0] })).toBeVisible();
  expect(errors).toEqual([]);
});

test('Wochenplan: a conflict offers two ways, the fix or leave it', async ({ page, context }, info) => {
  const errors = await open(page, context);
  // tennis on Tuesday moved onto the yoga of Monday 9:30: they overlap (the move is made in Training › Woche, the warning stands on the plan page)
  await toTraining(page);
  await moveUnit(page, 'tennis@1', { day: 0, time: '09:30' });
  await page.goto('./#/flow/wochenplan');
  await ready(page);
  const root = page.locator('[data-wochenplan]');
  const warn = root.locator('[data-wp-warning="overlap"]').first();
  await expect(warn).toBeVisible();
  await expect(warn).toContainText(T('You have the choice:'));
  await shot(page, info, 'konflikt');
  // way 1: the moved unit goes back on the suggestion
  await warn.locator('[data-wp-way]').click();
  await expect(root.locator('[data-wp-warning="overlap"]')).toHaveCount(0);
  await toTraining(page);
  await expect(dayRow(page, 1, '2026-11-09').locator('[data-unit="tennis@1"]')).toBeVisible();
  // way 2: move it again and leave the conflict as it is
  await moveUnit(page, 'tennis@1', { day: 0, time: '09:30' });
  await page.goto('./#/flow/wochenplan');
  await ready(page);
  const again = root.locator('[data-wp-warning="overlap"]').first();
  await again.locator('[data-wp-leave]').click();
  await expect(again).toContainText(T('left as is'));
  await expect(again.locator('[data-wp-way]')).toHaveCount(0);
  // nothing was changed by leaving it
  await toTraining(page);
  await expect(dayRow(page, 0, '2026-11-09').locator('[data-unit="tennis@1"]')).toBeVisible();
  expect(errors).toEqual([]);
});
