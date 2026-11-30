// Bereich: Sprache, Wissen und Neuigkeiten
// «Update-Fenster» (Noah 30.11.2026 «1b 2b 3a 4a 5a»): after an update one window opens by itself, on any page, with the three newest news
// (PR, first test step, Works / Does not work). «Done» closes it for this version, «Later» brings it back after an hour, the card on Today
// is gone, the app is never reloaded, the switch under Me › What is new brings it back. Fictional data only (gesamttest fixture).
import { test, expect } from './clock.js';
import { start, tr } from './gesamttest/lib.js';
import { settle } from './settle.js';
import { openShort } from './kurz-open.js';
import { NEWS } from '../../src/lib/news/index.gen.js';

const T = tr('de');
const FROM = NEWS[Math.min(4, NEWS.length - 1)].version; // the 4 newest updates are «new»
const CURRENT = NEWS[0].version;
const WINDOW = '[data-update-window]';

/** An update of this version is stored (as the app does after a real update), then the app starts anew on `hash`. */
async function seed(page, hash = '#/', { improve = false } = {}) {
  await page.goto('./#/');
  await page.evaluate(
    ([from, current, imp]) => {
      localStorage.setItem('wasneu.update', JSON.stringify({ v: current, from, at: new Date().toISOString().slice(0, 10) }));
      localStorage.setItem('whatsnew.seen', current);
      localStorage.removeItem('wasneu.results');
      localStorage.removeItem('wasneu.mute');
      localStorage.removeItem('wasneu.later');
      if (imp) localStorage.setItem('ops.improve', '1');
    },
    [FROM, CURRENT, improve],
  );
  await page.goto(`./${hash}`);
  await page.reload();
  await page.locator('main').first().waitFor({ timeout: 10_000 });
  await settle(page);
}
const stored = (page, key) => page.evaluate((k) => localStorage.getItem(k), key);

test('the window opens by itself on another page than Today, with three news, PR and first step, and Today has no card', async ({ page, context }, info) => {
  await start(page, context, info);
  await seed(page, '#/trips');
  await page.evaluate(() => (window.__noReload = 1));
  const win = page.locator(`dialog[open] ${WINDOW}`);
  await expect(win).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole('heading', { name: T('New since your last visit') })).toBeVisible();
  const n = Math.min(3, NEWS.length);
  await expect(win.locator('[data-news-item]')).toHaveCount(n);
  const first = win.locator('[data-news-item]').first();
  await expect(first.locator('[data-news-pr]')).toContainText(T('Version {v}', { v: CURRENT.replace(/\.0$/, '') }));
  await expect(first.locator('[data-test-row]')).toContainText(T('How to test it'));
  // the buttons of the window: Later and Done, no «Not today»
  await expect(page.locator('dialog[open] [data-cw-later]')).toBeVisible();
  await expect(page.locator('dialog[open] [data-cw-main]')).toHaveText(T('Done|window'));
  await expect(page.locator('dialog[open] [data-cw-nottoday]')).toHaveCount(0);
  // the app was not reloaded to show it
  expect(await page.evaluate(() => window.__noReload)).toBe(1);
  // Done: gone, and on Today there is no card
  await page.locator('dialog[open] [data-cw-main]').click();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  expect(await stored(page, 'wasneu.mute')).toBe(CURRENT);
  await page.goto('./#/');
  await expect(page.locator('[data-news-banner]')).toHaveCount(0);
});

test('Later brings it back only after an hour, Done keeps it away for this version', async ({ page, context }, info) => {
  await start(page, context, info);
  await seed(page, '#/');
  const win = page.locator(`dialog[open] ${WINDOW}`);
  await expect(win).toBeVisible({ timeout: 15_000 });
  await page.locator('dialog[open] [data-cw-later]').click();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  const until = Date.parse((await stored(page, 'wasneu.later')) ?? '');
  expect(until).toBeGreaterThan(Date.now() + 50 * 60_000);
  expect(until).toBeLessThan(Date.now() + 70 * 60_000);
  expect(await stored(page, 'wasneu.mute')).toBeNull();
  // the next start within the hour: nothing
  await page.reload();
  await page.locator('main').first().waitFor({ timeout: 10_000 });
  await settle(page);
  await expect(page.locator('html')).toHaveAttribute('data-nf', 'checked', { timeout: 15_000 });
  await expect(page.locator(`dialog[open] ${WINDOW}`)).toHaveCount(0);
  // after the hour (the stored time is in the past) it comes again
  await page.evaluate(() => localStorage.setItem('wasneu.later', new Date(Date.now() - 1000).toISOString()));
  await page.reload();
  await expect(page.locator(`dialog[open] ${WINDOW}`)).toBeVisible({ timeout: 15_000 });
  // × counts as Later too
  await page.locator('dialog[open] .vd-x').click();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  expect(await stored(page, 'wasneu.later')).not.toBeNull();
});

test('Works in the window keeps the answer, Does not work opens Verbessern', async ({ page, context }, info) => {
  await start(page, context, info);
  await seed(page, '#/', { improve: true });
  const win = page.locator(`dialog[open] ${WINDOW}`);
  await expect(win).toBeVisible({ timeout: 15_000 });
  const first = win.locator('[data-news-item]').first();
  await first.locator('[data-test-works]').click();
  await expect.poll(async () => JSON.parse((await stored(page, 'wasneu.results')) ?? 'null')).toMatchObject({ [CURRENT]: { r: 'ok' } });
  await expect(first.locator('[data-test-works]')).toHaveAttribute('aria-pressed', 'true');
  // the note with Undo can be reached while the window is open, and takes the answer back
  await page.getByRole('button', { name: T('Undo') }).first().click();
  await expect.poll(() => stored(page, 'wasneu.results')).toBeNull();
  await first.locator('[data-test-works]').click();
  await expect(first.locator('[data-test-works]')).toHaveAttribute('aria-pressed', 'true');
  await win.locator('[data-news-item]').nth(1).locator('[data-test-fails]').click();
  await expect(page.locator('[data-logbuch-sheet]')).toBeVisible();
});

test('the switch under Me and What is new brings the window back after Done', async ({ page, context }, info) => {
  await start(page, context, info);
  await seed(page, '#/');
  await expect(page.locator(`dialog[open] ${WINDOW}`)).toBeVisible({ timeout: 15_000 });
  await page.locator('dialog[open] [data-cw-main]').click();
  await page.goto('./#/me/news');
  await openShort(page);
  const sw = page.getByRole('switch', { name: new RegExp(T('Show the message after updates')) });
  await expect(sw).not.toBeChecked();
  await sw.check();
  expect(await stored(page, 'wasneu.mute')).toBeNull();
  await page.goto('./#/');
  await page.reload();
  await expect(page.locator(`dialog[open] ${WINDOW}`)).toBeVisible({ timeout: 15_000 });
});

test('it waits while another window is open', async ({ page, context }, info) => {
  await start(page, context, info);
  await seed(page, '#/');
  await page.evaluate(() => {
    const d = document.createElement('dialog');
    d.id = 'busy-test';
    d.textContent = 'busy';
    document.body.append(d);
    d.showModal();
  });
  await expect(page.locator('html')).toHaveAttribute('data-nf', 'waiting', { timeout: 15_000 });
  await expect(page.locator(`dialog[open] ${WINDOW}`)).toHaveCount(0);
  expect(await page.locator('dialog[open]').count()).toBe(1);
});
