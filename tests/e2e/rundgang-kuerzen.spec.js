// Bereich: Training, Woche und Challenge
// «Kürzen» auch von der Tour und vom Haken aus (Noah 01.01.2027 «b», Rundgang): the page of a tour («…» › «Kürzen …») and the page of a tick («Timer nicht angehalten?»)
// open the window of the activity at once; a time corrected by hand on the tour («Korrigieren») does not win over the cut. German, phone + desktop, fictional data.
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

async function open(page, context, hash, own = null) {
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
    activities: [own ? { ...ACT, own } : ACT],
    flowLog: [{ id: TICK_ID, actId: 'run', day: DAY, at: ACT.start, n: 1, min: 97, via: 'strava', stravaId: ID }],
  });
  await page.goto(`./#${hash}`);
  await page.reload();
  await ready(page);
  return { errors };
}


const rowOf = (page) =>
  page.evaluate(
    (id) =>
      new Promise((ok) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const g = r.result.transaction('activities').objectStore('activities').get(id);
          g.onsuccess = () => (r.result.close(), ok(g.result ?? {}));
        };
      }),
    ID,
  );

test('Rundgang: the menu of the tour opens the window to shorten, and a time corrected by hand gives way to the cut', async ({ page, context }, info) => {
  const { errors } = await open(page, context, `/tour/${encodeURIComponent(`a:${ID}`)}`, { movingS: 5400 });
  await page.getByRole('button', { name: /^Mehr zu/ }).first().click();
  await frame(page, info, 'rundgang-1-tour-menue', '[role="menu"]');
  await page.getByRole('menuitem', { name: /^Kürzen/ }).click();
  const sheet = page.locator('[data-kuerzen-sheet]');
  await expect(sheet).toBeVisible();
  await expect(page).toHaveURL(/training\/a\/kz-lauf-1$/); // the address is the plain page again
  await frame(page, info, 'rundgang-2-fenster-von-tour', '[data-kuerzen-sheet]');
  await page.locator('[data-kuerzen-b]').fill('60');
  await page.locator('[data-kuerzen-a]').fill('5');
  await sheet.locator('[data-kuerzen-save]').click();
  await expect(page.locator('[data-val="moving"]')).toContainText('55 min');
  expect((await rowOf(page)).own?.movingS).toBeUndefined(); // the 1 h 30 typed by hand on the tour no longer wins over the cut
  await page.goto(`./#/tour/${encodeURIComponent(`a:${ID}`)}`);
  await expect(page.locator('[data-tour-values]')).toContainText('55 min'); // the tour shows the cut time
  await page.goBack();
  await page.locator('[data-kuerzen-back]').click();
  await expect(page.locator('[data-kuerzen-back]')).toHaveCount(0); // no longer shortened
  await expect(page.locator('[data-val="moving"]')).toContainText('1 h 37');
  expect((await rowOf(page)).own?.movingS).toBe(5400); // the hand-made time comes back with the whole recording
  expect(errors).toEqual([]);
});

test('Rundgang: the tick offers «Timer nicht angehalten?» and the window opens on the page of the activity', async ({ page, context }, info) => {
  const { errors } = await open(page, context, `/flow/geschafft?e=${TICK_ID}`);
  const link = page.locator('[data-geschafft-kuerzen]');
  await expect(link).toBeVisible();
  await frame(page, info, 'rundgang-3-haken-link', '[data-geschafft-kuerzen]');
  await link.click();
  await expect(page.locator('[data-kuerzen-sheet]')).toBeVisible();
  await expect(page.locator('[data-kuerzen-chart]')).toBeVisible();
  await frame(page, info, 'rundgang-4-fenster-von-haken', '[data-kuerzen-sheet]');
  expect(errors).toEqual([]);
});

test('Rundgang: a tick made from a workout of the watch offers the same link to the workout page', async ({ page, context }) => {
  const WDAY = DAY;
  const RUN = { type: 'TREADMILL', name: 'Laufband, Joggen', start: '12:45', end: '14:22', min: 97, km: 11.49, kcal: 827, steps: 10615, hr: 135, azm: 131 };
  const { errors } = await open(page, context, '/flow', null);
  await put(page, {
    healthDays: [{ date: WDAY, exercises: [RUN], restingHr: 50, steps: 12000 }],
    flowLog: [{ id: `fl-fbl-${WDAY}-1245`, actId: 'run', day: WDAY, at: `${WDAY}T10:45:00.000Z`, n: 1, min: 97, via: 'fitbit', auto: true }],
  });
  await page.goto(`./#/flow/geschafft?e=fl-fbl-${WDAY}-1245`);
  await page.reload();
  await ready(page);
  const link = page.locator('[data-geschafft-kuerzen]');
  await expect(link).toBeVisible();
  await link.click();
  await expect(page).toHaveURL(/training\/w\/[^?]*$/);
  await expect(page.locator('[data-kuerzen-sheet]')).toBeVisible();
  expect(errors).toEqual([]);
});
