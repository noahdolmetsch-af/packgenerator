// «Auswerten neu» Teil 2 (Noah 24.11.2026 «1b 2a 3b 4a 5a», Entwurf B «Wochenbericht»): the tab «Woche» at #/auswerten/woche.
// German, phone + desktop, fictional Fitbit days and Strava rides, the clock on Friday 9 October 2026.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
const P = 'test_data_wo_';

function rows(watch = null) {
  const healthDays = [];
  for (let i = 0; i < 150; i++) {
    const date = addDays(TODAY, -i);
    healthDays.push({ date, azm: 20, ...(watch && i === watch.i ? { exercises: watch.exercises } : {}), restingHr: 50 + (i % 4), hrvMs: 70 + (i % 9), steps: 9000, sleep: { asleepMin: 400 + (i % 6) * 12, deepMin: 70, remMin: 90, lightMin: 230, awakeMin: 25, start: '23:05', end: '06:55', efficiency: 90 }, spo2: 95, breath: 14, kcal: 2300, kcalActive: 600, hrMax: 150, src: 'google', at: `${date}T08:00:00Z` });
  }
  const act = (id, day, kind, type, km, movingS) => ({
    id: `${P}${id}`, day, time: '07:10', start: `${day}T05:10:00Z`, name: `${P}${id}`, type, kind, km, hm: 300, movingS, elapsedS: movingS + 300, gearId: null,
    hrAvg: 140, hrMax: 165, commute: false, trainer: false, wAvg: null, wMax: null, wDevice: false, spdAvg: null, spdMax: null, cad: 84, hist: { 120: movingS / 2, 150: movingS / 2 },
    tempAvg: 8, wNorm: null, kj: null, effort: 70, line: null, workout: null, prs: 0, achv: 0, elevHigh: null, elevLow: null, kcal: Math.round(movingS / 6),
  });
  const activities = [act('a', addDays(TODAY, -1), 'bike', 'Ride', 40, 7200), act('b', addDays(TODAY, -3), 'bike', 'Ride', 25, 4500), act('c', addDays(TODAY, -9), 'bike', 'Ride', 60, 10800), act('d', addDays(TODAY, -2), 'run', 'Run', 8, 2700)];
  return { healthDays, activities };
}

async function open(page, context, hash, watch = null) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.addInitScript(() => { globalThis.__pgCardsOpen = true; }); // Auswerten › Woche: the cards after the first start as one line (01.12.2026); this spec looks at them
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow');
  await ready(page);
  await put(page, rows(watch));
  await page.goto(`./${hash}`);
  await page.reload();
  await ready(page);
  return errors;
}

test('Woche: the sentence, the bars, the recovery and the longest units', async ({ page, context }) => {
  const errors = await open(page, context, '#/auswerten/woche');
  await expect(page.locator('[data-page="auswerten-woche"]')).toBeVisible();
  // content first: the period and its sentence stand first
  const rep = page.locator('[data-woche-report]');
  await expect(rep).toBeVisible();
  await expect(rep.locator('[data-woche-hours]')).toContainText('h');
  // the clock stands on a Wednesday: the running week meets the same days of the week before and says so (Noah «D1» 10.12.2026)
  await expect(rep.locator('[data-woche-before]')).toContainText(T('The period before, up to the same day: {h} h in {n} units.').split('{h}')[0]);
  await expect(page.locator('[data-woche-chart]')).toBeVisible();
  // one block, one calculation (Noah 05.12.2026 «1a»): in the mode Week the body values stand once, in «Body this week» with the usual range; the report card is for a month, a year
  await expect(page.locator('[data-woche-recovery]')).toHaveCount(0);
  await expect(page.locator('[data-wr="body"] [data-usual]').first()).toBeVisible();
  await page.locator('[data-period-bar]').getByRole('button', { name: T('Month|period'), exact: true }).click();
  await expect(page.locator('[data-woche-recovery] [data-value]')).toHaveCount(3);
  await expect(page.locator('[data-woche-recovery] [data-normal-band]').first()).toBeVisible();
  await expect(page.locator('[data-woche-longest] li').first()).toBeVisible();
  const w = page.viewportSize().width;
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
  await page.screenshot({ path: `/tmp/claude-0/work/shots/woche-${w}.png`, fullPage: true });
  expect(errors).toEqual([]);
});

test('Woche: the tab is lit and the old pages stay chips beside it', async ({ page, context }) => {
  await open(page, context, '#/auswerten/woche');
  // «Eine Ebene» (Noah 06.12.2026): on a computer the pages of the tab stand nested in the sidebar, on a phone as chips on top
  const chips = page.locator('nav.psubs, .side li:has(> [data-side-subs])');
  await expect(chips.locator('a[data-sub="woche"]')).toHaveAttribute('aria-current', 'page');
  await expect(chips.locator('a[data-sub="rides"]')).toHaveCount(1);
  await expect(page.locator('[data-page="auswerten-heute"]')).toHaveCount(0);
});

test('Stand: the tab Wochenblick leads to Woche', async ({ page, context }) => {
  await open(page, context, '#/auswerten');
  await page.locator('nav.ptabs a[href="#/auswerten/woche"], .side a[href="#/auswerten/woche"]').first().click();
  await expect(page.locator('[data-page="auswerten-woche"]')).toBeVisible();
});

test('Woche: a workout that only the watch recorded counts in the hours and the sports (Noah «Auswerten ebenfalls» 30.11.2026)', async ({ page, context }) => {
  const watch = { i: 4, exercises: [{ type: 'TENNIS', name: 'Tennis', start: '18:30', end: '19:40', min: 70, hr: 128 }, { type: 'WALKING', name: 'Gehen', start: '08:00', end: '08:40', min: 40 }] };
  await open(page, context, '#/auswerten/woche', watch);
  const leg = page.locator('[data-woche-legend]');
  await expect(leg).toContainText(T('Tennis'));
  await expect(leg).not.toContainText('Gehen');
  await expect(leg).toContainText(T('Run|kind'));
});

test('Woche: one quiet line says what the watch counted by itself this week, and «Take them back» takes it back with Undo (Noah 06.12.2026, Ausbau 4.1)', async ({ page, context }) => {
  await open(page, context, '#/auswerten/woche');
  const tick = (id, actId, day, min) => ({ id, actId, day, at: `${day}T18:30:00+02:00`, n: 1, min, via: 'fitbit', auto: true });
  // two Gym and one Tennis of this week (Monday 5 to Sunday 11 October), one Gym of the week before, one hand tick
  await put(page, { flowLog: [tick('test_ug_1', 'gym', '2026-10-06', 50), tick('test_ug_2', 'gym', '2026-10-08', 45), tick('test_ug_3', 'tennis', '2026-10-07', 70), tick('test_ug_4', 'gym', '2026-10-01', 40), { id: 'test_ug_5', actId: 'gym', day: '2026-10-09', at: '2026-10-09T07:00:00+02:00', n: 1, min: 30 }] });
  await page.reload();
  await ready(page);
  const line = page.locator('[data-uhr-gezaehlt]');
  await expect(line).toContainText('3 Trainings von der Uhr gezählt');
  await expect(line).toContainText('2× Gym');
  await expect(line).toContainText('1× Tennis spielen');
  await line.locator('[data-uhr-gezaehlt-back]').click();
  await expect(line).toHaveCount(0);
  await expect(page.locator('.rtoast')).toContainText('3 Trainings der Uhr zurückgenommen');
  await page.locator('.rtoast').getByRole('button', { name: T('Undo') }).click();
  await expect(line).toContainText('3 Trainings von der Uhr gezählt');
});
