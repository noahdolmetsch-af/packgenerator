// Bereich: Training, Woche und Challenge
// «Kürzen» (Noah 01.01.2027): a treadmill workout of the watch that ran on after the stop was forgotten is shortened to the part that was the workout: the app
// suggests the minute from the pulse curve, the window shortens by hand, the numbers follow («ca.»), the tick follows, Undo and «ganze Aufzeichnung» take it back.
// German, phone + desktop, fictional data, the clock on Friday 9 October 2026 (Zurich is UTC+2 then). With SHOTS_DIR the pictures for Noah are written.
import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';

const SHOTS = process.env.SHOTS_DIR ?? null;
const DAY = addDays(TODAY, -1);
const KEY = 'test_kuerzen_key';
const RUN = { type: 'TREADMILL', name: 'Laufband, Joggen', start: '12:45', end: '14:22', min: 97, km: 11.49, kcal: 827, steps: 10615, hr: 135, azm: 131 };
const ID = encodeURIComponent(`${DAY}|12:45|TREADMILL`);
const TICK_ID = `fl-fbl-${DAY}-1245`;

/** 58 minutes hard (around 160), then 39 minutes of easy walking (around 100): the stop was forgotten. */
const curve = Array.from({ length: 101 }, (_, m) => [m, m < 3 ? 100 + m * 20 : m < 58 ? 156 + ((m * 7) % 11) : m < 60 ? 125 : 92 + ((m * 5) % 10)]);

const frame = async (page, info, name, sel) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await page.locator(sel).first().scrollIntoViewIfNeeded();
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
  const asked = [];
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'GET, POST, OPTIONS' };
  await context.route(/packgen-three\.vercel\.app\/api\/google/, async (route) => {
    const req = route.request();
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    asked.push(new URL(req.url()).searchParams.get('step'));
    return route.fulfill({ status: 200, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify({ ok: true, curve, stepS: 60, avg: 135, max: 173, n: 101, endMin: 97, tailS: 180 }) });
  });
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
    healthDays: [{ date: DAY, exercises: [RUN], restingHr: 50, steps: 12000 }],
    flowLog: [{ id: TICK_ID, actId: 'run', day: DAY, at: `${DAY}T10:45:00.000Z`, n: 1, min: 97, via: 'fitbit', auto: true }],
  });
  await page.goto(`./#/flow/training/w/${ID}`);
  await page.reload();
  await ready(page);
  return { asked, errors };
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

test('Kürzen: the app suggests the end from the pulse, one tap shortens, numbers and tick follow, Undo takes it back', async ({ page, context }, info) => {
  const { errors } = await open(page, context);
  await expect(page.locator('[data-val="min"]')).toContainText('1 h 37');
  await expect(page.locator('[data-val="km"]')).toContainText('11.49');
  const sug = page.locator('[data-kuerzen-suggest]');
  await expect(sug).toBeVisible();
  await expect(sug).toContainText('Der Puls fällt nach Minute');
  await frame(page, info, 'kuerzen-1-vorschlag', '[data-kuerzen-suggest]');
  await page.locator('[data-kuerzen-suggest-yes]').click();
  await expect(page.locator('[data-val="min"]')).toContainText(/5[6-9] min|0 h 5[6-9]/);
  await expect(page.locator('[data-val="min"]')).toContainText('Gekürzt');
  await expect(page.locator('[data-val="km"]')).toContainText('ca.');
  await expect(page.locator('[data-val="kcal"]')).toContainText('ca.');
  await expect(sug).toHaveCount(0);
  await expect.poll(() => tickMin(page)).toBeLessThan(62);
  await frame(page, info, 'kuerzen-3-gekuerzt', '[data-section="values"]');
  // Undo (the message offers it for a few seconds)
  await page.getByRole('button', { name: /Rückgängig/ }).first().click();
  await expect(page.locator('[data-val="min"]')).toContainText('1 h 37');
  await expect.poll(() => tickMin(page)).toBe(97);
  expect(errors).toEqual([]);
});

test('Kürzen: the window shortens by hand, fits the screen, and the whole recording can be taken back', async ({ page, context }, info) => {
  await open(page, context);
  await page.locator('[data-kuerzen-suggest-no]').click();
  await expect(page.locator('[data-kuerzen-suggest]')).toHaveCount(0);
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-kuerzen-suggest]')).toHaveCount(0); // «Nein danke» stays
  await page.locator('[data-kuerzen-open]').click();
  const sheet = page.locator('[data-kuerzen-sheet]');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('[data-kuerzen-chart]')).toBeVisible();
  await page.locator('[data-kuerzen-b]').fill('60');
  await page.locator('[data-kuerzen-a]').fill('5');
  await expect(sheet.locator('[data-kuerzen-result]')).toContainText('55 min');
  await expect(sheet.locator('[data-kuerzen-result]')).toContainText('Puls in diesem Teil');
  // nothing is cut off: the main button lies whole inside the screen
  const box = await sheet.locator('[data-kuerzen-save]').boundingBox();
  const vp = page.viewportSize();
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(vp.height);
  await frame(page, info, 'kuerzen-2-fenster', '[data-kuerzen-sheet]');
  await sheet.locator('[data-kuerzen-save]').click();
  await expect(page.locator('[data-val="min"]')).toContainText('55 min');
  await expect(page.locator('[data-section="curve"]')).toBeVisible();
  await page.locator('[data-section="curve"]').scrollIntoViewIfNeeded();
  await frame(page, info, 'kuerzen-4-kurve-danach', '[data-section="curve"]');
  await expect.poll(() => tickMin(page)).toBe(55);
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-val="min"]')).toContainText('55 min'); // kept
  await page.locator('[data-kuerzen-back]').click();
  await expect(page.locator('[data-val="min"]')).toContainText('1 h 37');
  await expect.poll(() => tickMin(page)).toBe(97);
});
