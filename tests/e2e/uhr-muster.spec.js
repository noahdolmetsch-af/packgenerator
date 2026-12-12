// Bereich: Auswerten und Analyse
// «Muster lernen» (Noah 07.12.2026, Auswahl 4.2): a workout the watch cannot name («Sport») is suggested for the sport the person usually counted at that
// weekday and hour; the row says so in one quiet line, «Count it» counts it for that sport, a workout without a pattern still goes to the gym.
// Fictional data only; the clock stands on Friday 9 October 2026; German UI, phone + desktop. SHOTS=<folder> saves pictures (Handy 390 / Computer 1440).
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { D0, put } from './aktiv-fixture.js';
import { flowSeeded } from './wall-fixture.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');
const press = (loc, info) => (info.project.name === 'phone' ? loc.tap() : loc.click());
const SHOTS = process.env.SHOTS || '';

const ex = (name, start, min, extra = {}) => ({ type: 'OTHER', name, start, end: '20:00', min, ...extra });
const act = (id, name, order) => ({ id, name, icon: 'pushup', ring: 'move', goals: [{ id: 'g', count: 1, days: 7 }], order, perTap: 1, minMin: 0, paused: false, season: null, counts: [] });
// three Fridays around 18:00, about an hour, counted for tennis from the watch («Sport»)
const past = (day, i) => ({ id: `fl-fbl-${day}-1800`, actId: 'act-test-tennis', day, at: `${day}T18:05:00+02:00`, n: 1, min: 55 + i, via: 'fitbit', fbType: 'Sport' });
const ROWS = {
  healthDays: [
    // Friday 18:10, 58 min: matches the pattern → tennis
    { date: '2026-09-25', exercises: [ex('Sport', '18:10', 58, { hr: 121 })], src: 'google', at: '2026-10-07T08:00:00Z' },
    // Tuesday 07:00, 40 min: no pattern → gym
    { date: '2026-09-22', exercises: [ex('Sport', '07:00', 40, { hr: 108 })], src: 'google', at: '2026-10-06T08:00:00Z' },
  ],
  flowActs: [act('act-test-tennis', 'Tennis', 0), act('act-test-gym', 'Gym', 1)],
  settings: [{ key: 'fitbit.olderCounted', value: { day: '2026-10-09', n: 0, ids: [] } }],
  flowLog: [past('2026-09-04', 0), past('2026-09-11', 1), past('2026-09-18', 2)],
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
  await page.goto('./#/flow');
  await page.reload();
  await ready(page);
  return errors;
}
const shot = async (page, info, name) => {
  if (!SHOTS) return;
  await page.addStyleTag({ content: '[data-fz-muster]{outline:3px solid #e8731a !important;outline-offset:3px !important}' });
  await page.locator('[data-fz-sport="act-test-tennis"]').scrollIntoViewIfNeeded();
  await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
  await page.screenshot({ path: `${SHOTS}/${name}-${info.project.name === 'phone' ? 390 : 1440}.png` });
};
const fitbitTicks = (page) => page.evaluate(async () => {
  const db = await new Promise((res) => { const r = indexedDB.open('pack-generator'); r.onsuccess = () => res(r.result); });
  const all = await new Promise((res) => { const r = db.transaction('flowLog').objectStore('flowLog').getAll(); r.onsuccess = () => res(r.result); });
  db.close();
  return all.filter((e) => e.via === 'fitbit' && e.day >= '2026-09-20').map((e) => ({ actId: e.actId, day: e.day })).sort((a, b) => a.day.localeCompare(b.day));
});

test('Muster: a «Sport» workout at the usual time is suggested for the sport counted before, the other one stays with the gym', async ({ page, context }, info) => {
  const errors = await open(page, context);
  const card = page.locator('[data-fitbit-zaehlen]');
  await expect(card).toBeVisible();
  await press(card.locator('[data-fz-single] summary'), info);
  const tennis = card.locator('[data-fz-sport="act-test-tennis"]');
  await expect(tennis.locator('[data-fz-row]')).toHaveCount(1);
  const line = tennis.locator('[data-fz-muster]');
  await expect(line).toHaveCount(1);
  await expect(line).toContainText(T('As usual at this time: {n} of {m} times for «{name}».').split('{n}')[0].trim());
  await expect(line).toContainText('3');
  await expect(line).toContainText('Tennis');
  // no pattern at that time: gym, without the line
  const others = card.locator('[data-fz-sport]:not([data-fz-sport="act-test-tennis"])');
  await expect(others.locator('[data-fz-row]')).toHaveCount(1);
  await expect(others.locator('[data-fz-muster]')).toHaveCount(0);
  await expect(card.locator('[data-fz-muster]')).toHaveCount(1);
  await shot(page, info, 'muster-zaehlen');
  await press(tennis.locator('[data-fz-count]'), info);
  await expect.poll(() => fitbitTicks(page)).toEqual([{ actId: 'act-test-tennis', day: '2026-09-25' }]);
  const w = page.viewportSize().width;
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
  expect(errors).toEqual([]);
});
