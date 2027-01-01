// Bereich: Training, Woche und Challenge
// «Tempo» auf dem Laufband (Noah 01.01.2027): a treadmill workout of the watch asks once «Mit welchem Tempo?» (the speed from the note is offered), the distance
// becomes speed × time, several sections add up, everything can be taken back. German, phone + desktop, fictional data, the clock on Friday 9 October 2026.
// With SHOTS_DIR the pictures for Noah are written.
import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';

const SHOTS = process.env.SHOTS_DIR ?? null;
const DAY = addDays(TODAY, -1);
const KEY = 'test_tempo_key';
const RUN = { type: 'TREADMILL', name: 'Laufband, Joggen', start: '12:45', end: '14:22', min: 97, km: 11.49, kcal: 827, steps: 10615, hr: 135, azm: 131 };
const ID = encodeURIComponent(`${DAY}|12:45|TREADMILL`);
const TICK_ID = `fl-fbl-${DAY}-1245`;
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

async function open(page, context, { nocut = false, run = RUN, pulse = curve } = {}) {
  const asked = [];
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'GET, POST, OPTIONS' };
  await context.route(/packgen-three\.vercel\.app\/api\/google/, async (route) => {
    const req = route.request();
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    asked.push(new URL(req.url()).searchParams.get('step'));
    return route.fulfill({ status: 200, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify({ ok: true, curve: pulse, stepS: 60, avg: 135, max: 173, n: pulse.length, endMin: run.min, tailS: 180 }) });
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
    settings: [{ key: 'training.healthfeel', value: { v: 1, map: { [`${DAY}|12:45|TREADMILL`]: { n: 'Tempo: 10.9 km/h // Hammer. 1h Laufband mit Spengler Cup schauen', ...(nocut ? { nocut: true } : {}) } } } }],
    healthDays: [{ date: DAY, exercises: [run], restingHr: 50, steps: 12000 }],
    flowLog: [{ id: TICK_ID, actId: 'run', day: DAY, at: `${DAY}T10:45:00.000Z`, n: 1, min: 97, via: 'fitbit', auto: true }],
  });
  await page.goto(`./#/flow/training/w/${ID}`);
  await page.reload();
  await ready(page);
  return { asked, errors };
}


test('Tempo: the question offers the speed of the note, the distance becomes speed times time, Undo and «Strecke der Uhr» take it back', async ({ page, context }, info) => {
  const { errors } = await open(page, context, { nocut: true }); // the whole recording counts: 1 h 37
  await expect(page.locator('[data-val="km"]')).toContainText('11.49');
  const ask = page.locator('[data-tempo-ask]');
  await expect(ask).toBeVisible();
  await expect(ask).toContainText('Mit welchem Tempo');
  await expect(ask.locator('[data-tempo-ask-v]')).toHaveAttribute('placeholder', '10.9');
  await frame(page, info, 'tempo-1-frage', '[data-tempo-ask]');
  await ask.locator('[data-tempo-ask-yes]').click(); // an empty field takes the speed of the note
  await expect(page.locator('[data-val="tempo"]')).toContainText('10.9 km/h');
  await expect(page.locator('[data-val="tempo"]')).toContainText('5′30″');
  await expect(page.locator('[data-val="km"]')).toContainText('17.62'); // 10.9 km/h × 97 min
  await expect(page.locator('[data-val="km"]')).not.toContainText('ca.');
  await expect(ask).toHaveCount(0);
  await frame(page, info, 'tempo-4-danach', '[data-section="values"]');
  await page.getByRole('button', { name: /Rückgängig/ }).first().click();
  await expect(page.locator('[data-val="km"]')).toContainText('11.49');
  await expect(page.locator('[data-val="tempo"]')).toHaveCount(0);
  await expect(ask).toBeVisible();
  // once more, then the button under the numbers takes the speed back
  await ask.locator('[data-tempo-ask-v]').fill('11,5');
  await ask.locator('[data-tempo-ask-yes]').click();
  await expect(page.locator('[data-val="km"]')).toContainText('18.59'); // 11.5 × 97 / 60
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-val="tempo"]')).toContainText('11.5 km/h'); // kept
  await page.locator('[data-tempo-back]').click();
  await expect(page.locator('[data-val="km"]')).toContainText('11.49');
  expect(errors).toEqual([]);
});

