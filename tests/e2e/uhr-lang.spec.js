// Bereich: Auswerten und Analyse
// «Zahlen stimmen» (Noah 30.11.2026 «1a», Thread «Abhaken auf einen Blick verbessern»): a recording of the watch over 8 hours (a treadmill that ran
// through the night) is no workout; the quiet card on Auswerten › Woche asks how long it really was, the minutes are kept and can be taken back.
// Fictional data only; the clock stands on Friday 9 October 2026; German UI, phone + desktop. SHOTS=<folder> saves pictures.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { D0, put } from './aktiv-fixture.js';
import { flowSeeded } from './wall-fixture.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en;
const press = (loc, info) => (info.project.name === 'phone' ? loc.tap() : loc.click());
const SHOTS = process.env.SHOTS || '';

const ROWS = {
  healthDays: [
    { date: '2026-10-07', exercises: [{ type: 'TREADMILL', name: 'Laufband', start: '08:32', end: '06:29', min: 1197 }], src: 'google', at: '2026-10-07T08:00:00Z' },
    { date: '2026-10-08', exercises: [{ type: 'OTHER', name: 'Tennis', start: '18:00', end: '19:00', min: 60 }], src: 'google', at: '2026-10-08T08:00:00Z' },
  ],
};

test('a recording over 8 hours is asked about, counts with the minutes given and can be taken back', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/flow');
  await ready(page);
  await flowSeeded(page);
  await put(page, ROWS);
  await page.goto('./#/auswerten/woche');
  await page.reload();
  await ready(page);

  const card = page.locator('[data-uhr-lang]');
  await expect(card).toBeVisible();
  await expect(card).toContainText(T('A recording of the watch is too long to be real'));
  await expect(card).toContainText('Laufband');
  await expect(card.locator('[data-ul-keep]')).toBeDisabled();
  if (SHOTS) {
    await card.scrollIntoViewIfNeeded();
    await expect(card).toBeInViewport();
    await page.screenshot({ path: `${SHOTS}/uhr-lang-${info.project.name === 'phone' ? 390 : 1440}.png` });
  }

  await card.locator('[data-ul-min]').fill('50');
  await press(card.locator('[data-ul-keep]'), info);
  await expect(card.locator('[data-ul-row]')).toContainText(T('Counts with {t}').replace('{t}', '50'));
  await press(card.locator('[data-ul-back]'), info);
  await expect(card.locator('[data-ul-keep]')).toBeVisible();
  expect(errors).toEqual([]);
});
