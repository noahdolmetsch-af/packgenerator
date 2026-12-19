// «Heute erholen» / «Welcher Berg ruft?» (Noah 24.11.2026 «1-5»): the sentence under the greeting on Today, from the answer of the day.
// Fictional days only (test_data_ts_); the clock stands on Friday 9 October 2026; German UI.
import { test, expect } from './clock.js';
import { TODAY, addDays } from './aktiv-fixture.js';
import { openHome, homeFixture, day } from './home0460-fixture.js';
import { settle } from './settle.js';

const P = 'test_data_ts_';

/** 40 normal days (HRV 46–49, sleep 7 h 30, resting pulse 50); `bad`: today HRV 26 and 3 h 55 sleep. Rides 12+ days ago, so the form is fresh. */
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

/** hour: the clock of the page (a short night of today counts from 11:00; before that it may be only half delivered, schlaf-vorlaeufig.js, Noah 17.12.2026). */
async function open(page, context, info, bad, hour = 11) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const data = homeFixture();
  Object.assign(data.tables, rows(false));
  // «Ruhe» (Noah 19.12.2026 «1a 2a 3a 4b 5b», changed on purpose): on a bad day without a meditation the card names a few minutes of calm
  // (tests/e2e/ruhe-vorschlag.spec.js); a meditation this morning keeps the rest card these tests look at
  if (bad) data.tables.flowLog = [...(data.tables.flowLog ?? []), { id: `${P}med`, actId: 'meditation', day: TODAY, at: `${TODAY}T06:30:00+02:00`, n: 1, min: 10 }];
  await openHome(page, context, info, { data, hour });
  await settle(page);
  if (bad) {
    // today: HRV 26 and 3 h 55 sleep (put straight into the database, then a new load)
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
  const ab = page.locator('[data-section="abfragen"]');
  if (await ab.isVisible().catch(() => false)) await ab.locator('[data-ab-later]').click();
  return errors;
}

