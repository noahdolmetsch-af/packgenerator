// Bereich: Training, Woche und Challenge
// «Woche beliebig blättern» (Noah 30.11.2026): the week page goes to any week, back and forward, not only «This week | Next week».
// Clock fixed on Wednesday 4 Nov 2026 (week Mon 2 … Sun 8 Nov). German UI, fictional data only, phone + desktop.
import { test, expect } from './clock.js';
import { base, tr } from './home0460-fixture.js';
import { importAndSettle, settle } from './settle.js';

const T = tr('de');
const item = (id, kind, title, day) => ({ id, kind, title, day, time: '', done: false });

async function open(page, context) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.clock.setFixedTime(new Date('2026-11-04T12:00:00+01:00'));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto('./#/');
  const d = structuredClone(base);
  d.tables.settings = [{ key: 'week.items', value: [
    item('test_data_wb1', 'date', 'test_data_wb_ Zahnarzt', '2026-10-21'),
    item('test_data_wb2', 'date', 'test_data_wb_ Familienfest', '2026-11-18'),
    item('test_data_wb3', 'date', 'test_data_wb_ Jahresgespraech', '2027-01-13'),
  ] }];
  await importAndSettle(page, { name: 'blaettern.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(d)) });
  await page.goto('./#/week');
  await settle(page);
  return errors;
}

test('Woche: back and forward through any week, the name and dates follow, «Diese Woche» jumps back', async ({ page, context }) => {
  const errors = await open(page, context);
  const name = page.getByRole('heading', { level: 1 });
  const range = page.locator('[data-week-name]');
  await expect(name).toContainText(T('This week'));
  await expect(page.locator('[data-week-now]')).toHaveCount(0);
  // one back: last week, the date of 21 Oct is two weeks back and not there yet
  await page.locator('[data-week-prev]').click();
  await expect(name).toContainText(T('Last week'));
  await expect(range).toContainText('26.');
  await expect(page.locator('[data-entry="test_data_wb1"]')).toHaveCount(0);
  // two back: Week 43 with the dentist on Wednesday 21 Oct
  await page.locator('[data-week-prev]').click();
  await expect(name).toContainText(`${T('Week {n}').replace('{n}', '43')}`);
  await expect(page.locator('[data-day="2026-10-21"] [data-entry="test_data_wb1"]')).toHaveCount(1);
  // a past week has no suggestions and no planning; adding a date stays possible
  await expect(page.locator('[data-sg-toggle]')).toHaveCount(0);
  await expect(page.locator('[data-plan-week]')).toHaveCount(0);
  await expect(page.locator('[data-add="date"]')).toBeVisible();
  // back to this week with one tap
  await page.locator('[data-week-now]').click();
  await expect(name).toContainText(T('This week'));
  // forward: next week, then Week 47 with the family party on 18 Nov
  await page.locator('[data-week-next]').click();
  await expect(name).toContainText(T('Next week'));
  await page.locator('[data-week-next]').click();
  await expect(name).toContainText(`${T('Week {n}').replace('{n}', '47')}`);
  await expect(page.locator('[data-day="2026-11-18"] [data-entry="test_data_wb2"]')).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('Woche: a far week is empty and says so; adding a date there starts on its Monday', async ({ page, context }) => {
  const errors = await open(page, context);
  for (let i = 0; i < 10; i++) await page.locator('[data-week-next]').click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText(T('Week {n}').replace('{n}', '2'));
  await expect(page.locator('[data-day="2027-01-13"] [data-entry="test_data_wb3"]')).toHaveCount(1);
  await page.locator('[data-week-next]').click();
  await expect(page.locator('[data-week-empty]')).toContainText(T('Nothing planned in this week yet. Add a date or a to-do yourself.'));
  await expect(page.locator('[data-plan-week-top]')).toHaveCount(0);
  await page.locator('[data-add="date"]').click();
  await expect(page.locator('[data-week-form] input[type="date"]')).toHaveValue('2027-01-18');
  expect(errors).toEqual([]);
});
