// «Eine Wochenansicht» (Noah 29.11.2026): helpers for the tests that look at the week in Training › Woche (the plan page only sets the plan)
import { expect } from '@playwright/test';
import { ready } from './settle.js';

/** All rows of the units of the weekly plan (the small meditation and stretching rows have the class «quiet»). */
export const unitRows = (page) => page.locator('[data-section="week-plan"] [data-sug-row]');
export const mainRows = (page) => page.locator('[data-section="week-plan"] [data-sug-row]:not(.quiet)');
export const rowOf = (page, id) => page.locator(`[data-section="week-plan"] [data-sug-row][data-unit="${id}"]`);

/**
 * Impeccable Training 29.12.2026 (F2): on a phone the days before today are ONE folded row; a test that counts or ticks the units of those days opens it first.
 * Does nothing on a computer or when no day is over.
 */
export async function openPast(page) {
  if ((page.viewportSize()?.width ?? 1440) >= 720) return;
  await page.locator('[data-section="week-plan"]').waitFor({ timeout: 4000 }).catch(() => {});
  const toggle = page.locator('[data-past-toggle]');
  if ((await toggle.count()) && (await toggle.getAttribute('aria-expanded')) !== 'true') await toggle.click();
}

/** Training › Woche (on a phone with the days before today open). */
export async function toTraining(page, hash = './#/flow/training') {
  await page.goto(hash);
  await ready(page);
  await openPast(page);
}

/** The «⋯» window of a unit. */
export async function openMenu(page, id) {
  await page.locator(`[data-wp-menu="${id}"]`).click();
  const sheet = page.locator(`[data-unit-menu="${id}"]`);
  await expect(sheet).toBeVisible();
  return sheet;
}
/**
 * Closes a window of this page with its main button and waits until it is really gone: out of the DOM and with its step out of the history
 * (backclose.js steps back a moment after). A next address or a reload before that is undone by the step (the page stood on Training again,
 * the reload was aborted), and a count of the window read right after would still see the closing one.
 */
async function closeWindow(page, sheet) {
  await page.locator(`${sheet} .vd-foot .btn`).click();
  await expect(page.locator(sheet)).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => history.state?.pgDialog ?? null)).toBeNull();
}
export const closeMenu = (page) => closeWindow(page, '[data-unit-menu]');

/** «Details» of the card «Diese Woche»: opens once. */
export async function openDetails(page) {
  if (!(await page.locator('[data-ws-more]').count())) await page.locator('[data-ws-details]').click();
  await expect(page.locator('[data-ws-more]')).toBeVisible();
}

/** The kind of the week: opens «Art» and switches one kind; the window stays open. */
export async function toggleKind(page, key) {
  if (!(await page.locator('[data-kind-sheet]').count())) await page.locator('[data-wm-open]').click();
  await page.locator(`[data-kind-sheet] [data-wm-mode="${key}"]`).click();
}
export const closeKind = (page) => closeWindow(page, '[data-kind-sheet]');

/** The seven days of the week list and the day (0 = Monday) of a week that starts on `monday` (ISO). */
export const dayRows = (page) => page.locator('[data-section="week-plan"] li[data-day]');
export const dayRow = (page, d, monday = '2026-11-09') => {
  const [y, m, dd] = monday.split('-').map(Number);
  return page.locator(`[data-section="week-plan"] li[data-day="${new Date(Date.UTC(y, m - 1, dd + d)).toISOString().slice(0, 10)}"]`);
};

/** Moves a unit with the «Move» part of its «⋯» window: a day (0 = Monday) and/or a start time; the window closes. */
export async function moveUnit(page, id, { day = null, time = null } = {}) {
  const sheet = await openMenu(page, id);
  if (!(await sheet.locator('[data-wp-move]').count())) await sheet.locator(`[data-wp-move-btn="${id}"]`).click();
  if (day != null) await sheet.locator(`[data-wp-move-day="${id}"]`).selectOption(String(day));
  if (time) await sheet.locator(`[data-wp-move-time="${id}"]`).selectOption(time);
  await closeMenu(page);
}
export const undoToast = (page) => page.getByRole('button', { name: 'Rückgängig' }).first().click();

/** Number of the units (without the small daily ones) once the week has loaded. */
export async function countMain(page) {
  await expect(mainRows(page).first()).toBeVisible();
  return mainRows(page).count();
}
