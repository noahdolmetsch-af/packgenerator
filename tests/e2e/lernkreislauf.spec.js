// Bereich: Auswerten und Analyse
// Lernkreislauf (Auswerten P2, Noah «3b» 16.12.2026, card «a) Erst nur Ansehen»): a kept try is looked at again
// 4 weeks after its end, and «Gut tut» shows what a finished try of a finding showed. Nothing new is stored.
// Fictional data only, written straight into IndexedDB; fixed clock in Europe/Zurich.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { lastDays } from '../../src/lib/erkenntnisse.js';
import { ready } from './settle.js';
import { put, addDays } from './aktiv-fixture.js';

const T = (en, vars) => {
  const s = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};
const TODAY = '2026-10-09';
const FROM = '2026-08-20'; // 14 days, the end on 2 September, looked at again from 30 September

async function open(page, context, day) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    localStorage.setItem('lang', 'de');
    localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.clock.install({ time: new Date(`${day}T12:00:00+02:00`) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/me');
  await ready(page);
  return errors;
}

test('Versuche: a kept try is looked at again after 4 weeks and still holds', async ({ page, context }) => {
  const errors = await open(page, context, TODAY);
  // resting pulse 58 before the try, 52 during it and since
  const healthDays = [];
  for (let i = 0; i < 70; i++) {
    const date = addDays(TODAY, -i);
    healthDays.push({ date, restingHr: (date < FROM ? 58 : 52) + (i % 2), src: 'test', at: `${date}T08:00:00Z` });
  }
  const exp = { id: 'test_exp_rhr', q: 'Sinkt mein Ruhepuls mit mehr Ruhe?', change: 'Früher ins Bett', from: FROM, days: 14, ticks: {}, notes: {}, review: { learned: 'Ruhe hilft.', keep: 'keep', at: '2026-09-03' }, stopped: null, metric: 'rhr' };
  await put(page, { healthDays, settings: [{ key: 'ruhig.experiments', value: [exp] }] });
  await page.goto('./#/me/ruhig/versuche');
  await page.reload();
  await ready(page);
  const rc = page.locator('[data-exp-recheck]');
  await expect(rc).toHaveAttribute('data-exp-recheck', 'holds');
  await expect(rc).toContainText(T('Looked again {n} weeks later|recheck', { n: 5 }));
  await expect(rc).toContainText(T('Now (last 14 days)|recheck'));
  await expect(rc).toContainText(T('Still holds: as during the try, clearly different from before.|recheck'));
  expect(errors).toEqual([]);
});

test('Versuche: before 4 weeks it only says when it looks again', async ({ page, context }) => {
  const errors = await open(page, context, '2026-09-10');
  const exp = { id: 'test_exp_soon', q: 'Sinkt mein Ruhepuls?', change: '', from: FROM, days: 14, ticks: {}, notes: {}, review: { learned: '', keep: 'keep', at: '2026-09-03' }, stopped: null, metric: 'rhr' };
  await put(page, { settings: [{ key: 'ruhig.experiments', value: [exp] }] });
  await page.goto('./#/me/ruhig/versuche');
  await page.reload();
  await ready(page);
  const rc = page.locator('[data-exp-recheck]');
  await expect(rc).toHaveAttribute('data-exp-recheck', 'soon');
  await expect(rc).toContainText(T('On {day} the app looks again whether it still holds.|recheck', { day: '30.9.2026' }));
  expect(errors).toEqual([]);
});

test('Gut tut: a finished try shows its outcome instead of starting a new one', async ({ page, context }) => {
  const DAY = '2026-10-19';
  const errors = await open(page, context, DAY);
  const days = lastDays(DAY, 30);
  const healthDays = days.map((date, i) => ({ date, sleep: { asleepMin: 360 + (i % 3) * 60 }, restingHr: 50 + (i % 2), src: 'test' }));
  const abAnswers = days.map((day, i) => ({ id: `test_data_lk_ab_${i}`, qid: 'erholung.akku', area: 'erholung', day, at: `${day}T07:10`, slot: `${day}T07:00`, kind: 'scale', value: 4 + (i % 3) * 2, note: null, unit: null, src: 'hand' }));
  await put(page, { healthDays, abAnswers });
  await page.goto('./#/me/insights');
  const first = page.locator('[data-levers] [data-lever="sleep-battery"]');
  await first.locator('button.row').click();
  await first.locator('[data-try-start]').click();
  await expect(first.locator('[data-try-running]')).toBeVisible();
  // the try ran three weeks ago and was kept (the look back is written like the page does it)
  const list = await page.evaluate(
    () =>
      new Promise((res) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const g = r.result.transaction('settings').objectStore('settings').get('ruhig.experiments');
          g.onsuccess = () => (res(g.result.value), r.result.close());
        };
      }),
  );
  const done = list.map((e) => ({ ...e, from: '2026-09-14', review: { learned: '', keep: 'keep', at: '2026-09-28' } }));
  await put(page, { settings: [{ key: 'ruhig.experiments', value: done }] });
  await page.reload();
  await ready(page);
  const lev = page.locator('[data-levers] [data-lever="sleep-battery"]');
  await lev.locator('button.row').click();
  const out = lev.locator('[data-try-done]');
  await expect(out).toBeVisible();
  await expect(out).toContainText(T('Tried {from} – {to}:|tried', { from: '14.9.2026', to: '27.9.2026' }));
  await expect(out).toContainText(T('Keep it'));
  await expect(lev.locator('[data-try-start]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
