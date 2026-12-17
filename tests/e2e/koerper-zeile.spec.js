// Bereich: Training, Woche und Challenge
// «Körper-Zeile» (Noah 30.11.2026 «1a», Roter Faden): one line with the state of the body on Woche, with «Stand», «Warum?» and «Nicht jetzt».
// Fictional days only (test_data_ts_); the clock stands on Friday 9 October 2026; German UI.
import { test, expect } from './clock.js';
import { TODAY, addDays } from './aktiv-fixture.js';
import { openHome, homeFixture } from './home0460-fixture.js';
import { settle } from './settle.js';

const P = 'test_data_ts_';

/** 40 normal days (HRV 46–49, sleep 7 h 30, resting pulse 50); `bad`: today HRV 26 and 3 h 55 sleep. */
function rows(bad) {
  const healthDays = [];
  for (let i = 0; i < 40; i++) {
    const date = addDays(TODAY, -i);
    const low = bad && i === 0;
    healthDays.push({ date, restingHr: 50 + (i % 2), hrvMs: low ? 26 : 46 + (i % 4), steps: 8000, sleep: { asleepMin: low ? 235 : 450 + (i % 3) * 5, deepMin: 70, remMin: 90, lightMin: 230, awakeMin: 25, start: '23:05', end: '06:55', efficiency: 90 }, src: 'google', at: `${date}T08:00:00Z` });
  }
  const act = (id, day) => ({
    id: `${P}${id}`, day, time: '07:10', start: `${day}T05:10:00Z`, name: `${P}${id}`, type: 'Ride', kind: 'bike', km: 40, hm: 400, movingS: 5400, elapsedS: 5700, gearId: null,
    hrAvg: 135, hrMax: 160, commute: false, trainer: false, wAvg: null, wMax: null, wDevice: false, spdAvg: null, spdMax: null, cad: 84, hist: { 120: 2700, 150: 2700 },
    tempAvg: 8, wNorm: null, kj: null, effort: 80, line: null, workout: null, prs: 0, achv: 0, elevHigh: null, elevLow: null, kcal: 900,
  });
  const activities = [];
  for (let i = 12; i < 70; i += 3) activities.push(act(`r${i}`, addDays(TODAY, -i)));
  return { healthDays, activities };
}

async function openWeek(page, context, info, { values }) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const data = homeFixture();
  if (values) Object.assign(data.tables, rows(false));
  await openHome(page, context, info, { data, hour: 11 }); // a short night of today counts from 11:00 (schlaf-vorlaeufig.js)
  await settle(page);
  if (values === 'bad') {
    // today: HRV 26 and 3 h 55 sleep (put straight into the database, then a new load, like the Tagessatz spec)
    await page.evaluate((day) => new Promise((done, fail) => {
      const req = indexedDB.open('pack-generator');
      req.onerror = fail;
      req.onsuccess = () => {
        const tx = req.result.transaction('healthDays', 'readwrite');
        const store = tx.objectStore('healthDays');
        const get = store.get(day);
        get.onsuccess = () => store.put({ ...get.result, hrvMs: 26, sleep: { ...get.result.sleep, asleepMin: 235 } });
        tx.oncomplete = () => (req.result.close(), done());
        tx.onerror = () => fail(tx.error);
      };
    }), TODAY);
    await page.reload();
    await settle(page);
  }
  const close = page.locator('dialog[open]').getByRole('button', { name: /Schliessen|Close/ });
  if (await close.count()) await close.first().click();
  await page.evaluate(() => {
    location.hash = '#/week';
  });
  await settle(page);
  return errors;
}

test('Koerper-Zeile: a bad night says rest on Woche, Warum shows the values, Nicht jetzt puts it away for the day', async ({ page, context }, info) => {
  const errors = await openWeek(page, context, info, { values: 'bad' });
  const line = page.locator('[data-koerperzeile="week"]');
  await expect(line).toBeVisible({ timeout: 20_000 });
  await expect(line).toHaveAttribute('data-kz-level', 'rest');
  await expect(line).toContainText('Dein Körper heute');
  await expect(line).toContainText('Ruhe');
  await expect(line.locator('[data-kz-stand]')).toContainText('Stand');
  await line.locator('[data-kz-why]').click();
  await expect(page.locator('dialog[open]')).toBeVisible();
  await page.keyboard.press('Escape');
  await line.locator('[data-nj="koerperWeek"]').click();
  await line.locator('[data-nj-today]').click();
  await expect(line).toHaveCount(0);
  await page.reload();
  await settle(page);
  await expect(page.locator('[data-koerperzeile="week"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Koerper-Zeile: without any value there is no line, nothing is invented', async ({ page, context }, info) => {
  const errors = await openWeek(page, context, info, { values: null });
  await expect(page.locator('[data-koerperzeile]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
