// Bereich: Training, Woche und Challenge
// «Challenge Draussen aus einem Guss» (Noah 03.12.2026 «1-5a») on Heute: «Tag x von y» in the line (the chip under the greeting stays away since 07.12.2026, the line says it), a quiet moment
// (7 days in a row), «Heute nur 30 Min» on a day of weak recovery, and the phone reminder offered when the challenge starts.
// The clock stands on Friday 9 October 2026, 17:00 Zürich. Fictional data only (test_data_). SHOTS=<folder> saves pictures.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { flowSeeded } from './wall-fixture.js';
import { openHome, homeFixture, day } from './home0460-fixture.js';
import { TODAY, addDays } from './aktiv-fixture.js';
import { settle } from './settle.js';

const T = (en, vars) => {
  const s = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};
/** The challenge from `from` for 40 days: every day before today 95 min by hand (a streak), today `today` min. */
const challenge = (from, today) => {
  const hand = {};
  for (let d = from; d < 0; d++) hand[day(d)] = [95];
  if (today) hand[day(0)] = [today];
  return { key: 'outdoor', value: { name: 'Outdoors', goalMin: 90, from: day(from), until: day(from + 39), hand, light: {}, stopped: false, closed: false, no: null, remindAt: '16:00' } };
};
/** 40 normal days (HRV 46–49, sleep 7 h 30); `bad`: today HRV 26 and 3 h 55 sleep, so the answer of the day is «rest». */
const health = (bad) =>
  Array.from({ length: 40 }, (_, i) => {
    const low = bad && i === 0;
    return { date: addDays(TODAY, -i), src: 'google', at: `${addDays(TODAY, -i)}T08:00:00Z`, restingHr: 50 + (i % 2), hrvMs: low ? 26 : 46 + (i % 4), steps: 8000, sleep: { asleepMin: low ? 235 : 450 + (i % 3) * 5, deepMin: 70, remMin: 90, lightMin: 230, awakeMin: 25, start: '23:05', end: '06:55' } };
  });

async function open(page, context, info, { rec = null, bad = false } = {}) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const data = homeFixture();
  data.tables.activities = [];
  if (!process.env.NOHEALTH) data.tables.healthDays = health(bad);
  if (rec) data.tables.settings = [...data.tables.settings, rec];
  await openHome(page, context, info, { hour: 17, data });
  await flowSeeded(page);
  await page.reload();
  await settle(page);
  const ab = page.locator('[data-section="abfragen"]');
  if (await ab.isVisible().catch(() => false)) await ab.locator('[data-ab-later]').click();
  return errors;
}
const press = (loc, info) => (info.project.name === 'phone' ? loc.tap() : loc.click());
const frame = (page, selectors) => Promise.all(selectors.map((s) => page.locator(s).first().evaluate((el) => (el.style.outline = '3px solid #f08a24')).catch(() => {})));
const shot = async (page, info, name, selectors, scrollTo) => {
  if (!process.env.SHOTS) return;
  await frame(page, selectors);
  await page.locator(scrollTo ?? selectors[0]).first().scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${process.env.SHOTS}/${name}-${info.project.name === 'phone' ? 390 : 1440}.png` });
};

test('Day x of y with the days in a row stands in the line; the chip under the greeting stays away while the line is on Heute', async ({ page, context }, info) => {
  const errors = await open(page, context, info, { rec: challenge(-12, 20) });
  // «Jede Sache nur einmal» (Noah 07.12.2026): the minutes of today stand in the line of the card «Für heute», not a second time as a chip
  await expect(page.locator('[data-fuer-heute] [data-cl-outdoor]')).toContainText(T('{min} of {goal} min today', { min: 20, goal: 90 }));
  await expect(page.locator('[data-goal-outdoor]')).toHaveCount(0);
  await expect(page.locator('[data-fuer-heute] [data-cl-day]')).toHaveText(`${T('Day {n} of {total}', { n: 13, total: 40 })} · ${T('{n} days in a row', { n: 12 })}`);
  await expect(page.locator('[data-cl-moment]')).toHaveCount(0);
  await expect(page.locator('[data-cl-light]')).toHaveCount(0);
  await shot(page, info, 'zeile', ['[data-cl-outdoor]'], '[data-cl-outdoor]');
  await press(page.locator('[data-fuer-heute] [data-cl-add="30"]'), info);
  await expect(page.locator('[data-fuer-heute] [data-cl-outdoor]')).toContainText(T('{min} of {goal} min today', { min: 50, goal: 90 }));
  expect(errors).toEqual([]);
});

test('without a challenge no chip; the start offers the phone reminder', async ({ page, context }, info) => {
  const errors = await open(page, context, info, {});
  await expect(page.locator('[data-goal-outdoor]')).toHaveCount(0);
  const start = page.locator('[data-outdoor-start]');
  await start.scrollIntoViewIfNeeded();
  await press(start, info);
  const check = page.locator('[data-outdoor-remind-new]');
  await expect(check).toBeVisible();
  await expect(check).toBeChecked();
  await expect(page.locator('[data-outdoor-at]')).toBeVisible();
  await shot(page, info, 'start-erinnerung', ['[data-outdoor-remind-new]', '[data-outdoor-at]'], '[data-outdoor-at]');
  expect(errors).toEqual([]);
});

test('a quiet moment on the day 7 days in a row are reached; the line shows the day done', async ({ page, context }, info) => {
  const errors = await open(page, context, info, { rec: challenge(-6, 95) });
  const moment = page.locator('[data-fuer-heute] [data-cl-moment]');
  await expect(moment).toHaveText(T('Reached today: {n} days in a row.', { n: 7 }));
  await expect(page.locator('[data-fuer-heute] [data-cl-outdoor]')).toContainText(T('Done today: {min} of {goal} min', { min: 95, goal: 90 }));
  await shot(page, info, 'meilenstein', ['[data-cl-moment]'], '[data-cl-moment]');
  expect(errors).toEqual([]);
});

test('weak recovery offers Today only 30 min; the day counts at that goal, Undo and Full goal again take it back', async ({ page, context }, info) => {
  const errors = await open(page, context, info, { rec: challenge(-12, 20), bad: true });
  const ask = page.locator('[data-fuer-heute] [data-cl-light]');
  await expect(ask).toBeVisible();
  await shot(page, info, 'heute-reicht-weniger', ['[data-cl-light]'], '[data-cl-light]');
  await press(ask.locator('[data-cl-light-on]'), info);
  await expect(page.locator('[data-fuer-heute] [data-cl-outdoor]')).toContainText(T('{min} of {goal} min today', { min: 20, goal: 30 }));
  await press(page.locator('.ftoast').getByRole('button', { name: T('Undo') }), info);
  await expect(page.locator('[data-fuer-heute] [data-cl-outdoor]')).toContainText(T('{min} of {goal} min today', { min: 20, goal: 90 }));
  await press(page.locator('[data-fuer-heute] [data-cl-light-on]'), info);
  await press(page.locator('[data-fuer-heute] [data-cl-light-off]'), info);
  await expect(page.locator('[data-fuer-heute] [data-cl-outdoor]')).toContainText(T('{min} of {goal} min today', { min: 20, goal: 90 }));
  expect(errors).toEqual([]);
});
