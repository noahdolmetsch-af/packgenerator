// Bereich: Heute
// «Meditation merkt, wann Ruhe guttut» (Noah 19.12.2026 «1a 2a 3a 4b 5b»): on a day with a clear reason for calm the card «Für heute» names ONE
// exercise («Heute: 3 Minuten Ruhe»), «Andere Übung» names the next one, «Warum?» says why, at most twice in 7 days, never after a meditation.
// The clock stands on Friday 9 October 2026, 11:00 Zürich. Fictional data only (test_data_ru_). SHOTS=<folder> saves pictures.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { flowSeeded } from './wall-fixture.js';
import { openHome, homeFixture } from './home0460-fixture.js';
import { TODAY, addDays } from './aktiv-fixture.js';
import { settle } from './settle.js';

const T = (en, vars) => {
  const s = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};
/** 40 normal days (HRV 46–49, sleep 7 h 30, resting pulse 50); today HRV 26 and 3 h 55 sleep: a short night and a low HRV. */
const health = () =>
  Array.from({ length: 40 }, (_, i) => {
    const low = i === 0;
    return { date: addDays(TODAY, -i), src: 'google', at: `${addDays(TODAY, -i)}T08:00:00Z`, restingHr: 50 + (i % 2), hrvMs: low ? 26 : 46 + (i % 4), steps: 8000, sleep: { asleepMin: low ? 235 : 450 + (i % 3) * 5, deepMin: 70, remMin: 90, lightMin: 230, awakeMin: 25, start: '23:05', end: '06:55' } };
  });

async function open(page, context, info, { settings = [], log = [] } = {}) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const data = homeFixture();
  data.tables.activities = [];
  data.tables.healthDays = health();
  data.tables.settings = [...data.tables.settings, ...settings];
  data.tables.flowLog = [...(data.tables.flowLog ?? []), ...log];
  await openHome(page, context, info, { hour: 11, data });
  await flowSeeded(page);
  await page.reload();
  await settle(page);
  const ab = page.locator('[data-section="abfragen"]');
  if (await ab.isVisible().catch(() => false)) await ab.locator('[data-ab-later]').click();
  return errors;
}
const press = (loc, info) => (info.project.name === 'phone' ? loc.tap() : loc.click());
const shot = async (page, info, name, sel) => {
  if (!process.env.SHOTS) return;
  await page.locator(sel).first().evaluate((el) => (el.style.outline = '3px solid #e8590c'));
  await page.locator(sel).first().evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await page.screenshot({ path: `${process.env.SHOTS}/${name}-${info.project.name}.png` });
};

test('Ruhe: a short night names one short exercise, Other exercise names the next one and a reload keeps it', async ({ page, context }, info) => {
  const errors = await open(page, context, info);
  const card = page.locator('[data-say-day]');
  await expect(card).toHaveAttribute('data-kind', 'ruhe', { timeout: 20_000 });
  await expect(card.locator('[data-fh-title]')).toHaveText(T('Today: {n} minutes of calm', { n: 3 }));
  await expect(card.locator('[data-ruhe-text]')).toHaveText(`${T('A short night.')} ${T('Your HRV is low today.')} ${T('Today «{name}» fits.', { name: 'Atem 3' })}`);
  await expect(card.locator('[data-ruhe-start]')).toHaveText(T('Start now · {n} min', { n: 3 }));
  // the meditation row of the card does not say it a second time
  await expect(page.locator('[data-cl-med]')).toHaveCount(0);
  await shot(page, info, 'karte', '[data-say-day]');
  await press(card.locator('[data-ruhe-other]'), info);
  await expect(card.locator('[data-fh-title]')).toHaveText(T('Today: {n} minutes of calm', { n: 10 }));
  await expect(card.locator('[data-ruhe-start]')).toHaveAttribute('data-ruhe-start', 'tpl-scan10');
  // the choice is saved for the day (and stays: it does not move on by itself)
  const saved = () => page.evaluate(() => new Promise((res) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const g = r.result.transaction('settings').objectStore('settings').get('ruhe');
      g.onsuccess = () => res(g.result?.value?.days?.at(-1)?.ex ?? null);
    };
  }));
  await expect.poll(saved).toBe('tpl-scan10');
  await expect(card.locator('[data-ruhe-start]')).toHaveAttribute('data-ruhe-start', 'tpl-scan10');
  await page.reload();
  await settle(page);
  await expect(page.locator('[data-say-day] [data-ruhe-start]')).toHaveAttribute('data-ruhe-start', 'tpl-scan10', { timeout: 20_000 });
  expect(errors).toEqual([]);
});