test('Tempo: sections add up, follow a cut, fit the screen, and «Nein danke» is kept', async ({ page, context }, info) => {
  await open(page, context);
  await page.locator('[data-kuerzen-suggest-yes]').click(); // 58 minutes count
  await expect(page.locator('[data-val="min"]')).toContainText('Gekürzt');
  await page.locator('[data-tempo-open]').click();
  const sheet = page.locator('[data-tempo-sheet]');
  await expect(sheet).toBeVisible();
  await sheet.locator('[data-tempo-v="0"]').fill('10.9');
  await expect(sheet.locator('[data-tempo-result]')).toContainText('10.54 km');
  await frame(page, info, 'tempo-2-fenster', '[data-tempo-sheet]');
  await sheet.locator('[data-tempo-add]').click(); // one section becomes two: 29 + 29 minutes
  await expect(sheet.locator('[data-tempo-seg]')).toHaveCount(2);
  await sheet.locator('[data-tempo-m="0"]').fill('30');
  await sheet.locator('[data-tempo-v="0"]').fill('10');
  await sheet.locator('[data-tempo-m="1"]').fill('28');
  await sheet.locator('[data-tempo-v="1"]').fill('12');
  await expect(sheet.locator('[data-tempo-result]')).toContainText('10.6 km'); // 5 + 5.6
  await expect(sheet.locator('[data-tempo-sum]')).toContainText('58 von 58');
  const box = await sheet.locator('[data-tempo-save]').boundingBox();
  const vp = page.viewportSize();
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(vp.height);
  await frame(page, info, 'tempo-3-abschnitte', '[data-tempo-sheet]');
  await sheet.locator('[data-tempo-save]').click();
  await expect(page.locator('[data-val="km"]')).toContainText('10.6');
  await expect(page.locator('[data-val="tempo"]')).toContainText('Ø Tempo');
  await expect(page.locator('[data-val="tempo"]')).toContainText('11 km/h'); // 10.6 km in 58 min
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-val="km"]')).toContainText('10.6'); // kept
  // the window opens with the two sections, «Strecke der Uhr nehmen» takes the speed back
  await page.locator('[data-tempo-open]').click();
  await expect(page.locator('[data-tempo-seg]')).toHaveCount(2);
  await page.locator('[data-tempo-reset]').click();
  await expect(page.locator('[data-val="tempo"]')).toHaveCount(0);
  await expect(page.locator('[data-val="km"]')).toContainText('ca.'); // the cut guess of the watch is back
});

test('Tempo: «Nein danke» is kept and the button stays', async ({ page, context }) => {
  await open(page, context);
  await page.locator('[data-tempo-ask-no]').click();
  await expect(page.locator('[data-tempo-ask]')).toHaveCount(0);
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-tempo-ask]')).toHaveCount(0);
  await expect(page.locator('[data-tempo-open]')).toBeVisible();
});

/** Warm-up 10 min easy, 5 x (2 min hard + 2 min easy), 10 min easy: 40 minutes of intervals (the pulse follows with a ramp of one minute). */
const intervals = (() => {
  const parts = [[10, 122], ...Array.from({ length: 5 }, () => [[2, 165], [2, 125]]).flat(), [10, 120]];
  const out = [];
  let m = 0;
  let prev = 100;
  for (const [len, bpm] of parts) {
    for (let i = 0; i < len; i++) out.push([m++, i === 0 ? Math.round((prev + bpm) / 2) : bpm]);
    prev = bpm;
  }
  return out;
})();

test('Tempo: a template fills the sections, the pulse suggests them, one speed per level gives the distance', async ({ page, context }, info) => {
  const run = { ...RUN, min: 40, end: '13:25', km: 5.2, kcal: 380, steps: 4300 };
  await open(page, context, { nocut: true, run, pulse: intervals });
  await page.locator('[data-tempo-open]').click();
  const sheet = page.locator('[data-tempo-sheet]');
  await expect(sheet.locator('[data-tempo-vorlagen]')).toBeVisible();
  await sheet.locator('[data-tempo-vorlage="short"]').click();
  await expect(sheet.locator('[data-tempo-seg]').first()).toBeVisible();
  await expect(sheet.locator('[data-tempo-level="e"]')).toBeVisible();
  await expect(sheet.locator('[data-tempo-level="h"]')).toBeVisible();
  await expect(sheet.locator('[data-tempo-level="m"]')).toHaveCount(0);
  await sheet.locator('[data-tempo-level="e"]').fill('9');
  await sheet.locator('[data-tempo-level="h"]').fill('13');
  // 10 min warm-up + 4 x (2 hard + 2 easy) + easy rest: 40 minutes in all
  await expect(sheet.locator('[data-tempo-sum]')).toContainText('40 von 40');
  await expect(sheet.locator('[data-tempo-result]')).toContainText('Strecke:');
  await frame(page, info, 'tempo-5-vorlage', '[data-tempo-sheet]');
  // the suggestion from the pulse: the curve shows warm-up, five hard stretches and a cool-down
  await sheet.locator('[data-tempo-puls]').click();
  const rows = await sheet.locator('[data-tempo-seg]').count();
  expect(rows).toBeGreaterThanOrEqual(9);
  expect(rows).toBeLessThanOrEqual(12);
  await expect(sheet.locator('[data-tempo-level="e"]')).toHaveValue('9'); // the speeds typed stay
  await expect(sheet.locator('[data-tempo-sum]')).toContainText('40 von 40');
  await frame(page, info, 'tempo-6-puls', '[data-tempo-sheet]');
  const box = await sheet.locator('[data-tempo-save]').boundingBox();
  const vp = page.viewportSize();
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(vp.height);
  await sheet.locator('[data-tempo-save]').click();
  await expect(page.locator('[data-val="tempo"]')).toContainText('Ø Tempo');
  const km = Number((await page.locator('[data-val="km"] b').innerText()).replace(/[^0-9.]/g, ''));
  expect(km).toBeGreaterThan(5.5); // 40 min between 9 and 13 km/h: 6 to 8.7 km
  expect(km).toBeLessThan(8.7);
});

test('Tempo: a flat pulse gives no suggestion from the pulse', async ({ page, context }) => {
  await open(page, context, { nocut: true, pulse: Array.from({ length: 97 }, (_, m) => [m, 128 + (m % 3)]) });
  await page.locator('[data-tempo-open]').click();
  await expect(page.locator('[data-tempo-vorlagen]')).toBeVisible();
  await expect(page.locator('[data-tempo-puls]')).toHaveCount(0);
  await page.locator('[data-tempo-vorlage="zone2"]').click();
  await expect(page.locator('[data-tempo-v="0"]')).toBeVisible(); // one section: the simple field
});
