// Bereich: Training, Woche und Challenge
// Nachtlauf 05.12.2026: auf Woche (#/week) liegt bei 320 px der Knopf «Sport + Trainingsplan» der geschlossenen Filterzeile ausserhalb des Bildes.
// Geschlossen sind die Filter-Knöpfe nicht da; offen passen alle ins Bild. German, phone width 320, fictional data (no data at all), clock fixed.
import { test, expect } from '@playwright/test';
import { ready } from './settle.js';

test.use({ viewport: { width: 320, height: 700 } });

const outside = (page) =>
  page.evaluate(() => {
    const out = [];
    for (const e of document.querySelectorAll('[data-week-filters] .chip')) {
      const b = e.getBoundingClientRect();
      if (b.width && (b.right > innerWidth + 1 || b.left < -1)) out.push(`${e.textContent.trim()} ${Math.round(b.left)}–${Math.round(b.right)}`);
    }
    return out;
  });

test('Woche bei 320 px: die Filter-Knöpfe liegen geschlossen nicht im Bild und offen ganz darin', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date('2026-12-02T09:00:00+01:00'));
  await page.goto('./#/week');
  await ready(page);
  const fold = page.locator('[data-week-filters]');
  await expect(fold).toBeVisible();
  // closed: no chip takes room (none can stand out of the screen)
  await expect(fold.locator('[data-filter]').first()).toBeHidden();
  expect(await outside(page)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  // open: all five chips are there and inside the screen
  await fold.locator('summary').click();
  await expect(fold.locator('[data-filter]')).toHaveCount(5);
  await expect(fold.locator('[data-filter="sport"]')).toBeVisible();
  expect(await outside(page)).toEqual([]);
  expect(errors).toEqual([]);
});