test('Ruhe: Why says why this exercise, Start opens the session', async ({ page, context }, info) => {
  const errors = await open(page, context, info);
  const card = page.locator('[data-say-day]');
  await expect(card).toHaveAttribute('data-kind', 'ruhe', { timeout: 20_000 });
  await press(card.locator('[data-fh-why]'), info);
  const why = page.locator('dialog[open][data-fuerheute-why]');
  await expect(why.locator('[data-ruhe-rows] li')).toHaveCount(3);
  await expect(why.locator('[data-ruhe-row="tpl-breath3"]')).toHaveClass(/on/);
  await expect(why.locator('[data-ruhe-row="tpl-breath3"]')).toContainText(T('not tried yet on such a day'));
  // the slider «Wie mutig» changes nothing on a calm day, so it is not there
  await expect(why.locator('[data-fuerheute-mut]')).toHaveCount(0);
  await shot(page, info, 'warum', '[data-ruhe-rows]');
  await press(why.locator('[data-fuerheute-done]'), info);
  await expect(why).toHaveCount(0);
  await press(card.locator('[data-ruhe-start]'), info);
  await expect(page.locator('[data-session-settings]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Ruhe: the guided exercises of Hoeren join, Start opens the exercise on Hoeren', async ({ page, context }, info) => {
  const errors = await open(page, context, info);
  const card = page.locator('[data-say-day]');
  await expect(card).toHaveAttribute('data-kind', 'ruhe', { timeout: 20_000 });
  await press(card.locator('[data-ruhe-other]'), info);
  await expect(card.locator('[data-ruhe-start]')).toHaveAttribute('data-ruhe-start', 'tpl-scan10');
  await press(card.locator('[data-ruhe-other]'), info);
  const start = card.locator('[data-ruhe-start]');
  await expect(start).toHaveAttribute('data-ruhe-start', 'guided:ruhig');
  await expect(card.locator('[data-fh-title]')).toHaveText(T('Today: {n} minutes of calm', { n: 5 }));
  await expect(card.locator('[data-ruhe-text]')).toContainText(T('Today «{name}» fits.', { name: T('Calm breathing') }));
  await expect(start).toHaveAttribute('href', '#/hoeren?tab=uebungen&play=ruhig');
  await shot(page, info, 'gefuehrt', '[data-say-day]');
  // Why lists it with the other two
  await press(card.locator('[data-fh-why]'), info);
  const why = page.locator('dialog[open][data-fuerheute-why]');
  await expect(why.locator('[data-ruhe-row="guided:ruhig"]')).toHaveClass(/on/);
  await expect(why.locator('[data-ruhe-row="guided:ruhig"]')).toContainText(T('Calm breathing'));
  await shot(page, info, 'gefuehrt-warum', '[data-ruhe-rows]');
  await press(why.locator('[data-fuerheute-done]'), info);
  await expect(why).toHaveCount(0);
  await press(start, info);
  await expect(page).toHaveURL(/#\/hoeren\?tab=uebungen&play=ruhig/);
  await expect(page.locator('[data-uebung-wanted="ruhig"]')).toBeVisible({ timeout: 20_000 });
  expect(errors).toEqual([]);
});

test('Ruhe: at most twice in 7 days, and never after a meditation today', async ({ page, context }, info) => {
  const two = { key: 'ruhe', value: { days: [{ day: addDays(TODAY, -2), kind: 'night', ex: 'tpl-breath3' }, { day: addDays(TODAY, -4), kind: 'week', ex: 'tpl-scan10' }] } };
  const errors = await open(page, context, info, { settings: [two] });
  const card = page.locator('[data-say-day]');
  await expect(card).toHaveAttribute('data-kind', 'rest', { timeout: 20_000 });
  await expect(page.locator('[data-ruhe-start]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Ruhe: after a meditation today the card says rest as before', async ({ page, context }, info) => {
  const med = { id: 'test_data_ru_med', actId: 'meditation', day: TODAY, at: `${TODAY}T07:00:00+02:00`, n: 1, min: 10 };
  const errors = await open(page, context, info, { log: [med] });
  const card = page.locator('[data-say-day]');
  await expect(card).toHaveAttribute('data-kind', 'rest', { timeout: 20_000 });
  expect(errors).toEqual([]);
});
