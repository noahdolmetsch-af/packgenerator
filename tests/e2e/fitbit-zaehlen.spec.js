// Bereich: Auswerten und Analyse
// «Zählen?» for Fitbit workouts (Noah 21.11.2026, Klügere Auswertungen K4; counting by itself since 30.11.2026 «1a 2a 3b 4a 5a»): fictional workouts, the clock on
// Friday 9 October 2026 (the first 7 days before count by themselves, September is «from before»); German UI, phone + desktop. SHOTS=<folder> saves pictures (Handy 390 / Computer 1440).
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { D0, TODAY, put } from './aktiv-fixture.js';
import { flowSeeded } from './wall-fixture.js';
import { ready } from './settle.js';
import { tapMin } from './tapmin.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');
const press = (loc, info) => (info.project.name === 'phone' ? loc.tap() : loc.click());
const SHOTS = process.env.SHOTS || '';

const ex = (name, start, min, extra = {}) => ({ type: 'OTHER', name, start, end: '20:00', min, ...extra });
const ROWS = {
  // the older days were decided before (taken back with Undo): they are asked about again, the card still works (Noah 06.12.2026, once-only count: fitbitauto.js countOlder)
  settings: [{ key: 'fitbit.olderCounted', value: { day: '2026-10-09', n: 0, ids: [] } }],
  healthDays: [
    { date: '2026-09-17', exercises: [ex('Tennis', '18:00', 60, { hr: 128 })], src: 'google', at: '2026-09-17T08:00:00Z' },
    { date: '2026-09-12', exercises: [ex('Tennis', '18:00', 90, { hr: 131 })], src: 'google', at: '2026-09-12T08:00:00Z' },
    { date: '2026-09-13', exercises: [ex('Hockey', '19:30', 120)], src: 'google', at: '2026-09-13T08:00:00Z' },
    { date: '2026-09-16', exercises: [ex('Walk', '12:00', 40)], src: 'google', at: '2026-09-16T08:00:00Z' },
    { date: '2026-09-18', exercises: [ex('Tennis', '10:00', 60)], src: 'google', at: '2026-09-18T08:00:00Z' },
    { date: '2026-09-14', exercises: [ex('Tennis', '17:00', 60)], src: 'google', at: '2026-09-14T08:00:00Z' },
  ],
  // the Tennis of 8 October is also a Strava activity (the same session), the one of 4 October already has a tick
  activities: [
    { id: 'test_data_fz_s1', day: '2026-09-18', time: '10:05', start: '2026-09-18T08:05:00Z', name: 'Tennis fiction', type: 'Tennis', kind: 'other', km: 0, hm: null, movingS: 3300, elapsedS: 3600, gearId: null, hrAvg: 120, hrMax: 150, commute: false, trainer: false, wAvg: null, wMax: null, wDevice: false, spdAvg: null, spdMax: null, cad: null, tempAvg: null, wNorm: null, kj: null, effort: null, line: null, workout: null, prs: 0, achv: 0, elevHigh: null, elevLow: null },
  ],
  flowLog: [{ id: 'test_data_fz_t1', actId: 'tennis', day: '2026-09-14', at: '2026-09-14T15:00:00+02:00', n: 1 }],
};

