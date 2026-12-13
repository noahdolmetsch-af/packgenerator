// Bereich: Training, Woche und Challenge
// «Mehr Uhren» (Noah «1a 2a 3a 4a 5a» 13.12.2026), phone and computer, German, fixed clock (page.clock):
// 1. «Mehr Uhren» opens a choice of 8 more clocks (three hourglasses, snail, candle, bathtub, plant, breath); each one shows its picture.
// 2. «Zeit ausblenden» works on every clock, also while the session runs: no time, no «nächster Klang», the small clock says «läuft gerade».
// 3. «Beenden» before the time asks once («Weitermachen» goes on); the end screen says «n von 20 Minuten.» with the exact time.
// 4. «Nicht speichern» in that question ends the session without saving it (Noah «1-4a» 13.12.2026).
// No sideways scroll, no page errors. Fictional data only.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { ALL_CLOCK_VIEWS, MORE_CLOCK_VIEWS } from '../../src/lib/flowmed.js';

const T = (en, vars) => {
  const s = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};
const D0 = '2026-10-13T09:00:00+02:00'; // a Tuesday; the browser runs in Europe/Zurich

async function start(page, context) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow/act/meditation');
  await page.locator('main [data-start]').click();
  await expect(page.locator('dialog.sess[open]')).toBeVisible();
  return errors;
}
async function fits(page, where) {
  const w = page.viewportSize().width;
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(sw, `${where}: no sideways scroll`).toBeLessThanOrEqual(w);
}

test('Mehr Uhren: the choice shows every clock, each one can be picked, the time can be hidden on each', async ({ page, context }) => {
  const errors = await start(page, context);
  const sess = page.locator('dialog.sess[open]');
  await expect(sess.locator('[data-more-list]')).toHaveCount(0);
  await sess.locator('[data-more-clocks]').click();
  await expect(sess.locator('[data-more-list] [data-clock-view]')).toHaveCount(MORE_CLOCK_VIEWS.length);
  await fits(page, 'Mehr Uhren');
  await sess.locator('[data-more-clocks]').click(); // closes again
  for (const v of ALL_CLOCK_VIEWS) {
    if (!['ring', 'glass', 'moon', 'digits'].includes(v)) {
      await sess.locator('[data-more-clocks]').click();
      await expect(sess.locator(`[data-more-list] [data-clock-view="${v}"] svg`)).toBeVisible(); // its picture
      await sess.locator(`[data-more-list] [data-clock-view="${v}"]`).click();
      await expect(sess.locator(`.glass svg[data-face="${v}"]`)).toBeVisible();
    } else {
      await sess.locator(`.views > [data-clock-view="${v}"]`).click();
    }
    await expect(sess.locator('[role="timer"]')).toBeVisible();
    await sess.locator('[data-hide-time]').click(); // hide
    await expect(sess.locator('[role="timer"]')).toBeHidden();
    await expect(sess.locator('.next')).toHaveCount(0);
    await expect(sess.locator('[data-hide-time]')).toHaveText(T('Show the time'));
    await sess.locator('[data-hide-time]').click(); // show again
    await expect(sess.locator('[role="timer"]')).toBeVisible();
  }
  await fits(page, 'last clock');
  expect(errors).toEqual([]);
});

test('Zeit ausblenden while it runs: the small clock says «läuft gerade», showing the time brings it back', async ({ page, context }) => {
  const errors = await start(page, context);
  const sess = page.locator('dialog.sess[open]');
  await sess.locator('[data-clock-view="digits"]').click();
  await sess.locator('[data-hide-time]').click();
  await expect(sess.locator('[data-time-hidden]')).toContainText(T('Time hidden'));
  await page.keyboard.press('Escape'); // the session becomes small and keeps running
  const mini = page.locator('.fmini .open');
  await expect(mini).toContainText(T('running now'));
  await mini.click();
  await expect(sess.locator('[role="timer"]')).toBeHidden();
  await sess.locator('[data-hide-time]').click();
  await expect(sess.locator('[role="timer"]')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(mini).not.toContainText(T('running now'));
  expect(errors).toEqual([]);
});

test('Beenden before the time asks once; the end screen says «n von 20 Minuten.» and the exact time', async ({ page, context }) => {
  const errors = await start(page, context);
  const sess = page.locator('dialog.sess[open]');
  await page.clock.fastForward(5 * 60 * 1000 + 35 * 1000);
  await sess.locator('[data-end-session]').click();
  await expect(sess.locator('[data-end-ask]')).toContainText(/5:\d\d/);
  await sess.locator('[data-end-keep]').click(); // goes on
  await expect(sess.locator('[data-end-ask]')).toHaveCount(0);
  await expect(sess.locator('[role="timer"]')).toBeVisible();
  await sess.locator('[data-end-session]').click();
  await sess.locator('[data-end-confirm]').click();
  await expect(page).toHaveURL(/#\/flow\/act\/meditation\/done\//);
  await expect(page.locator('main h1')).toContainText(T('{n} of {b} minutes.', { n: 6, b: 20 }));
  await expect(page.locator('main .facts')).toContainText(new RegExp(`5:\\d\\d ${T('{t} min ran', { t: '' }).trim()}`));
  await fits(page, 'end screen');
  expect(errors).toEqual([]);
});

test('Beenden before the time can also be «Nicht speichern»: nothing is saved, no end screen', async ({ page, context }) => {
  const errors = await start(page, context);
  const sess = page.locator('dialog.sess[open]');
  await page.clock.fastForward(3 * 60 * 1000);
  await sess.locator('[data-end-session]').click();
  await expect(sess.locator('[data-end-discard]')).toBeVisible();
  await sess.locator('[data-end-discard]').click();
  await expect(page.locator('dialog.sess[open]')).toHaveCount(0);
  await expect(page.getByText(T('Session not saved'))).toBeVisible();
  await expect(page).not.toHaveURL(/\/done\//);
  await page.goto('./#/flow/act/meditation/log?view=list');
  await expect(page.locator('[data-session]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
