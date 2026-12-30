// Bereich: Velos und Pflege
// «Verlauf» als eine Liste (Noah 29.12.2026 «4a»): what you did with «Am Velo gemacht» (chain, wash, something else) stands in the
// bike's Verlauf next to the workshop, parts and checks, newest first, and the filter «Pflege» narrows to it. The old fold
// «Logbuch: alles, was gemacht wurde» is gone. Fictional fixture (home0460-fixture), German UI.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';
import { WINDOWS_ON } from './settle.js';

test.use({ storageState: WINDOWS_ON });

async function enter(page, job, text = '') {
  await page.getByRole('button', { name: 'Neu', exact: true }).first().click();
  await page.locator('[data-new-amvelo]').click();
  const sheet = page.locator('[data-amvelo-sheet]');
  await sheet.locator(`[data-amvelo-job="${job}"]`).click();
  if (text) await sheet.locator('[data-amvelo-text]').fill(text);
  await sheet.locator('[data-amvelo-save]').click();
  await expect(sheet).toBeHidden();
}

test('what was done on the bike is one list: chain, wash and something else, with a filter; no extra log', async ({ page, context }, info) => {
  await openHome(page, context, info);
  await enter(page, 'chain');
  await enter(page, 'wash');
  await enter(page, 'other', 'Schaltauge gerichtet');
  await page.goto('./#/bikes?tab=care&bike=bike-test&open=1');
  const card = page.locator('[data-verlauf]');
  await expect(card).toBeVisible();
  await card.locator('[data-verlauf-open]').click();
  const care = card.locator('[data-verlauf-row="care"]');
  await expect(care.filter({ hasText: 'Kette geölt' }).first()).toBeVisible(); // the fixture has an older chain service too
  await expect(care.filter({ hasText: 'Velo gewaschen' })).toHaveCount(1);
  await expect(care.filter({ hasText: 'Schaltauge gerichtet' })).toHaveCount(1);
  await card.locator('[data-verlauf-kind]').getByRole('radio', { name: /^Pflege/ }).click();
  await expect(card.locator('[data-verlauf-row]:not([data-verlauf-row="care"])')).toHaveCount(0);
  // the old fold is gone
  await expect(page.getByText('Logbuch: alles, was gemacht wurde')).toHaveCount(0);
});
