// Bereich: Auswerten und Analyse
// «Selber nachrechnen» (Noah 07.12.2026, Lernprojekt): one day of the form calculation in single steps, inside the closed
// line «So rechnet die App». Fictional days only; the clock stands on Friday 9 October 2026; German UI, phone + desktop.
// SHOTS=<folder> saves pictures.
import { test, expect } from '@playwright/test';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';

const SHOTS = process.env.SHOTS || '';
const P = 'test_data_nr_';

function rows() {
  const act = (id, day, np, secs) => ({
    id: `${P}${id}`, day, time: '07:10', start: `${day}T05:10:00Z`, name: `${P}Ride ${id}`, type: 'Ride', kind: 'bike', km: 40, hm: 400, movingS: secs, elapsedS: secs + 300, gearId: null,
    hrAvg: 140, hrMax: 165, commute: false, trainer: false, wAvg: np - 10, wMax: 600, wDevice: true, spdAvg: null, spdMax: null, cad: 88, hist: { 120: secs / 2, 150: secs / 2 },
    tempAvg: 8, w20: 247, wNorm: np, kj: null, effort: 80, line: null, workout: null, prs: 0, achv: 0, elevHigh: null, elevLow: null, kcal: 900,
  });
  const activities = [];
  for (let i = 1; i < 60; i += 2) activities.push(act(`r${i}`, addDays(TODAY, -i), 190 + (i % 5) * 10, 3600 + (i % 4) * 900));
  return { healthDays: [], activities };
}

async function open(page, context) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/flow');
  await ready(page);
  await put(page, rows());
  await page.goto('./#/flow/form');
  await page.reload();
  await ready(page);
  return errors;
}

test('Nachrechnen: closed until the line opens; six steps; the numbers match the curve of today', async ({ page, context }, info) => {
  const errors = await open(page, context);
  await expect(page.locator('[data-form-sum]')).toBeVisible();
  await expect(page.locator('[data-nachrechnen]')).toHaveCount(0);

  const size = info.project.name === 'phone' ? 390 : 1440;
  // «before» = the page as it is online today: the line «So rechnet die App» is closed and nothing else changed
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/vorher-${size}.png`, fullPage: true });
  await page.locator('[data-form-how] > summary').click();
  const box = page.locator('[data-nachrechnen]');
  await expect(box).toBeVisible();
  await expect(box).toContainText('Selber nachrechnen');
  for (const n of [1, 2, 3, 4, 5, 6]) await expect(box.locator(`[data-nr-step="${n}"]`)).toBeVisible();

  // today: fitness and fatigue of the sentence above the curve are the numbers of step 4, 5 and 6
  await box.locator('[data-nr-day]').selectOption(TODAY);
  const sum = (await page.locator('[data-form-sum]').innerText()).replace(/\s+/g, ' ');
  const [, fit, fat] = sum.match(/= Fitness (\S+) − Müdigkeit (\S+)/) ?? [];
  expect(fit, sum).toBeTruthy();
  // the steps use one decimal; the line under step 6 shows the whole numbers of the page
  await expect(box.locator('[data-nr-shown]')).toContainText(`Fitness ${fit} − Müdigkeit ${fat}`);
  const decimals = (await box.locator('[data-nr-form]').innerText()).match(/^(\S+) − (\S+) = /);
  expect(Math.round(Number(decimals[1].replace(',', '.')))).toBe(Number(fit.replace('−', '-')));
  expect(Math.round(Number(decimals[2].replace(',', '.')))).toBe(Number(fat.replace('−', '-')));
  await expect(box.locator('[data-nr-step="1"]')).toContainText('An diesem Tag keine Aktivität');

  // a day with a ride: the rule of the ride is written out
  await box.locator('[data-nr-day]').selectOption(addDays(TODAY, -1));
  await expect(box.locator('[data-nr-step="1"] li')).toHaveCount(1);
  await expect(box.locator('[data-nr-step="1"]')).toContainText('= ');
  if (SHOTS) {
    await box.evaluate((el) => (el.style.outline = '3px solid #7a4cc2')); // the new part is framed
    await page.evaluate(() => window.scrollTo(0, 0)); // the fixed header sits on top, not over the new part
    await page.screenshot({ path: `${SHOTS}/nachrechnen-${size}.png`, fullPage: true });
  }
  expect(errors).toEqual([]);
});

test('Zeitspannen: other days change the own column only; back to 42 and 7 gives the same numbers again', async ({ page, context }, info) => {
  const errors = await open(page, context);
  await page.locator('[data-form-how] > summary').click();
  const box = page.locator('[data-nr-spans]');
  await expect(box).toBeVisible();
  const size = info.project.name === 'phone' ? 390 : 1440;
  // at the start: 42 and 7 days, both columns equal, no reset button
  await expect(box.locator('[data-nr-span-table] tbody tr')).toHaveCount(7);
  await expect(box.locator('[data-nr-span-line]')).toContainText('beide Spalten gleich');
  await expect(box.locator('[data-nr-reset]')).toHaveCount(0);
  const before = await box.locator('[data-nr-span-table] tbody tr').first().locator('td').allInnerTexts();
  expect(before[1]).toBe(before[2]);

  await box.locator('[data-nr-fat]').fill('3');
  await box.locator('[data-nr-fit]').fill('28');
  await expect(box.locator('[data-nr-span-line]')).toContainText('Mit 28 Tagen Fitness und 3 Tagen Müdigkeit');
  await expect(box.locator('[data-nr-reset]')).toBeVisible();
  const rows = box.locator('[data-nr-span-table] tbody tr');
  const own = await rows.evaluateAll((trs) => trs.map((tr) => [...tr.querySelectorAll('td')].map((td) => td.textContent.trim())));
  expect(own.some((r) => r[1] !== r[2])).toBe(true); // the two columns differ somewhere
  if (SHOTS) {
    await box.evaluate((el) => (el.style.outline = '3px solid #7a4cc2'));
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: `${SHOTS}/zeitspannen-${size}.png`, fullPage: true });
  }

  await box.locator('[data-nr-reset]').click();
  await expect(box.locator('[data-nr-fit]')).toHaveValue('42');
  await expect(box.locator('[data-nr-fat]')).toHaveValue('7');
  await expect(box.locator('[data-nr-span-line]')).toContainText('beide Spalten gleich');
  expect(errors).toEqual([]);
});