async function open(page, context) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/flow');
  await ready(page);
  await flowSeeded(page);
  await put(page, ROWS);
  await page.goto('./#/flow/sports');
  await page.reload();
  await ready(page);
  return errors;
}
async function shotCard(page, info, name) {
  if (!SHOTS) return;
  await page.waitForTimeout(700);
  await page.locator('[data-fitbit-zaehlen]').scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${SHOTS}/${name}-${info.project.name === 'phone' ? 390 : 1440}.png` });
}
const fitbitTicks = (page) => page.evaluate(async () => {
  const db = await new Promise((res) => { const r = indexedDB.open('pack-generator'); r.onsuccess = () => res(r.result); });
  const all = await new Promise((res) => { const r = db.transaction('flowLog').objectStore('flowLog').getAll(); r.onsuccess = () => res(r.result); });
  db.close();
  return all.filter((e) => e.via === 'fitbit').map((e) => ({ actId: e.actId, day: e.day, min: e.min, at: e.at })).sort((a, b) => a.day.localeCompare(b.day));
});

test('Zaehlen: only real suggestions, one tap makes the tick with the minutes, Undo takes it back', async ({ page, context }, info) => {
  const errors = await open(page, context);
  const card = page.locator('[data-fitbit-zaehlen]');
  await expect(card).toBeVisible();
  await press(card.locator('[data-fz-single] summary'), info); // the older workouts one by one
  // older days (September): Tennis the 17th and the 12th; the 14th has a tick, the 18th is the Strava session; Walk stays out; Hockey: the 13th
  await expect(card.locator('[data-fz-sport="tennis"] [data-fz-row]')).toHaveCount(2);
  await expect(card.locator('[data-fz-sport="hockey"] [data-fz-row]')).toHaveCount(1);
  await expect(card.locator('[data-fz-sport]')).toHaveCount(2);
  await expect(card).not.toContainText('40 Min'); // the walk
  await shotCard(page, info, 'fitbit-zaehlen-karte');

  await press(card.locator('[data-fz-sport="hockey"] [data-fz-count]'), info);
  await expect(card.locator('[data-fz-sport="hockey"]')).toHaveCount(0);
  await expect.poll(() => fitbitTicks(page)).toEqual([{ actId: 'hockey', day: '2026-09-13', min: 120, at: '2026-09-13T17:30:00.000Z' }]);
  await press(page.locator('.rtoast').getByRole('button', { name: T('Undo') }), info);
  await expect(card.locator('[data-fz-sport="hockey"] [data-fz-row]')).toHaveCount(1);
  await expect.poll(() => fitbitTicks(page)).toEqual([]);
  expect(errors).toEqual([]);
});

test('Zaehlen: «Count all» for a sport, «Do not count» leaves one out for good', async ({ page, context }, info) => {
  const errors = await open(page, context);
  const card = page.locator('[data-fitbit-zaehlen]');
  await press(card.locator('[data-fz-single] summary'), info);
  await press(card.locator('[data-fz-sport="hockey"] [data-fz-skip]'), info);
  await expect(card.locator('[data-fz-sport="hockey"]')).toHaveCount(0);
  expect(await fitbitTicks(page)).toEqual([]);
  await page.reload();
  await ready(page);
  await expect(card.locator('[data-fz-sport="hockey"]')).toHaveCount(0); // never asked again

  await press(card.locator('[data-fz-single] summary'), info);
  await press(card.locator('[data-fz-all="tennis"]'), info);
  await expect(card).toBeHidden();
  await expect.poll(() => fitbitTicks(page)).toEqual([
    { actId: 'tennis', day: '2026-09-12', min: 90, at: '2026-09-12T16:00:00.000Z' },
    { actId: 'tennis', day: '2026-09-17', min: 60, at: '2026-09-17T16:00:00.000Z' },
  ]);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/fitbit-zaehlen-danach-${info.project.name === 'phone' ? 390 : 1440}.png` });
  expect(errors).toEqual([]);
});

const NEW = {
  healthDays: [
    { date: '2026-10-07', exercises: [ex('Tennis', '18:00', 60, { hr: 128 })], src: 'google', at: '2026-10-07T08:00:00Z' }, // clear, counts by itself
    { date: '2026-10-06', exercises: [ex('Hockey', '19:30', 120)], src: 'google', at: '2026-10-06T08:00:00Z' }, // clear, counts by itself
    { date: '2026-10-05', exercises: [ex('Tennis', '08:00', 6, { hr: 90, kcal: 31 })], src: 'google', at: '2026-10-05T08:00:00Z' }, // doubt: short
    { date: '2026-10-04', exercises: [ex('Tennis', '09:00', 300)], src: 'google', at: '2026-10-04T08:00:00Z' }, // doubt: long
    { date: '2026-09-20', exercises: [ex('Tennis', '18:00', 60)], src: 'google', at: '2026-09-20T08:00:00Z' }, // clear, but from before
  ],
};
const allTicks = (page) => page.evaluate(async () => {
  const db = await new Promise((res) => { const r = indexedDB.open('pack-generator'); r.onsuccess = () => res(r.result); });
  const all = await new Promise((res) => { const r = db.transaction('flowLog').objectStore('flowLog').getAll(); r.onsuccess = () => res(r.result); });
  db.close();
  return all.filter((e) => e.via === 'fitbit').map((e) => ({ actId: e.actId, day: e.day, min: e.min, auto: !!e.auto })).sort((a, b) => a.day.localeCompare(b.day));
});

