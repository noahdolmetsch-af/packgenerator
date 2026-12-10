// Bereich: Training, Woche und Challenge
// «Wohin gehen die Haken?» (Noah «2a» 10.12.2026, Datenprüfung mit seinem Backup): deleting a sport with ticks offers
// «Haken verschieben»; a sport under «Gelöscht, Verlauf behalten» shows its ticks and «Verschieben …». Both move the
// ticks to a sport that exists, with Undo. Fictional data only (the start activities).
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');

const ticksOf = (page, actId) =>
  page.evaluate((id) => new Promise((ok) => { const r = indexedDB.open('pack-generator'); r.onsuccess = () => { const q = r.result.transaction('flowLog').objectStore('flowLog').index('actId').count(id); q.onsuccess = () => { r.result.close(); ok(q.result); }; }; }), actId);
const addTicks = (page, rows) =>
  page.evaluate((rows) => new Promise((ok, bad) => { const r = indexedDB.open('pack-generator'); r.onsuccess = () => { const tx = r.result.transaction('flowLog', 'readwrite'); for (const x of rows) tx.objectStore('flowLog').put(x); tx.oncomplete = () => (r.result.close(), ok()); tx.onerror = () => bad(tx.error); }; }), rows);

test('deleting a sport moves its ticks, and a deleted sport gives its ticks away', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow/sports');
  await ready(page);
  await expect(page.locator('[data-sport-row="climb"]')).toBeVisible();
  await addTicks(page, [
    { id: 'test_hv_1', actId: 'climb', day: '2026-11-28', at: '2026-11-28T09:00:00.000Z', n: 1 },
    { id: 'test_hv_2', actId: 'climb', day: '2026-11-30', at: '2026-11-30T09:00:00.000Z', n: 1, min: 50 },
    { id: 'test_hv_3', actId: 'hockey', day: '2026-11-29', at: '2026-11-29T09:00:00.000Z', n: 1 },
  ]);

  // 1. delete «Klettern»: the question offers «Haken verschieben», the window asks where they go
  await page.goto('./#/flow/edit/climb?from=sport');
  await ready(page);
  await page.getByText(T('Pause or delete')).click();
  await page.locator('[data-act-delete]').click();
  const ask = page.getByTestId('ask-delete');
  await expect(ask).toContainText('2');
  await ask.locator('[data-askdel-move]').click();
  const sheet = page.locator('[data-merge-sheet]');
  await expect(sheet.locator('h2')).toHaveText(T('Where do the ticks of «{name}» go?').replace('{name}', 'Klettern'));
  await sheet.locator('[data-merge-to="tennis"]').check();
  await sheet.locator('[data-merge-go]').click();
  await expect(page).toHaveURL(/#\/flow\/sports$/);
  await expect(page.locator('[data-sport-row="climb"]')).toHaveCount(0);
  await expect.poll(() => ticksOf(page, 'tennis')).toBe(2);
  expect(await ticksOf(page, 'climb')).toBe(0);

  // 2. «Eishockey» deleted with its history kept: the list «Gelöscht» shows its tick and moves it
  await page.goto('./#/flow/edit/hockey?from=sport');
  await ready(page);
  await page.getByText(T('Pause or delete')).click();
  await page.locator('[data-act-delete]').click();
  await page.getByTestId('ask-delete').getByRole('button', { name: T('Keep the history') }).click();
  await expect(page).toHaveURL(/#\/flow\/sports$/);
  const gone = page.locator('[data-gone-acts]');
  await gone.locator('summary').click();
  await expect(gone.locator('[data-gone="hockey"] [data-gone-ticks]')).toBeVisible();
  await gone.locator('[data-gone="hockey"] [data-gone-move]').click();
  await expect(sheet).toBeVisible();
  await sheet.locator('[data-merge-to="run"]').check();
  await sheet.locator('[data-merge-go]').click();
  await expect(gone).toHaveCount(0);
  await expect.poll(() => ticksOf(page, 'run')).toBe(1);
  expect(await ticksOf(page, 'hockey')).toBe(0);
  expect(errors).toEqual([]);
});
