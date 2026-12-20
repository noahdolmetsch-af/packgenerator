// Bereich: Wi gaht's und Fragen
// Arbeit erfassen (Noah «1-5a» 19.12.2026, Frage 3a, Thread «Lücken in meinen Daten erfassen»): the part «Work» in «Also compared» of the
// connections (make the activity, change the calendar words, the last 7 days), the hours of work against the night after, and the ready goal
// «Job search» in the compass. German, a fixed clock in Europe/Zurich, fictional data only.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { lastDays } from '../../src/lib/erkenntnisse.js';
import { ready } from './settle.js';
import { put } from './aktiv-fixture.js';

const T = (en, vars) => {
  const s = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};
const DAY = '2026-10-19';

async function open(page, context) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    localStorage.setItem('lang', 'de');
    localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.clock.install({ time: new Date(`${DAY}T12:00:00+02:00`) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/me');
  await ready(page);
  return errors;
}
const acts = (page) => page.evaluate(() => new Promise((ok) => {
  const r = indexedDB.open('pack-generator');
  r.onsuccess = () => {
    const q = r.result.transaction('flowActs').objectStore('flowActs').getAll();
    q.onsuccess = () => (r.result.close(), ok(q.result.map((a) => ({ id: a.id, ring: a.ring, goals: a.goals }))));
  };
}));

test('Arbeit: make the activity, change the calendar words, the last 7 days count ticks and kept calendar minutes', async ({ page, context }) => {
  const errors = await open(page, context);
  await page.goto('./#/me/insights');
  const ar = page.locator('[data-arbeit]');
  await expect(ar).toBeVisible();
  await expect(ar.locator('[data-arbeit-leer]')).toBeVisible();
  await expect(ar.locator('[data-arbeit-words]')).toContainText('Arbeit, Büro, Lektion');
  await ar.locator('[data-arbeit-make]').click();
  await expect(ar.locator('[data-arbeit-aktiv]')).toBeVisible();
  expect((await acts(page)).find((a) => a.id === 'work')).toEqual({ id: 'work', ring: 'everyday', goals: [] });
  await ar.locator('[data-arbeit-edit]').click();
  await ar.locator('[data-arbeit-input]').fill('Schicht, Kunde');
  await ar.locator('[data-arbeit-save]').click();
  await expect(ar.locator('[data-arbeit-words]')).toContainText('Schicht, Kunde');
  const d1 = lastDays(DAY, 3)[0];
  await put(page, {
    flowLog: [{ id: 'test_work_1', actId: 'work', day: d1, at: `${d1}T17:00:00+02:00`, n: 1, min: 180 }],
    meta: [{ key: 'dayWork', days: { [lastDays(DAY, 2)[0]]: 90 } }],
  });
  await page.reload();
  await expect(page.locator('[data-arbeit-woche]')).toContainText(T('Last 7 days: {d} on {n}', { d: '4 h 30', n: '2 Tagen' }));
  await expect(page.locator('[data-arbeit-woche]')).toContainText(T('ticks {d}', { d: '3 h' }));
  await expect(page.locator('[data-arbeit-woche]')).toContainText(T('calendar {d}', { d: '1 h 30' }));
  expect(errors).toEqual([]);
});

test('Arbeit: long working days against the sleep of the night after show as a connection', async ({ page, context }) => {
  const errors = await open(page, context);
  const days = lastDays(DAY, 40);
  // a long day (10 h) every second day, the night after it short; the other days no work and a long night
  const healthDays = days.map((date, i) => ({ date, sleep: { asleepMin: i > 0 && (i - 1) % 2 === 0 ? 300 : 470 }, restingHr: 52, src: 'test' }));
  const flowLog = days.filter((_, i) => i % 2 === 0).map((day) => ({ id: `test_work_${day}`, actId: 'work', day, at: `${day}T18:00:00+02:00`, n: 1, min: 600 }));
  await put(page, { healthDays, flowLog, flowActs: [{ id: 'work', name: 'Work', nameDe: 'Arbeit', icon: 'work', ring: 'everyday', goals: [], order: 30, perTap: 1, minMin: 0, paused: false, season: null, counts: [] }] });
  await page.goto('./#/me/insights');
  const ins = page.locator('[data-section="insights"] [data-insight="work-sleep"]');
  await expect(ins).toBeVisible();
  await expect(ins).toContainText(T('Work|act'));
  expect(errors).toEqual([]);
});

test('Kompass: the ready goal job search adds 9 steps over 8 weeks', async ({ page, context }) => {
  const errors = await open(page, context);
  await page.goto('./#/me/compass');
  const btn = page.locator('[data-goal-job]');
  await expect(btn).toHaveText(T('Ready goal: job search ({n} weeks, 2 applications a week)', { n: 8 }));
  await btn.click();
  await expect(page.locator('[data-goals]')).toContainText(T('Send 2 applications (week {n})', { n: 8 }));
  await expect(btn).toHaveCount(0);
  const goal = await page.evaluate(() => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const q = r.result.transaction('settings').objectStore('settings').get('compass');
      q.onsuccess = () => (r.result.close(), ok(q.result.value.goals[0]));
    };
  }));
  expect(goal.title).toBe(T('Find a new job'));
  expect(goal.steps).toHaveLength(9);
  expect(goal.due).toBe('2026-12-14');
  expect(goal.steps[1].text).toBe(T('Send 2 applications (week {n})', { n: 1 }));
  expect(errors).toEqual([]);
});
