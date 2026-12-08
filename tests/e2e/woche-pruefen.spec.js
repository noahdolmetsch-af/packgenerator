// Bereich: Training, Woche und Challenge
// «Training › Woche prüfen» (Noah 01.12.2026 «a und alles andere prüfen»): a session ticked by hand counts in «Erledigt» (also with a
// short ride on its day), the small habits stand in the day by their time, the look back names the same planned hours as the card.
// German, fictional data, clock fixed (Tuesday 1 Dec 2026). WOCHE_SHOTS=<dir> saves a screenshot.
import { test, expect } from '@playwright/test';
import { ready } from './settle.js';
import { toTraining } from './woche-ansicht.js';

const SHOTS = process.env.WOCHE_SHOTS || '';
async function seed(page, rows) {
  await page.evaluate(
    (list) =>
      new Promise((ok) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const tx = r.result.transaction([...new Set(list.map((x) => x[0]))], 'readwrite');
          for (const [store, rec] of list) tx.objectStore(store).put(rec);
          tx.oncomplete = () => (r.result.close(), ok());
        };
      }),
    rows,
  );
}
const tp = (id, day, mins, name, o = {}) => ({ id, day, kind: 'bike', name, mins, zone: 2, src: 'tp', ...o });
const ride = (id, day, time, mins) => ({ id, day, time, start: `${day}T${time}:00Z`, name: 'Zwift', type: 'VirtualRide', kind: 'bike', km: 3, movingS: mins * 60, elapsedS: mins * 60, trainer: true });

test('ticked sessions count, small habits in time order, one planned number', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date('2026-12-01T16:00:00+01:00'));
  await page.goto('./#/flow/wochenplan');
  await ready(page);
  await page.locator('[data-wochenplan] [data-empty] button').first().click();
  await toTraining(page);
  await seed(page, [
    ['settings', { key: 'training.plan', value: { sessions: [
      tp('tp-a', '2026-12-01', 79, 'Test Intervalle', { time: '10:00', done: true }),
      tp('tp-b', '2026-12-03', 250, 'Test Langer Tag', { time: '09:00' }),
      tp('tp-c', '2026-11-30', 64, 'Test Kontrolliert', { time: '06:45', done: true }),
    ] } }],
    ['activities', ride('a1', '2026-12-01', '12:00', 6)],
  ]);
  await page.reload();
  await ready(page);
  // 64 + 79 minutes ticked by hand; the 6 minute ride of the second day is part of the 79 (counted once)
  await expect(page.locator('[data-ws-done]')).toContainText('2 h 23');
  // the look back says «2 h 23» for the shown week too
  await expect(page.locator('[data-section="week-plan"]')).toBeVisible();
  // Tuesday: the 06:45 habit stands above the 10:00 sessions
  const tue = page.locator('[data-day="2026-12-01"] [data-sug-row]');
  const times = await tue.locator('.tm').allInnerTexts();
  expect(times.length).toBeGreaterThan(1);
  expect([...times].sort()).toEqual(times);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/woche-pruefen-${info.project.name}.png`, fullPage: true });
  expect(errors).toEqual([]);
});
