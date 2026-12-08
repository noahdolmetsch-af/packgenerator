// Bereich: Gipfelbuch und Rückblick
// Gipfelbuch Vorschläge 08.12.2026 (Noah «gipfelbuch jetzt»): «Weitere 10 zeigen» under the suggestions, a top without a name says
// «Höchster Punkt der Fahrt», and «Alle unter … m weglegen» puts the low ones away at once with Undo. Fictional data only.
import { test, expect } from '@playwright/test';
import { TODAY, D0, addDays, put } from './aktiv-fixture.js';

// 14 fictional rides: seven over 1000 m, seven below (800 to 950 m), each a top without a name
const acts = Array.from({ length: 14 }, (_, i) => {
  const top = i < 7 ? 1100 + i * 100 : 800 + (i - 7) * 25;
  return { id: `test_gbv_${i}`, type: 'Ride', kind: 'ride', day: addDays(TODAY, -(i + 2)), name: `Testrunde ${i}`, hm: 900, prof: { pts: [[0, top - 600], [40, top], [80, top - 500]] } };
});

async function open(page, context) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    localStorage.setItem('lang', 'de');
    localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/flow/gipfelbuch');
  await expect(page.locator('main')).toBeVisible();
  await put(page, { activities: acts });
  await page.reload();
  await expect(page.locator('main h1').first()).toBeVisible();
}

test('Gipfelbuch: suggestions open in steps of ten, a top without a name is called the highest point', async ({ page, context }) => {
  await open(page, context);
  const found = page.locator('[data-gb-found]');
  await expect(found.locator('[data-gb-sugg]')).toHaveCount(3);
  await expect(found.locator('[data-gb-sugg]').first()).toContainText('Höchster Punkt der Fahrt');
  await found.locator('[data-gb-more-btn]').click();
  await expect(found.locator('[data-gb-sugg]')).toHaveCount(13);
  await expect(found.locator('[data-gb-more-btn]')).toContainText('Weitere 1 zeigen');
  await found.locator('[data-gb-more-btn]').click();
  await expect(found.locator('[data-gb-sugg]')).toHaveCount(14);
  await expect(found.locator('[data-gb-more]')).toHaveCount(0);
});

test('Gipfelbuch: all suggestions under a limit are put away at once, with Undo', async ({ page, context }) => {
  await open(page, context);
  const found = page.locator('[data-gb-found]');
  await expect(found.locator('[data-gb-low-btn]')).toContainText('Alle unter 1’000 m weglegen (7)');
  await found.locator('[data-gb-limit="1500"]').click();
  await expect(found.locator('[data-gb-low-btn]')).toContainText('weglegen (11)');
  await found.locator('[data-gb-limit="1000"]').click();
  await found.locator('[data-gb-low-btn]').click();
  await expect(page.locator('.undo')).toContainText('7 Vorschläge unter 1’000 m weggelegt');
  await found.locator('[data-gb-more-btn]').click();
  await expect(found.locator('[data-gb-sugg]')).toHaveCount(7);
  await page.locator('.undo button').click();
  await found.locator('[data-gb-more-btn]').click();
  await expect(found.locator('[data-gb-sugg]')).toHaveCount(14);
});
