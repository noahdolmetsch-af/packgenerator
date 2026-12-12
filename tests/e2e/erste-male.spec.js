// Bereich: Training, Woche und Challenge
// «Erste Male» und «Vor einem Jahr» (Noah «19» «21» 09.12.2026): the two quiet parts in the block «Geschafft» on Meilensteine.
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
const ride = (id, day, km, hm, hist = null) => ['activities', { id: `test_data_em_${id}`, day, kind: 'bike', type: 'Ride', name: 'Test ride', movingS: 7200, km, hm, hist }];
const RIDES = [
  ride(1, '2026-02-08', 40, 200, { 160: 660, 130: 3000 }), // 11 minutes in zone 4
  ride(2, '2026-04-10', 101, 900),
  ride(3, '2026-05-02', 140, 1500),
  ride(4, '2025-12-05', 60, 400), // a year ago: the 7 days up to 9 Dec 2025 are 3 to 9 Dec
  ride(5, '2025-12-08', 85, 700),
  ride(6, '2024-12-07', 30, 100), // two years ago
];

async function start(page, context, rows) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date('2026-12-09T12:00:00+01:00'));
  await page.goto('./');
  await ready(page);
  await put(page, rows);
  await page.goto('./#/flow/milestones');
  await page.reload();
  await ready(page);
}

test('Milestones name the first times of the year and look back at the same week of earlier years', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, RIDES);
  const first = page.locator('[data-first-times]');
  await expect(first).toBeVisible({ timeout: 30000 });
  await expect(first).toContainText('Erste Male 2026');
  await expect(first.locator('[data-first="ride100"]')).toContainText('Erste Fahrt über 100 km');
  await expect(first.locator('[data-first="ride100"]')).toContainText('101 km');
  await expect(first.locator('[data-first="climb1000"]')).toContainText('1’500 m');
  await expect(first.locator('[data-first="zone4"]')).toContainText('Erstes Mal 10 Minuten in Zone 4');
  await expect(first.locator('[data-first="zone4"]')).toContainText('11 min');
  const back = page.locator('[data-year-back]');
  await expect(back).toContainText('Um dieses Datum in früheren Jahren');
  await expect(back.locator('[data-back="1"]')).toContainText('Vor einem Jahr');
  await expect(back.locator('[data-back="1"]')).toContainText('145 km');
  await expect(back.locator('[data-back="1"]')).toContainText('2 aktive Tage');
  await expect(back.locator('[data-back="1"]')).toContainText('längste Fahrt 85 km');
  await expect(back.locator('[data-back="2"]')).toContainText('Vor 2 Jahren');
  if (SHOTS) {
    await page.evaluate(() => {
      for (const sel of ['[data-first-times]', '[data-year-back]']) document.querySelector(sel).style.cssText += 'outline:3px solid #e8590c;outline-offset:3px';
      document.querySelector('[data-first-times]').scrollIntoView({ block: 'center' });
    });
  }
  await shot(page, info, 'MZ2-erste-male');
  expect(errors).toEqual([]);
});

test('A first time that has not happened yet says «noch offen», and zone 4 stays away without any pulse curve', async ({ page, context }) => {
  await start(page, context, [ride(1, '2026-03-01', 60, 300), ride(2, '2025-06-01', 150, 2000)]);
  const first = page.locator('[data-first-times]');
  await expect(first).toBeVisible({ timeout: 30000 });
  await expect(first.locator('[data-first="ride100"]')).toContainText('noch offen');
  await expect(first.locator('[data-first="climb1000"]')).toContainText('noch offen');
  await expect(first.locator('[data-first="zone4"]')).toHaveCount(0);
  await expect(page.locator('[data-year-back]')).toHaveCount(0); // nothing in the weeks of earlier years
});
