// Bereich: Gipfelbuch und Rückblick
// Gipfelbuch liest Touren und Aufnahmen (Noah 18.12.2026 «Albispass wurde nicht erkannt»): a tour of the app that went over a pass
// and a recording of the app show up under «Gefunden in deinen Fahrten», also when Strava has nothing. Fictional data only.
import { test, expect } from '@playwright/test';
import { TODAY, D0, addDays, put } from './aktiv-fixture.js';

// invented ways over two passes of the catalogue (Albispass 47.2717 / 8.5181, Raten 47.137 / 8.66), a little to the side of the top
const over = ([lat, lon]) => [[lat - 0.05, lon - 0.06], [lat - 0.025, lon - 0.03], [lat + 0.0004, lon + 0.0004], [lat + 0.025, lon + 0.03], [lat + 0.05, lon + 0.06]];
const trip = { id: 'gbt-trip-1', domain: 'bikepacking', title: 'Albis-Runde', startDate: addDays(TODAY, -2), days: 1, status: 'planned', route: { name: 'Albis-Runde', km: 36, gainM: 900, line: over([47.2717, 8.5181]) } };
const rec = { id: 'gbt-rec-1', kind: 'rec', tripId: null, day: addDays(TODAY, -5), km: 30, open: false, pts: over([47.137, 8.66]).map((p, i) => [p[0], p[1], i * 60, 700 + i * 50]) };

async function open(page, context) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    localStorage.setItem('lang', 'de');
    localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/flow/gipfelbuch');
  await expect(page.locator('main')).toBeVisible();
  await put(page, { trips: [trip], tracks: [rec] });
  await page.reload();
  await expect(page.locator('main h1').first()).toBeVisible();
}

test('Gipfelbuch: the way of a tour and an own recording find their passes', async ({ page, context }) => {
  await open(page, context);
  const found = page.locator('[data-gb-found]'); // the book is empty: the suggestions stand open
  await expect(found.locator('[data-gb-sugg]')).toHaveCount(2);
  const albis = found.locator('[data-gb-sugg]', { hasText: 'Albispass' });
  await expect(albis).toContainText('nach der Strecke deiner Tour');
  await expect(albis).toContainText('Albis-Runde');
  await expect(found.locator('[data-gb-sugg]', { hasText: 'Raten' })).not.toContainText('nach der Strecke deiner Tour');
});

test('Gipfelbuch: a tour that was skipped finds nothing, and a confirmed pass does not come back', async ({ page, context }) => {
  await open(page, context);
  await page.locator('[data-gb-sugg]', { hasText: 'Albispass' }).locator('[data-gb-add]').click();
  await expect(page.locator('[data-gb-sugg]', { hasText: 'Albispass' })).toHaveCount(0); // written (the list reads it back), else the reload cuts the write off
  await page.reload();
  await expect(page.locator('[data-gb-found-line]')).toContainText('1 Vorschlag');
  await put(page, { trips: [{ ...trip, skipped: true, startDate: addDays(TODAY, -3) }] });
  await page.reload();
  await expect(page.locator('[data-gb-found-line]')).toContainText('1 Vorschlag');
});
