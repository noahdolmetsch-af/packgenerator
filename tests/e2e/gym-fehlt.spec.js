// Bereich: Auswerten und Analyse
// «Fehlende Gym-Einheiten» (Noah 27.11.2026 «1a 2a 3a 4a»): the watch workouts «Sport» and «Aerobic Workout» are suggested for the gym, the card
// «Zählen?» stands on Aktiv, a quiet line on Heute points to it, a sport that is in the list twice offers «Merge …», and the tick history starts
// with 30 days. Since 30.11.2026 clear workouts count by themselves, so these stand in September, before the first day counted by itself. Fictional data only; the clock stands on Friday 9 October 2026; German UI, phone + desktop.
// SHOTS=<folder> saves pictures (Handy 390 / Computer 1440).
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { D0, put } from './aktiv-fixture.js';
import { flowSeeded } from './wall-fixture.js';
import { ready } from './settle.js';
import { openHome, homeFixture } from './home0460-fixture.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');
const press = (loc, info) => (info.project.name === 'phone' ? loc.tap() : loc.click());
const SHOTS = process.env.SHOTS || '';

const ex = (name, start, min, extra = {}) => ({ type: 'OTHER', name, start, end: '20:00', min, ...extra });
const ROWS = {
  healthDays: [
    { date: '2026-09-17', exercises: [ex('Sport', '10:00', 60, { hr: 112 })], src: 'google', at: '2026-10-07T08:00:00Z' },
    { date: '2026-09-15', exercises: [ex('Aerobic Workout', '12:00', 61, { hr: 103 })], src: 'google', at: '2026-10-05T08:00:00Z' },
    { date: '2026-09-16', exercises: [ex('Sport', '09:00', 3)], src: 'google', at: '2026-10-06T08:00:00Z' },
  ],
  // an own «Gym» next to the standard one; the own one is the one with ticks
  flowActs: [{ id: 'act-test-gym', name: 'Gym', icon: 'pushup', ring: 'move', goals: [{ id: 'g', count: 1, days: 7 }], order: 0, perTap: 1, minMin: 0, paused: false, season: null, counts: [] }],
  // the older days were decided before (taken back with Undo): they are asked about again, the card still works (Noah 06.12.2026, once-only count: fitbitauto.js countOlder)
  settings: [{ key: 'fitbit.olderCounted', value: { day: '2026-10-09', n: 0, ids: [] } }],
  flowLog: [
    { id: 'test_gym_1', actId: 'act-test-gym', day: '2026-10-01', at: '2026-10-01T18:00:00+02:00', n: 1 },
    { id: 'test_gym_2', actId: 'act-test-gym', day: '2026-10-02', at: '2026-10-02T18:00:00+02:00', n: 1 },
  ],
};

async function open(page, context, hash = '#/flow') {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/flow');
  await ready(page);
  await flowSeeded(page);
  await put(page, ROWS);
  await page.goto(`./${hash}`);
  await page.reload();
  await ready(page);
  return errors;
}
const shot = async (page, info, name) => {
  if (!SHOTS) return;
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${SHOTS}/${name}-${info.project.name === 'phone' ? 390 : 1440}.png` });
};
const fitbitTicks = (page) => page.evaluate(async () => {
  const db = await new Promise((res) => { const r = indexedDB.open('pack-generator'); r.onsuccess = () => res(r.result); });
  const all = await new Promise((res) => { const r = db.transaction('flowLog').objectStore('flowLog').getAll(); r.onsuccess = () => res(r.result); });
  db.close();
  return all.filter((e) => e.via === 'fitbit').map((e) => ({ actId: e.actId, day: e.day, min: e.min })).sort((a, b) => a.day.localeCompare(b.day));
});

test('Gym: Sport and Aerobic Workout of the watch are on Aktiv under the tiles and count for the used gym', async ({ page, context }, info) => {
  const errors = await open(page, context);
  const card = page.locator('[data-fitbit-zaehlen]');
  await expect(card).toBeVisible();
  await press(card.locator('[data-fz-single] summary'), info);
  // the own gym has ticks, so it wins over the standard one; the 3 minute workout is noise
  await expect(card.locator('[data-fz-sport="act-test-gym"] [data-fz-row]')).toHaveCount(2);
  await expect(card.locator('[data-fz-sport]')).toHaveCount(1);
  // under the tiles, not above them
  const below = await page.evaluate(() => {
    const tiles = document.querySelector('#tick-h');
    const c = document.querySelector('[data-fitbit-zaehlen]');
    return !!(tiles.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  expect(below).toBe(true);
  await shot(page, info, 'gym-zaehlen-aktiv');
  await press(card.locator('[data-fz-all="act-test-gym"]'), info);
  await expect.poll(() => fitbitTicks(page)).toEqual([
    { actId: 'act-test-gym', day: '2026-09-15', min: 61 },
    { actId: 'act-test-gym', day: '2026-09-17', min: 60 },
  ]);
  const w = page.viewportSize().width;
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
  expect(errors).toEqual([]);
});

test('Gym: a quiet line on Heute says how many workouts do not count yet and opens Aktiv', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { data: homeFixture() });
  await flowSeeded(page);
  await put(page, ROWS);
  await page.reload();
  const ab = page.locator('[data-section="abfragen"]');
  if (await ab.isVisible().catch(() => false)) await ab.locator('[data-ab-later]').click();
  const line = page.locator('[data-zaehlen-zeile]');
  await expect(line).toBeVisible();
  await expect(line).toContainText('2');
  await expect(line).toContainText(T('Count them?'));
  await shot(page, info, 'gym-zaehlen-heute');
  await press(line, info);
  await expect(page).toHaveURL(/#\/flow$/);
  await expect(page.locator('[data-fitbit-zaehlen]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Gym: the same sport twice offers «Merge …» on Aktiv, the one with ticks stays, Undo, «Keep as is»', async ({ page, context }, info) => {
  const errors = await open(page, context);
  const line = page.locator('[data-doppelt="gym"]');
  await expect(line).toBeVisible();
  await shot(page, info, 'gym-doppelt-aktiv');
  await press(line.locator('[data-doppelt-merge]'), info);
  const sheet = page.locator('[data-merge-sheet]');
  await expect(sheet.locator('[data-merge-to="act-test-gym"]')).toBeChecked(); // the one with ticks stays
  await expect(sheet.locator('[data-merge-counts]')).toContainText(T('«{name}» has no ticks yet, so only the sport itself goes.').split('{name}')[1]); // the standard gym has none
  await shot(page, info, 'gym-doppelt-fenster');
  await press(sheet.locator('[data-merge-go]'), info);
  await expect(line).toHaveCount(0);
  await press(page.locator('.rtoast').getByRole('button', { name: T('Undo') }), info);
  await expect(page.locator('[data-doppelt="gym"]')).toBeVisible();
  await press(page.locator('[data-doppelt="gym"] [data-doppelt-keep]'), info);
  await expect(page.locator('[data-doppelt="gym"]')).toHaveCount(0);
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-doppelt="gym"]')).toHaveCount(0); // stays quiet
  expect(errors).toEqual([]);
});
