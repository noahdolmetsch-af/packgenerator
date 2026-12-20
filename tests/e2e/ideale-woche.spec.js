// Bereich: Auswerten und Analyse
// Meine ideale Woche (Noah «1-5a» 19.12.2026, Frage 5a, Thread «Lücken in meinen Daten erfassen»): the week from a year of fictional nights and
// rides, «Why like this» with the origin of a number, «Into my week plan» with Undo, the way from the week plan, the empty page, and the card
// «Over the year» in Insights. German, a fixed clock in Europe/Zurich, fictional data only.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';
import { put } from './aktiv-fixture.js';

const T = (en, vars) => {
  const s = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};
const DAY = '2026-10-19'; // a Monday in summer (the plan of the season is «summer»)
const P = 'test_data_iw_';
const addDays = (day, n) => {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const wd = (day) => (new Date(`${day}T12:00:00Z`).getUTCDay() + 6) % 7;

/** A year of nights: early nights (22:10) are long, late ones (01:45) short; Saturday 3 h on the bike, Friday nothing, the other days 1 h. */
function year() {
  const healthDays = [];
  const activities = [];
  for (let day = '2025-09-20'; day < DAY; day = addDays(day, 1)) {
    const i = healthDays.length;
    const early = i % 3 !== 0;
    healthDays.push({ date: day, sleep: early ? { asleepMin: 450, start: '22:10', end: '05:50' } : { asleepMin: 300, start: '01:45', end: '07:15' }, hrvMs: early ? 70 : 50, restingHr: 52, steps: 9000 + (i % 7) * 100, azm: 40, src: 'test' });
    const w = wd(day);
    if (w === 4) continue;
    const movingS = w === 5 ? 3 * 3600 : 3600;
    activities.push({
      id: `${P}${day}`, day, time: '09:10', start: `${day}T07:10:00Z`, name: `${P}${day}`, type: 'Ride', kind: 'bike', km: movingS / 150, hm: 300, movingS, elapsedS: movingS + 300, gearId: null,
      hrAvg: 130, hrMax: 160, commute: false, trainer: false, wAvg: null, wMax: null, wDevice: false, spdAvg: null, spdMax: null, cad: 85, tempAvg: 12, wNorm: null, kj: null, effort: 50, line: null, workout: null, prs: 0, achv: 0, elevHigh: null, elevLow: null, kcal: 600,
    });
  }
  return { healthDays, activities };
}

async function open(page, context, hash, data = true) {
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
  if (data) {
    await put(page, year());
    await page.reload();
    await ready(page);
  }
  await page.goto(`./${hash}`);
  return errors;
}
const weekplan = (page) => page.evaluate(() => new Promise((ok) => {
  const r = indexedDB.open('pack-generator');
  r.onsuccess = () => {
    const q = r.result.transaction('settings').objectStore('settings').get('training.weekplan');
    q.onsuccess = () => (r.result.close(), ok(q.result?.value ?? null));
  };
}));

test('Ideale Woche: the week from a year of data, why like this, into the week plan and back', async ({ page, context }) => {
  test.setTimeout(80000);
  const errors = await open(page, context, '#/me/idealwoche');
  await expect(page.getByRole('heading', { level: 1, name: T('My ideal week') })).toBeVisible();
  const week = page.locator('[data-iw-week]');
  await expect(week).toBeVisible({ timeout: 20000 });
  await expect(week.locator('[data-iw-day="5"] [data-iw-item="long"]')).toHaveText(T('Long ride outdoors, {t}', { t: '07:20' }));
  await expect(week.locator('[data-iw-day="4"] [data-iw-item="rest"]')).toHaveText(T('Rest day|ideal'));
  await expect(week.locator('[data-iw-bed]')).toHaveText(T('Every evening in bed by {t}, up at about {w}.', { t: '22:30', w: '05:50' }));
  const bed = page.locator('[data-iw-rule="bed"]');
  await expect(bed).toContainText('7 h 30');
  await expect(bed).toContainText('70 ms');
  await bed.getByText(T('Where does the number come from?')).click();
  await expect(bed).toContainText(T('Your watch: the time you fell asleep, the sleep and the HRV of {n} nights, in four groups (before 22:30, to midnight, to 01:30, later); medians, every group with at least {m} nights.', { n: 365, m: 15 }));
  await expect(page.locator('[data-iw-rule="days"]')).toBeVisible();

  await page.locator('[data-iw-take]').click();
  await expect.poll(() => weekplan(page).then((v) => v && [v.summer.fixes.rest[0].d, v.summer.wishes.bikeOut[0]])).toEqual([4, { d: 5, t: '07:20' }]);
  await page.getByRole('button', { name: T('Undo') }).first().click();
  await expect.poll(() => weekplan(page)).toBeNull();
  expect(errors).toEqual([]);
});

test('Ideale Woche: the week plan leads there, and without data the page says why it is empty', async ({ page, context }) => {
  const errors = await open(page, context, '#/flow/wochenplan', false);
  await page.getByRole('button', { name: T('Start my weekly plan') }).click();
  await page.locator('[data-wp-to-ideal]').click();
  await expect(page).toHaveURL(/#\/me\/idealwoche$/);
  await expect(page.locator('[data-iw-week]')).toHaveCount(0);
  await expect(page.getByText(T('Open Insights'))).toBeVisible();
  expect(errors).toEqual([]);
});

test('Insights: the card over the year with each weekday in numbers', async ({ page, context }) => {
  test.setTimeout(80000);
  const errors = await open(page, context, '#/me/insights');
  const card = page.locator('[data-jahresmuster]');
  await expect(card).toBeVisible({ timeout: 20000 });
  await expect(card.locator('[data-jm-bed="0"]')).toContainText('7 h 30');
  await expect(card.locator('[data-jm-bed="3"]')).toContainText('5 h');
  await card.getByText(T('Each weekday in numbers')).click();
  await expect(card.locator('[data-jm-day]')).toHaveCount(7);
  await expect(card.locator('[data-jm-day="0"]')).toContainText('05:50');
  await card.locator('[data-jm-ideal]').click();
  await expect(page).toHaveURL(/#\/me\/idealwoche$/);
  expect(errors).toEqual([]);
});
