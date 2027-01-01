// Bereich: Training, Woche und Challenge
// «Dein Draussen-Jahr» (Noah «5.1» 06.12.2026): the look back at the challenge Outdoors on its last day (31 December) and after:
// days, time outdoors, the longest run, the rainy days you went out anyway, a picture and a suggestion for the next goal.
// German, phone + desktop, fictional data only, the clock fixed (Europe/Zurich). SHOTS=<folder> saves pictures.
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
const dayAt = (i) => new Date(Date.UTC(2026, 10, 22 + i)).toISOString().slice(0, 10); // 22 Nov 2026 + i
const walk = (i, min) => ['activities', { id: `test_data_dj_walk${i}`, day: dayAt(i), kind: 'hike', type: 'Walk', name: 'Test walk', movingS: min * 60, km: 5, hm: 0, hist: null }];
const outdoor = ['settings', { key: 'outdoor', value: { name: 'Outdoors', goalMin: 60, from: '2026-11-22', until: '2026-12-31', hand: {}, stopped: false, closed: false, no: null } }];
// 40 days: 3 missed (25 Nov: 30 min, 3 Dec: 10 min, 10 Dec: nothing), the last day (31 Dec) reached
const MINS = Array.from({ length: 40 }, (_, i) => 60 + (i % 5) * 10);
MINS[3] = 30;
MINS[11] = 10;
MINS[18] = 0;
const ROWS = [outdoor, ...MINS.map((m, i) => (m > 0 ? walk(i, m) : null)).filter(Boolean)];
// rain: 24 Nov (reached), 25 Nov (missed), 3 Dec (missed), 4 Dec (reached), 4 mm and more
const RAIN = { [dayAt(2)]: { rainMm: 5 }, [dayAt(3)]: { rainMm: 3 }, [dayAt(11)]: { rainMm: 2 }, [dayAt(12)]: { rainMm: 1.5 }, [dayAt(5)]: { rainMm: 0.2 } };
const WEATHER = ['meta', { key: 'dayWeather', fetchedDay: '2026-12-31', place: { lat: 47, lon: 8 }, days: RAIN }];

async function start(page, context, iso, rows) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date(iso));
  await page.goto('./');
  await ready(page);
  await put(page, rows);
  await page.reload();
  await ready(page);
}

test('On the last day the card offers the look back, with the numbers, the picture and the suggestion for the next goal', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, '2026-12-31T18:00:00+01:00', [...ROWS, WEATHER]);
  await page.goto('./#/flow/challenges');
  await ready(page);
  const open = page.locator('[data-outdoor-card] [data-outdoor-year-open]');
  await expect(open).toBeVisible({ timeout: 20000 });
  await expect(open).toContainText('Dein Draussen-Jahr');
  await shot(page, info, 'DJ1-karte', page.locator('[data-outdoor-card]'));
  await open.click();
  const dlg = page.locator('dialog[data-outdoor-year]');
  await expect(dlg.locator('[data-year-days]')).toContainText('37 von 40 Tagen geschafft', { timeout: 20000 });
  await expect(dlg.locator('[data-year-streak]')).toContainText('Tage in Folge');
  await expect(dlg.locator('[data-year-rain]')).toContainText('2 von 4 Regentagen'); // 0.2 mm is dry
  await expect(dlg.locator('[data-year-next]')).toContainText('75 Minuten'); // 37 of 40 days: a little more
  await expect(dlg).not.toContainText('verpasst');
  await expect(dlg.locator('[data-year-partial]')).toContainText('bis jetzt'); // on the last day itself the numbers are «so far»
  await expect(dlg.locator('[data-year-save]')).toHaveAttribute('href', /^blob:/, { timeout: 20000 });
  await shot(page, info, 'DJ2-fenster', dlg);
  // the suggestion opens the start window with the goal and 30 days from the day after the end
  await dlg.locator('[data-year-next-go]').click();
  const sheet = page.locator('dialog.oc-sheet');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('input.num')).toHaveValue('75');
  expect(errors).toEqual([]);
});

test('Without any weather the rainy-day line stays away; over, the challenge is one line on Heute and a row under «Vorbei» on Challenges', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, '2027-01-02T10:00:00+01:00', ROWS);
  // Aktiv (Heute shows «Starte hier» for this empty fixture): ONE line for 7 days (Noah «1a» 01.01.2027), no big card, nothing to close
  await page.goto('./#/flow');
  await ready(page);
  const line = page.locator('[data-outdoor-over-line]');
  await expect(line).toBeVisible({ timeout: 20000 });
  await expect(line).toContainText('vorbei');
  await expect(line).toContainText('37 von 40 Tagen geschafft');
  await expect(page.locator('[data-outdoor-close]')).toHaveCount(0);
  await line.locator('[data-outdoor-year-open]').click();
  const dlg = page.locator('dialog[data-outdoor-year]');
  await expect(dlg.locator('[data-year-days]')).toContainText('37 von 40 Tagen geschafft', { timeout: 20000 });
  await expect(dlg.locator('[data-year-rain]')).toHaveCount(0);
  await dlg.getByRole('button', { name: 'Schliessen' }).first().click();
  await expect(dlg).toHaveCount(0);
  // Challenges: «Läuft jetzt» has no card for it, «Vorbei (1)» is one closed line, the row keeps the look back (without the start button)
  await page.goto('./#/flow/challenges');
  await ready(page);
  await expect(page.locator('[data-outdoor-card]')).toHaveCount(0);
  const fold = page.locator('[data-challenges-over]');
  await expect(fold.locator('[data-challenges-over-toggle]')).toContainText('Vorbei (1)', { timeout: 20000 });
  await fold.locator('[data-challenges-over-toggle]').click();
  const row = page.locator('[data-outdoor-over-row]');
  await expect(row).toBeVisible();
  await shot(page, info, 'DJ3-vorbei', row);
  await row.locator('[data-outdoor-year-open]').click();
  await expect(page.locator('dialog[data-outdoor-year] [data-year-days]')).toContainText('37 von 40 Tagen geschafft', { timeout: 20000 });
  await expect(page.locator('dialog[data-outdoor-year] [data-year-next]')).toBeVisible();
  await expect(page.locator('dialog[data-outdoor-year] [data-year-next-go]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('A week after the end the line is gone from Heute and Aktiv; the row under «Vorbei» stays', async ({ page, context }) => {
  await start(page, context, '2027-01-09T10:00:00+01:00', ROWS);
  await page.goto('./#/');
  await ready(page);
  await expect(page.locator('[data-outdoor-over-line]')).toHaveCount(0);
  await page.goto('./#/flow');
  await ready(page);
  await expect(page.locator('[data-outdoor-card]')).toHaveCount(0);
  await page.goto('./#/flow/challenges');
  await ready(page);
  await page.locator('[data-challenges-over-toggle]').click();
  await expect(page.locator('[data-outdoor-over-row]')).toBeVisible({ timeout: 20000 });
});

test('Before the last day there is no look back', async ({ page, context }) => {
  await start(page, context, '2026-12-30T18:00:00+01:00', ROWS);
  await page.goto('./#/flow/challenges');
  await ready(page);
  await expect(page.locator('[data-outdoor-card]')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('[data-outdoor-year-open]')).toHaveCount(0);
});
