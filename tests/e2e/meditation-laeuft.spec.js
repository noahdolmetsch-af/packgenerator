// Bereich: Training, Woche und Challenge
// «Eine laufende Sitzung sagt es» (Noah 13.12.2026): after a reload with a session running, the Meditation page says «läuft gerade» in its
// header and «läuft seit 09:00» under the button, not «gestern 08:53» (that is the last finished session, not this one), and the time
// of the running session is still there. Phone and computer, German, fixed clock. Fictional data only.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';

const T = (en, vars) => {
  const s = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};
const D0 = '2026-10-13T09:00:00+02:00'; // a Tuesday; the browser runs in Europe/Zurich

const put = (page, rows) =>
  page.evaluate(async (rows) => {
    const db = await new Promise((res, rej) => {
      const r = indexedDB.open('pack-generator');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    await new Promise((res, rej) => {
      const tx = db.transaction(Object.keys(rows), 'readwrite');
      for (const [t, list] of Object.entries(rows)) for (const x of list) tx.objectStore(t).put(x);
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
    db.close();
  }, rows);

test('a running session: header and line under the button talk about it, the time survives a reload', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow/act/meditation');
  const main = page.locator('main');
  await expect(main.locator('[data-start]')).toBeVisible();
  const at = new Date('2026-10-12T08:53:00+02:00').toISOString();
  await put(page, {
    flowLog: [{ id: 'fl-s-test-y', actId: 'meditation', day: '2026-10-12', at, min: 20 }],
    flowSessions: [{ id: 'fl-s-test-y', actId: 'meditation', day: '2026-10-12', at, min: 20, target: 20, depth: 3, note: '', bowl: { mode: 'none' }, art: null, tplId: null }],
  });
  await page.reload();
  // before: «gestern 08:53» under the button, «heute noch offen» in the header
  await expect(main.locator('.ml')).toContainText(T('yesterday'));
  await expect(main.locator('.sub')).toContainText(T('still open today'));

  await main.locator('[data-start]').click();
  await expect(page.locator('dialog.sess[open]')).toBeVisible();
  await page.clock.fastForward(5 * 60 * 1000);
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem('flow.timer')));
  expect(before?.startedAt).toBeTruthy();

  await page.reload(); // the app was loaded anew (switched apps and came back)
  const tm = await page.evaluate(() => JSON.parse(localStorage.getItem('flow.timer')));
  expect(tm?.startedAt, 'the running session survives the reload').toBe(before.startedAt);
  await expect(main.locator('[data-start]')).toContainText(T('Open the running session'));
  await expect(main.locator('.sub')).toContainText(T('running now'));
  await expect(main.locator('.sub')).not.toContainText(T('still open today'));
  await expect(main.locator('.ml')).toContainText(T('running since {time}', { time: '' }).trim());
  await expect(main.locator('.ml')).not.toContainText(T('yesterday'));
  expect(errors).toEqual([]);
});
