// Bereich: Training, Woche und Challenge
// «Vorschläge in den Wochenplan übernehmen» (Noah 06.12.2026 «1a 2b 3b»), Ort Training: every line of the Aufholplan has «Ändern»; the window (day, time, minutes) changes the line
// before anything is written; «Put it in the week plan» writes the changed line, Undo takes it back. Fictional data; the clock stands on Friday 4 December 2026, 15:00 (Europe/Zurich).
import { test, expect } from '@playwright/test';
import { ready } from './settle.js';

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
const readPlan = (page) =>
  page.evaluate(
    () =>
      new Promise((ok) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const q = r.result.transaction('settings').objectStore('settings').get('training.plan');
          q.onsuccess = () => (r.result.close(), ok(q.result?.value?.sessions ?? []));
        };
      }),
  );
const ride = (i, day, min) => ['activities', { id: `test_data_ak_ride${i}`, day, kind: 'bike', type: 'Ride', name: 'Test ride', movingS: min * 60, km: 30, hm: 200, hist: null }];

test('Aufholplan: a line is changed in the window, the changed line is written, Undo takes it back', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date('2026-12-04T15:00:00+01:00'));
  await page.goto('./');
  await ready(page);
  await put(page, [
    ['settings', { key: 'training.goal', value: { name: '', hours: 6, base: 80, until: '' } }],
    ['settings', { key: 'training.plan', value: { sessions: [{ id: 'test_data_ak_miss', day: '2026-12-02', kind: 'bike', name: 'Test Runde', mins: 60, zone: 2 }] } }],
    ride(1, '2026-11-30', 100),
    ride(2, '2026-12-01', 75),
  ]);
  await page.goto('./#/flow/training');
  await page.reload();
  await ready(page);
  const kz = page.locator('[data-week-kurs]');
  await expect(kz).toHaveAttribute('data-kurs', 'behind', { timeout: 20000 });
  await kz.getByRole('button', { name: 'Aufholplan ansehen' }).click();
  const card = page.locator('[data-catchup]');
  await expect(card).toBeVisible();
  const line = card.locator('[data-catchup-move="test_data_ak_miss"]');
  await expect(line).toContainText('Test Runde');

  // «Ändern» opens the window with the line's day; Sunday 18:00 is chosen
  await line.locator('[data-catchup-edit]').click();
  const sheet = page.locator('[data-plan-sheet]');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('[data-plan-day].on')).toHaveCount(1);
  await sheet.locator('[data-plan-day="2026-12-06"]').click();
  await sheet.locator('#pl-time').fill('18:00');
  await sheet.locator('[data-plan-save]').click();
  await expect(sheet).toHaveCount(0);
  await expect(line).toContainText('18:00'); // the offer shows the change, nothing is written yet
  expect((await readPlan(page)).find((s) => s.id === 'test_data_ak_miss').day).toBe('2026-12-02');

  await card.locator('[data-catchup-apply]').click();
  await expect(card).toHaveCount(0);
  const written = await readPlan(page);
  expect(written.find((s) => s.id === 'test_data_ak_miss')).toMatchObject({ day: '2026-12-06', time: '18:00' });
  await page.getByRole('button', { name: 'Rückgängig' }).click();
  await expect.poll(async () => (await readPlan(page)).find((s) => s.id === 'test_data_ak_miss').day).toBe('2026-12-02');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});
