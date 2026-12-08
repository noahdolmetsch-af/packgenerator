// Bereich: Training, Woche und Challenge
// «Eine Wochenrechnung» (Noah «ja» 06.12.2026, Gesamtklicktest Fund B1): Training, Wochenplan, Meine Woche and Ziele say the SAME hours planned and the
// SAME hours done for this week, and every number says what it counts. German, phone + desktop, fictional data only, clock Tuesday 10 Nov 2026.
import { test, expect } from '@playwright/test';
import { ready } from './settle.js';
import { flowSeeded } from './wall-fixture.js';

const hm = (txt) => /(\d+ h(?: \d\d)?|\d+ min)/.exec(txt)?.[1] ?? null; // «7 h 05», «2 h», «34 min» (Noah «2a» 07.12.2026)

test('Training, Wochenplan und Meine Woche: dieselben Stunden geplant und erledigt', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date('2026-11-10T09:00:00+01:00'));
  await page.goto('./#/flow/wochenplan');
  await ready(page);
  await page.locator('[data-wochenplan] [data-empty] button').first().click();
  await expect(page.locator('[data-wp-hvalue]')).toHaveText('15 h');
  await flowSeeded(page);

  // tick tennis with 90 minutes: it is done
  await page.goto('./#/flow/training');
  await ready(page);
  await page.locator('[data-wp-tick="tennis@1"]').click();
  const sheet = page.locator('[data-unit-sheet]');
  await sheet.getByRole('button', { name: '90 min' }).click();
  await sheet.locator('[data-unit-save]').click();
  await expect(page).toHaveURL(/#\/flow\/geschafft\?e=/);

  // Training: planned and done, each with a line that says what it counts
  await page.goto('./#/flow/training');
  await ready(page);
  await expect(page.locator('[data-ws-done] b')).toContainText('1 h 30'); // the numbers come a moment after the page
  await expect(page.locator('[data-ws-planned-note]')).toBeVisible();
  const planned = hm(await page.locator('[data-ws-planned] b').innerText());
  const doneH = hm(await page.locator('[data-ws-done] b').innerText());
  expect(planned).not.toBeNull();
  expect(doneH).toBe('1 h 30');
  await expect(page.locator('[data-ws-planned-note]')).toContainText('TrainingPeaks');
  await expect(page.locator('[data-ws-done-note]')).toContainText('Haken, Uhr oder Strava');

  // Wochenplan: «Plan: a von b» is the same planned hours
  await page.goto('./#/flow/wochenplan');
  await ready(page);
  expect(hm(await page.locator('[data-wp-plan]').innerText())).toBe(planned);

  // Meine Woche: the same hours planned, the same hours done, and a line that names both
  await page.goto('./#/flow/trainingsplan');
  await ready(page);
  await expect(page.locator('[data-mp-hours]')).toContainText(doneH);
  await expect(page.locator('[data-mp-hours] + small')).toContainText(planned);
  await expect(page.locator('[data-mp-explain]')).toContainText('Erledigt');
  expect(errors).toEqual([]);
});
