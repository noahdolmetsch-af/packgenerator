// «Wochenplan» Teil 5 (Noah 09.11.2026), «Eine Wochenansicht» (29.11.2026): the week star, «Let go», and a lighter / ski tour / rainy week, all in Training › Woche.
// German, phone + desktop, fictional data only, clock fixed (Tuesday 10 Nov 2026). WOCHENPLAN_SHOTS=<dir> saves screenshots.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';
import { countMain, mainRows, rowOf, openMenu, closeMenu, toggleKind, closeKind, toTraining } from './woche-ansicht.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');
const fill = (en, vars) => Object.entries(vars).reduce((s, [k, v]) => s.replace(`{${k}}`, v), T(en));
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
  await toTraining(page);
  return errors;
}
// «Plan zuerst» (T4): a tick opens the short sheet; these tests count units, so each one is ticked «Nur im Plan» (no history entry, no page change)
async function tickUnit(page, i) {
  await mainRows(page).nth(i).locator('input.tick').click();
  const sheet = page.locator('[data-unit-sheet]');
  // the rest day ticks at once, without the sheet
  const shown = await sheet.waitFor({ state: 'visible', timeout: 1500 }).then(() => true, () => false);
  if (!shown) return;
  const still = () => sheet.evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished.catch(() => {}))));
  await still(); // the sheet slides in: click when it stands
  const only = sheet.getByRole('button', { name: T('Only in the plan') });
  if (await only.count()) await only.click();
  await still();
  await sheet.locator('[data-unit-save]').click();
  await expect(sheet).toBeHidden();
}
// «a of b» counts the units that count: «let go» ones are out
const ticked = (a, b) => fill('{done} of {planned} planned sessions', { done: a, planned: b }); // «x von y geplanten Einheiten» (Noah «a» 14.12.2026)

test('Wochenplan: the week star comes when every unit is ticked, and counts in Meilensteine', async ({ page, context }, info) => {
  const errors = await open(page, context);
  const total = await countMain(page);
  expect(total).toBeGreaterThan(5);
  await expect(page.locator('[data-ws-ticked]')).toHaveText(ticked(0, total));
  for (let i = 0; i < total; i++) {
    await tickUnit(page, i);
    await expect(page.locator('[data-ws-ticked]')).toHaveText(ticked(i + 1, total));
  }
  await expect(page.locator('[data-wp-star]')).toContainText(T('Week star reached.'));
  await shot(page, info, 'wochenstern');
  // the star counts in Meilensteine (a data milestone of the area «Everyday»)
  await page.locator('[data-wp-to-milestones]').click();
  await expect(page).toHaveURL(/#\/flow\/milestones/);
  await ready(page);
  await expect(page.getByText(T('Weeks with a star')).first()).toBeVisible();
  await shot(page, info, 'meilensteine');
  expect(errors).toEqual([]);
});

test('Wochenplan: let a unit go on purpose, and the star counts without it', async ({ page, context }, info) => {
  const errors = await open(page, context);
  const total = await countMain(page);
  const id = await mainRows(page).first().getAttribute('data-unit');
  await openMenu(page, id);
  await page.locator(`[data-wp-letgo="${id}"]`).click();
  await closeMenu(page);
  await expect(rowOf(page, id)).toHaveClass(/let-go/);
  await expect(rowOf(page, id)).toContainText(T('let go'));
  await expect(page.locator('[data-ws-ticked]')).toHaveText(ticked(0, total - 1));
  await expect(page.locator(`[data-wp-tick="${id}"]`)).toBeDisabled();
  await shot(page, info, 'loslassen');
  for (let i = 1; i < total; i++) await tickUnit(page, i);
  await expect(page.locator('[data-wp-star]')).toBeVisible();
  // counted again: the star is gone
  await openMenu(page, id);
  await expect(page.locator(`[data-wp-letgo="${id}"]`)).toContainText(T('Count it again'));
  await page.locator(`[data-wp-letgo="${id}"]`).click();
  await closeMenu(page);
  await expect(page.locator('[data-wp-star]')).toHaveCount(0);
  await expect(page.locator('[data-ws-ticked]')).toHaveText(ticked(total - 1, total));
  // kept after a reload
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-ws-ticked]')).toHaveText(ticked(total - 1, total));
  expect(errors).toEqual([]);
});

test('Wochenplan: a lighter week, a ski tour week and a rainy week, each with Undo', async ({ page, context }, info) => {
  const errors = await open(page, context);
  const total = await countMain(page);
  const undo = () => page.getByRole('button', { name: 'Rückgängig' }).first().click();
  // lighter: 60 percent of 15 hours = 9 hours, fewer units, the plan says so
  await toggleKind(page, 'light');
  await expect(page.locator('[data-kind-sheet] [data-wm-mode="light"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-kind-sheet] [data-wm-hint="light"]')).toContainText('60');
  await closeKind(page);
  await expect.poll(() => mainRows(page).count()).toBeLessThan(total);
  await expect(page.locator('[data-ws-done]')).toContainText('von 9 h Ziel'); // this week only: 60 percent of 15 hours
  await shot(page, info, 'leichter');
  await undo();
  await expect(page.locator('[data-wm-open]')).toContainText(T('Normal'));
  await expect.poll(() => mainRows(page).count()).toBe(total);
  // ski tour: the tour is there, cycling and running are replaced
  await toggleKind(page, 'ski');
  await closeKind(page);
  await expect(page.locator('[data-sug-row][data-unit^="ski"]').first()).toBeVisible();
  await expect(page.locator('[data-sug-row][data-unit^="bikeOut"]')).toHaveCount(0);
  await expect(page.locator('[data-sug-row][data-unit^="runOut"]')).toHaveCount(0);
  await shot(page, info, 'skitour');
  await toggleKind(page, 'ski');
  await closeKind(page);
  await expect(page.locator('[data-sug-row][data-unit^="bikeOut"]')).toHaveCount(1);
  // rainy: the outdoor ride moves indoors
  await toggleKind(page, 'rain');
  await closeKind(page);
  await expect(page.locator('[data-sug-row][data-unit="bikeOut#1"] .cn')).toContainText(T('Bike indoors'));
  // kept after a reload, and next week has its own switches
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-wm-open]')).toContainText(T('Rainy week'));
  await page.getByRole('button', { name: T('Week after') }).click();
  await expect(page.locator('[data-wm-open]')).toContainText(T('Normal'));
  expect(errors).toEqual([]);
});