test('Zaehlen: clear workouts count by themselves, also the older ones once; only doubts are asked about', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/flow');
  await ready(page);
  await flowSeeded(page);
  await put(page, NEW);
  await page.goto('./#/flow/sports');
  await page.reload();
  await ready(page);
  // the older clear workout (20 September) counts once by itself too, and the person is told what was counted, by sport
  await expect.poll(() => allTicks(page)).toEqual([
    { actId: 'tennis', day: '2026-09-20', min: 60, auto: true },
    { actId: 'hockey', day: '2026-10-06', min: 120, auto: true },
    { actId: 'tennis', day: '2026-10-07', min: 60, auto: true },
  ]);
  const card = page.locator('[data-fitbit-zaehlen]');
  const told = page.locator('.rtoast');
  await expect(told).toContainText('1 älteres Training gezählt: 1× ');
  await expect(card.locator('[data-fz-doubts] [data-fz-row]')).toHaveCount(2); // 6 minutes and 5 hours
  await expect(card.locator('[data-fz-older]')).toHaveCount(0); // nothing older waits for a yes
  // one quiet line for what counts by itself; «Ändern» opens the rules
  const rules = card.locator('[data-fz-rules]');
  await expect(rules.locator('summary')).toContainText(T('Counted automatically'));
  await expect(rules.locator('summary')).toContainText('Tennis');
  await press(rules.locator('summary'), info);
  await expect(card.locator('[data-fz-rule="tennis"]')).toContainText('Tennis');
  await expect(card.locator('[data-fz-rule="hockey"]')).toBeVisible();
  // Undo takes the older one back: the card asks about it again, with its one button
  await press(told.getByRole('button', { name: T('Undo') }), info);
  await expect.poll(async () => (await allTicks(page)).map((x) => x.day)).toEqual(['2026-10-06', '2026-10-07']);
  await expect(card.locator('[data-fz-older]')).toContainText('1');
  // a doubt opens and shows what the watch wrote
  await press(card.locator('[data-fz-open="fl-fbl-2026-10-05-0800"]'), info);
  const detail = card.locator('[data-fz-detail="fl-fbl-2026-10-05-0800"]');
  await expect(detail).toContainText('08:00');
  await expect(detail).toContainText(T('Shorter than 10 minutes: perhaps only a start by mistake.'));
  await expect(detail).toContainText('31 kcal');
  // the doubt leads to the page of the workout (numbers and pulse over the time), a link of full tap height
  const look = detail.locator('[data-fz-watch]');
  await expect(look).toHaveText(T('See the workout with its pulse'));
  await expect(look).toHaveAttribute('href', /^#\/flow\/training\/w\/2026-10-05/);
  expect((await look.boundingBox()).height).toBeGreaterThanOrEqual(await tapMin(page));
  expect((await detail.locator('[data-fz-count]').boundingBox()).height).toBeGreaterThanOrEqual(await tapMin(page));
  await press(detail.locator('[data-fz-count]'), info);
  await expect(card.locator('[data-fz-doubts] [data-fz-row]')).toHaveCount(1);
  await press(page.locator('.rtoast').getByRole('button', { name: T('Undo') }), info);
  await expect(card.locator('[data-fz-doubts] [data-fz-row]')).toHaveCount(2);
  // the one button for the older days stays for what was taken back
  await press(card.locator('[data-fz-older-all]'), info);
  await expect.poll(async () => (await allTicks(page)).map((x) => x.day)).toEqual(['2026-09-20', '2026-10-06', '2026-10-07']);
  await expect(card.locator('[data-fz-sport]')).toHaveCount(0);
  const w = page.viewportSize().width;
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
  expect(errors).toEqual([]);
});

test('Zaehlen: the older workouts count once, a line says so and takes them back for good', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/flow');
  await ready(page);
  await flowSeeded(page);
  await put(page, {
    healthDays: [
      { date: '2026-10-07', exercises: [ex('Tennis', '18:00', 60, { hr: 128 })], src: 'google', at: '2026-10-07T08:00:00Z' },
      { date: '2026-09-20', exercises: [ex('Tennis', '18:00', 60)], src: 'google', at: '2026-09-20T08:00:00Z' },
      { date: '2026-09-13', exercises: [ex('Hockey', '19:30', 120)], src: 'google', at: '2026-09-13T08:00:00Z' },
    ],
  });
  await page.goto('./#/flow/sports');
  await page.reload();
  await ready(page);
  await expect.poll(async () => (await allTicks(page)).length).toBe(3);
  await expect(page.locator('.rtoast')).toContainText('2 ältere Trainings gezählt: ');
  // it ran once: a reload counts nothing more and asks nothing
  await page.reload();
  await ready(page);
  expect((await allTicks(page)).length).toBe(3);
  const card = page.locator('[data-fitbit-zaehlen]');
  await expect(card.locator('[data-fz-older]')).toHaveCount(0);
  await press(card.locator('[data-fz-rules] summary'), info);
  await expect(card.locator('[data-fz-older-done]')).toContainText('2 ältere Trainings');
  expect((await card.locator('[data-fz-older-undo]').boundingBox()).height).toBeGreaterThanOrEqual(await tapMin(page));
  // taking them back later removes their ticks and does not ask again
  await press(card.locator('[data-fz-older-undo]'), info);
  await expect.poll(async () => (await allTicks(page)).map((x) => x.day)).toEqual(['2026-10-07']);
  await expect(card.locator('[data-fz-older-done]')).toHaveCount(0);
  await page.reload();
  await ready(page);
  await expect(card.locator('[data-fz-older]')).toHaveCount(0);
  expect((await allTicks(page)).length).toBe(1);
  const w = page.viewportSize().width;
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
  expect(errors).toEqual([]);
});
