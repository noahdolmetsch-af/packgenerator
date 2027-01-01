// Bereich: Training, Woche und Challenge
// «Kürzen» für eine Strava-Aktivität (Noah 01.01.2027 «2a», «4a»): a run whose timer ran on after the stop was forgotten is shortened to the part that was the run:
// the page suggests the minute from the pulse curve, the window shortens by hand, time, pulse and zones follow, distance reads «ca.», the tick follows, Undo and
// «Ganze Aufzeichnung» take it back. German, phone + desktop, fictional data, the clock on Friday 9 October 2026. With SHOTS_DIR the pictures for Noah are written.
import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';

const SHOTS = process.env.SHOTS_DIR ?? null;
const DAY = addDays(TODAY, -1);
const KEY = 'test_strava_kuerzen_key';
const ID = 'kz-lauf-1';
const TICK_ID = `fl-strava-${ID}`;

/** 58 minutes hard (around 160), then 39 minutes of easy walking (around 100): the stop was forgotten. */
const curve = Array.from({ length: 98 }, (_, m) => [m, m < 3 ? 100 + m * 20 : m < 58 ? 156 + ((m * 7) % 11) : m < 60 ? 125 : 92 + ((m * 5) % 10)]);
const hist = {};
for (const [, b] of curve) hist[b] = (hist[b] ?? 0) + 60;
const ACT = {
  id: ID, day: DAY, time: '12:45', start: `${DAY}T10:45:00Z`, name: 'Morgenlauf', type: 'Run', kind: 'run', km: 11.5, hm: 60, movingS: 5820, elapsedS: 5820,
  hrAvg: 128, hrMax: 172, kcal: 830, spdAvg: 7.1, commute: false, trainer: false, gearId: null, curve, hist, detail: `${DAY}T20:00:00.000Z`, dv: 7,
};

const frame = async (page, info, name, sel) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await page.evaluate((s) => {
    const el = document.querySelector(s);
    if (el) {
      el.style.setProperty('outline', '3px solid #e8590c', 'important');
      el.scrollIntoView({ block: 'center' });
    }
  }, sel);
  if (info.project.name === 'phone') return void (await page.screenshot({ path: `${SHOTS}/${name}-390.png` }));
  await page.screenshot({ path: `${SHOTS}/${name}-1440x900.png` });
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.screenshot({ path: `${SHOTS}/${name}-1440x800.png` });
  await page.setViewportSize({ width: 1440, height: 900 });
};

async function open(page, context) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript((key) => {
    localStorage.setItem('lang', 'de');
    localStorage.setItem('pg.strava.key', key);
    localStorage.setItem('whatsnew.seen', '9.9.9');
  }, KEY);
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow');
  await ready(page);
  await put(page, {
    activities: [ACT],
    flowLog: [{ id: TICK_ID, actId: 'run', day: DAY, at: ACT.start, n: 1, min: 97, via: 'strava', stravaId: ID }],
  });
  await page.goto(`./#/flow/training/a/${ID}`);
  await page.reload();
  await ready(page);
  return { errors };
}

const tickMin = (page) =>
  page.evaluate(
    (id) =>
      new Promise((ok) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const g = r.result.transaction('flowLog').objectStore('flowLog').get(id);
          g.onsuccess = () => (r.result.close(), ok(g.result?.min ?? null));
        };
      }),
    TICK_ID,
  );

test('Strava kuerzen: the page suggests the end from the pulse, one tap shortens, numbers and tick follow, Undo takes it back', async ({ page, context }, info) => {
  const { errors } = await open(page, context);
  await expect(page.locator('[data-val="moving"]')).toContainText('1 h 37');
  await expect(page.locator('[data-val="km"]')).toContainText('11.5');
  const sug = page.locator('[data-kuerzen-suggest]');
  await expect(sug).toBeVisible();
  await expect(sug).toContainText('Der Puls fällt nach Minute');
  await frame(page, info, 'strava-kuerzen-1-vorschlag', '[data-kuerzen-suggest]');
  await page.locator('[data-kuerzen-suggest-yes]').click();
  await expect(page.locator('[data-val="moving"]')).toContainText('Gekürzt');
  await expect(page.locator('[data-val="moving"]')).toContainText(/5[6-9] min|0 h 5[6-9]/);
  await expect(page.locator('[data-val="km"]')).toContainText('ca.');
  await expect(page.locator('[data-val="kcal"]')).toContainText('ca.');
  await expect(sug).toHaveCount(0);
  await expect.poll(() => tickMin(page)).toBeLessThan(62);
  await frame(page, info, 'strava-kuerzen-3-gekuerzt', '[data-section="values"]');
  await page.getByRole('button', { name: /Rückgängig/ }).first().click();
  await expect(page.locator('[data-val="moving"]')).toContainText('1 h 37');
  await expect.poll(() => tickMin(page)).toBe(97);
  expect(errors).toEqual([]);
});

test('Strava kuerzen: the window shortens by hand, fits the screen, and the whole recording can be taken back', async ({ page, context }, info) => {
  await open(page, context);
  await page.locator('[data-kuerzen-suggest-no]').click();
  await expect(page.locator('[data-kuerzen-suggest]')).toHaveCount(0);
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-kuerzen-suggest]')).toHaveCount(0); // «Nein danke» stays
  await page.locator('[data-kuerzen-open]').click();
  const sheet = page.locator('[data-kuerzen-sheet]');
  await expect(sheet).toBeVisible();
  await expect(sheet).toContainText('Strava');
  await expect(sheet.locator('[data-kuerzen-chart]')).toBeVisible();
  await page.locator('[data-kuerzen-b]').fill('60');
  await page.locator('[data-kuerzen-a]').fill('5');
  await expect(sheet.locator('[data-kuerzen-result]')).toContainText('55 min');
  await expect(sheet.locator('[data-kuerzen-result]')).toContainText('Puls in diesem Teil');
  const box = await sheet.locator('[data-kuerzen-save]').boundingBox();
  const vp = page.viewportSize();
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(vp.height);
  await frame(page, info, 'strava-kuerzen-2-fenster', '[data-kuerzen-sheet]');
  await sheet.locator('[data-kuerzen-save]').click();
  await expect(page.locator('[data-val="moving"]')).toContainText('55 min');
  await expect(page.locator('[data-val="hr"]')).toContainText(/1[5-6]\d/); // the pulse of the part, not the 128 of the whole recording
  await expect.poll(() => tickMin(page)).toBe(55);
  await frame(page, info, 'strava-kuerzen-4-kurve-danach', '[data-section="curve"]');
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-val="moving"]')).toContainText('55 min'); // kept
  await page.locator('[data-kuerzen-back]').click();
  await expect(page.locator('[data-val="moving"]')).toContainText('1 h 37');
  await expect(page.locator('[data-val="hr"]')).toContainText('128');
  await expect.poll(() => tickMin(page)).toBe(97);
});