test('Tagessatz: low HRV and a short night say rest, lead to Form, Not today puts it away for the day', async ({ page, context }, info) => {
  const errors = await open(page, context, info, true);
  const line = page.locator('[data-say-day]');
  await expect(line).toBeVisible({ timeout: 20_000 });
  await expect(line).toHaveAttribute('data-kind', 'rest');
  await expect(line).toContainText('Heute erholen');
  await expect(line.locator('[data-fh-go]')).toHaveAttribute('href', '#/flow/rest');
  // «Heute abhaken» stands first, «Für heute» right after it (Noah «1-5a» 05.12.2026, Design-Potenzial, changed on purpose; before: 29.11.2026 the other way round)
  const yLine = (await line.boundingBox()).y;
  const hk = page.locator('[data-section="haken"]');
  // On a wide screen with a mouse (1100 px and up) «Für heute» stands next to the morning question, above «Heute abhaken» (Noah 05.12.2026 «ja», dichte-heute-spalten); on the phone it stays below it
  const wide = (page.viewportSize()?.width ?? 0) >= 1100;
  if (await hk.count()) {
    const hkY = (await hk.boundingBox()).y;
    if (wide) expect(yLine).toBeLessThan(hkY);
    else expect(yLine).toBeGreaterThan(hkY);
  }
  await line.locator('[data-nj="fuerHeute"]').click();
  await line.locator('[data-nj-today]').click();
  await expect(line).toHaveCount(0);
  await page.reload();
  await settle(page);
  await page.waitForTimeout(2500);
  await expect(page.locator('[data-say-day]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Nicht jetzt: this week puts the card away over a reload, Eigene Werte lists it and brings it back', async ({ page, context }, info) => {
  const errors = await open(page, context, info, true);
  const line = page.locator('[data-say-day]');
  await expect(line).toBeVisible({ timeout: 20_000 });
  await line.locator('[data-nj="fuerHeute"]').click();
  // the three levels stand in the same line and fit the screen
  for (const k of ['today', 'week', 'never']) await expect(line.locator(`[data-nj-${k}]`)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await line.locator('[data-nj-week]').click();
  await expect(line).toHaveCount(0);
  // Undo brings it back at once
  await page.locator('.rtoast').getByRole('button', { name: /Rückgängig|Undo/ }).click();
  await expect(page.locator('[data-say-day]')).toBeVisible();
  await page.locator('[data-say-day] [data-nj="fuerHeute"]').click();
  await page.locator('[data-say-day] [data-nj-week]').click();
  await page.reload();
  await settle(page);
  await expect(page.locator('[data-fuer-heute][data-phase]')).toBeAttached({ timeout: 20_000 });
  await expect(page.locator('[data-say-day]')).toHaveCount(0);
  // Ich › Eigene Werte lists it; «Zurückholen» brings the card back
  await page.goto(page.url().split('#')[0] + '#/me/werte');
  await settle(page);
  const away = page.locator('[data-own-away]');
  await away.locator('summary').click();
  await expect(away.locator('[data-own-away-back="fuerHeute"]')).toBeVisible();
  await away.locator('[data-own-away-back="fuerHeute"]').click();
  await expect(away.locator('[data-own-away-back]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Tagessatz: a fresh day without rain names the mountain that calls', async ({ page, context }, info) => {
  const errors = await open(page, context, info, false);
  const line = page.locator('[data-say-day]');
  await expect(line).toBeVisible({ timeout: 20_000 });
  await expect(line).toHaveAttribute('data-kind', 'berg');
  // the summit of the Gipfelbuch thread (name, height, km) once the list is loaded
  await expect(line).toContainText(/steht noch nicht in deinem Gipfelbuch/i, { timeout: 20_000 });
  await expect(line).toContainText('Welcher Berg ruft');
  await expect(line.locator('[data-fh-go]')).toHaveAttribute('href', '#/flow/gipfelbuch/karte');
  expect(errors).toEqual([]);
});

test('Tagessatz: without a home place the question leads to the summit book', async ({ page, context }, info) => {
  const errors = await open(page, context, info, false);
  await page.evaluate(() => new Promise((done, fail) => {
    const req = indexedDB.open('pack-generator');
    req.onerror = fail;
    req.onsuccess = () => {
      const tx = req.result.transaction('settings', 'readwrite');
      tx.objectStore('settings').delete('homePlace');
      tx.oncomplete = () => (req.result.close(), done());
      tx.onerror = () => fail(tx.error);
    };
  }));
  await page.reload();
  await settle(page);
  const close = page.locator('dialog[open]').getByRole('button', { name: /Schliessen|Close/ });
  if (await close.count()) await close.first().click();
  const line = page.locator('[data-say-day]');
  await expect(line).toBeVisible({ timeout: 20_000 });
  await expect(line).toContainText(/welcher Berg ruft/i);
  await page.waitForTimeout(2500);
  await expect(line).not.toContainText('Gipfelbuch.');
  await expect(line.locator('[data-fh-go]')).toHaveAttribute('href', '#/flow/gipfelbuch');
  expect(errors).toEqual([]);
});

test('Tagessatz: a short night of this morning may be half delivered and does not say rest before 11:00', async ({ page, context }, info) => {
  const errors = await open(page, context, info, true, 9);
  const line = page.locator('[data-say-day]');
  await expect(line).toBeVisible({ timeout: 20_000 });
  await expect(line).not.toHaveAttribute('data-kind', 'rest');
  expect(errors).toEqual([]);
});

test('Tagessatz: the slider in Why moves the card one step, Wrong for me notes a reason and puts the card away', async ({ page, context }, info) => {
  const errors = await open(page, context, info, true);
  const line = page.locator('[data-say-day]');
  await expect(line).toHaveAttribute('data-kind', 'rest', { timeout: 20_000 });
  await line.locator('[data-fh-why]').click();
  const dlg = page.locator('[data-fuerheute-why]');
  await expect(dlg).toBeVisible();
  await expect(dlg.locator('[data-fh-mut="normal"]')).toHaveAttribute('aria-checked', 'true');
  await dlg.locator('[data-fh-mut="bold"]').click();
  await dlg.locator('[data-fuerheute-done]').click();
  await expect(line).toHaveAttribute('data-kind', 'easy');
  await expect(line).toContainText('Ein lockerer Tag');
  // «Wrong for me» moved into the window «Why?» (Design-Potenzial, Noah «1-5a» 05.12.2026: one main button and «Not now» on the card)
  await expect(line.locator('[data-fh-no]')).toHaveCount(0);
  await line.locator('[data-fh-why]').click();
  await page.locator('[data-fuerheute-why] [data-fh-no]').click();
  await page.locator('[data-fh-reason="hard"]').click();
  await expect(page.locator('[data-say-day]')).toHaveCount(0);
  const stored = await page.evaluate(() => localStorage.getItem('fuerHeutePasst'));
  expect(JSON.parse(stored)).toHaveLength(1);
  expect(errors).toEqual([]);
});

test('Tagessatz: the evening card looks to tomorrow', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const data = homeFixture();
  Object.assign(data.tables, rows(false));
  data.tables.trips = []; // a tour tomorrow is named by the card «My tour», this test is about the plain evening card
  await openHome(page, context, info, { data, hour: 19 });
  await settle(page);
  const close = page.locator('dialog[open]').getByRole('button', { name: /Schliessen|Close/ });
  if (await close.count()) await close.first().click();
  const line = page.locator('[data-say-day]');
  await expect(line).toBeVisible({ timeout: 20_000 });
  await expect(line).toHaveAttribute('data-phase', 'tomorrow');
  await expect(line).toContainText('Für morgen');
  expect(errors).toEqual([]);
});

test('Tagessatz: a tour day tomorrow is named by My tour, the evening card does not say it twice', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const data = homeFixture();
  Object.assign(data.tables, rows(false));
  // the tour runs for four days and tomorrow is its third day
  data.tables.trips[0] = { ...data.tables.trips[0], startDate: day(-1), days: 4, title: 'test_data_gtp_ Alpentour' }; // the fixture mark: a name with another «test_data_» would be a test trip and Heute leaves it out
  await openHome(page, context, info, { data, hour: 19 });
  await settle(page);
  const close = page.locator('dialog[open]').getByRole('button', { name: /Schliessen|Close/ });
  if (await close.count()) await close.first().click();
  await expect(page.locator('[data-meinetour]')).toContainText('test_data_gtp_ Alpentour', { timeout: 20_000 });
  // Skitour-Klicktest B12 (Noah 19.12.2026): the card «For tomorrow» stays away while «My tour» names the same tour
  await expect(page.locator('[data-say-day][data-kind="next-tour"]')).toHaveCount(0);
  await expect(page.locator('main')).not.toContainText('Morgen ist offen');
  expect(errors).toEqual([]);
});

test('Tagessatz: Hat gepasst notes the yes once, from noon, and the card stays', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const data = homeFixture();
  Object.assign(data.tables, rows(false));
  await openHome(page, context, info, { data, hour: 15 });
  await settle(page);
  const close = page.locator('dialog[open]').getByRole('button', { name: /Schliessen|Close/ });
  if (await close.count()) await close.first().click();
  const line = page.locator('[data-say-day]');
  await expect(line).toBeVisible({ timeout: 20_000 });
  await line.locator('[data-fh-fit]').click();
  await expect(line.locator('[data-fh-fit-done]')).toContainText('Gemerkt');
  await expect(line.locator('[data-fh-fit]')).toHaveCount(0);
  await expect(line).toBeVisible();
  const stored = JSON.parse(await page.evaluate(() => localStorage.getItem('fuerHeutePasst')));
  expect(stored).toHaveLength(1);
  expect(stored[0].reason).toBe('ok');
  expect(errors).toEqual([]);
});

test('Tagessatz: before noon there is no Hat gepasst yet', async ({ page, context }, info) => {
  const data = homeFixture();
  Object.assign(data.tables, rows(false));
  await openHome(page, context, info, { data, hour: 9 });
  await settle(page);
  const line = page.locator('[data-say-day]');
  await expect(line).toBeVisible({ timeout: 20_000 });
  await expect(line.locator('[data-fh-fit]')).toHaveCount(0);
});
