// Bereich: Velos und Pflege
// «Velo-Karten ruhiger» (Noah «5a» 07.12.2026, Browser-Rundgang Fund 5): every bike card on Bikes has ONE main button
// («Pflege öffnen»); «Details zeigen», «Problem erfassen» and «Werkstattbesuch erfassen» stand in the «⋯» menu of the card.
// Where nothing is due in care the tile shows «✓» and «Pflege: alles in Ordnung», not a big «0». German UI, fictional data.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';

test('Velos cards: one main button and the other three jobs in the menu', async ({ page, context }, info) => {
  await openHome(page, context, info);
  await page.goto('./#/bikes');
  const card = page.locator('[data-velo-card]').first();
  await expect(card).toBeVisible();
  // exactly one button-like link on the card, and it opens the care of this bike
  await expect(card.locator('a.btn')).toHaveCount(1);
  await expect(card.locator('a.btn')).toHaveAttribute('href', /tab=care/);
  // the three other jobs are not loose on the card
  await expect(card.locator('[data-card-problem], [data-card-visit], [data-card-details]')).toHaveCount(0);
  await card.locator('.ma button.dots').click();
  for (const key of ['details', 'problem', 'visit']) await expect(page.locator(`[data-menu="${key}"]`)).toBeVisible();
  await expect(page.locator('[data-menu]')).toHaveCount(3);
});

test('Velos stand tile: care shows a number when jobs are due, a check mark with words when nothing is', async ({ page, context }, info) => {
  await openHome(page, context, info);
  await page.goto('./#/bikes');
  const tile = page.locator('[data-stand="velos"] [data-stand-tile="1"]');
  await expect(tile).toBeVisible();
  const text = (await tile.innerText()).replace(/\s+/g, ' ').trim();
  // never a big «0»: either «✓ Pflege: alles in Ordnung» or a count with its words
  expect(text).not.toMatch(/^0\b/);
  expect(text).toMatch(/^✓ Pflege: alles in Ordnung$|^\d+ /);
});
