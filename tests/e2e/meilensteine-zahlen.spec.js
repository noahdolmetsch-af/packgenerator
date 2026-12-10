// Bereich: Training, Woche und Challenge
// «Velo-km insgesamt», «Höhenmeter», «Stunden insgesamt» (Noah «18» «20» «22» 09.12.2026): the three new milestones on Meilensteine, with the day at your pace.
// German, phone + desktop, fictional data only, the clock fixed (Wednesday 9 Dec 2026, Europe/Zurich). SHOTS=<folder> saves pictures.
import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { ready } from './settle.js';

const SHOTS = process.env.SHOTS ?? null;
const shot = async (page, info, name, loc = page) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await page.evaluate(() => document.fonts.ready); // wait for the state, not for time
  await loc.screenshot({ path: `${SHOTS}/${name}-${info.project.name === 'phone' ? 390 : 1440}.png` });
};
async function put(page, rows) {
  await page.evaluate(
    (list) =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => bad(r.error);
        r.onsuccess = () => {
          const tx = r.result.transaction([...new Set(list.map((x) => x[0]))], 'readwrite');
          for (const [s, rec] of list) tx.objectStore(s).put(rec);
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => bad(tx.error);
        };
      }),
    rows,
  );
}
const dayAt = (back) => new Date(Date.UTC(2026, 11, 9) - back * 864e5).toISOString().slice(0, 10);
// 250 rides, one every two days, 50 km, 450 m up and 2 h each: 12 500 km, 500 hours, and 77 000 m in 2026 (the days since 1 January)
const RIDES = Array.from({ length: 250 }, (_, i) => {
  const day = dayAt(2 * i);
  return ['activities', { id: `test_data_mz_${i}`, day, kind: 'bike', type: 'Ride', name: 'Test ride', movingS: 7200, km: 50, hm: day >= '2026-01-01' ? 450 : 0, hist: null }];
});

async function start(page, context) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date('2026-12-09T12:00:00+01:00'));
  await page.goto('./');
  await ready(page);
  await put(page, RIDES);
  await page.goto('./#/flow/milestones');
  await page.reload();
  await ready(page);
}

test('Milestones show the km stone with the day at your pace, the climb of the year in Everests and the hours stone', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context);
  // on a phone the cards wait under «Alle n zeigen»
  const all = page.locator('[data-ms-all]').first();
  if (await all.isVisible().catch(() => false)) await all.click();
  const km = page.locator('article[data-ms="d.kmTotal"]');
  await expect(km).toBeVisible({ timeout: 30000 });
  await expect(km).toContainText('Velo-km insgesamt');
  await expect(km).toContainText('von 15’000'); // 12 500 km: the 10 000 km star is there, the next is 15 000
  await expect(km.locator('[data-prognose]')).toContainText('Bei deinem Tempo der letzten 12 Monate: etwa am');
  const climb = page.locator('article[data-ms="d.climb.2026"]');
  await expect(climb).toContainText('Höhenmeter 2026');
  await expect(climb).toContainText('von 88’490'); // 77 000 m: 5 Everests (44 245 m) and 8 (70 792 m) are there, the next is 10 Everests
  await expect(climb.locator('[data-prognose]')).toHaveCount(0); // the climb of the year has no day at your pace
  const hours = page.locator('article[data-ms="x.hoursTotal"]');
  await expect(hours).toContainText('Stunden insgesamt');
  await expect(hours).toContainText('von 1’000'); // 500 hours: the first star is there
  await expect(hours.locator('[data-prognose]')).toContainText('etwa am');
  if (SHOTS) {
    await page.evaluate(() => {
      for (const id of ['d.kmTotal', 'd.climb.2026', 'x.hoursTotal']) document.querySelector(`article[data-ms="${id}"]`).style.outline = '3px solid #e8590c';
      document.querySelector('article[data-ms="d.kmTotal"]').scrollIntoView({ block: 'center' });
    });
  }
  await shot(page, info, 'MZ1-karten');
  expect(errors).toEqual([]);
});
