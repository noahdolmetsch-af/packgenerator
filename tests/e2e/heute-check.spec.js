// Bereich: Heute
// «Heute-Check» (Noah 30.10.2026 «1-5a», Thread «Tagescheck optimieren»): the tile on Heute shows the count and the two ways to the
// analyses; since 01.12.2026 («Fragen an dich selbst: ein Weg», Punkt 7) it has no button to the questionnaire any more, that door is
// «More questions» of the strip. The page of the check keeps the three ways: Heute, Was zusammenpasst, Alle Antworten.
import { test, expect } from './clock.js';
import { openHome, homeFixture } from './home0460-fixture.js';

test('Heute-Check: Kachel zeigt die Zahl und fuehrt zu den Analysen, die Analysen sind einen Tipp entfernt', async ({ page, context }, info) => {
  const d = homeFixture();
  d.tables.settings.push({ key: 'abfragen', value: { density: 'low', since: '2026-10-08T19:00', q: {}, own: [] } });
  await openHome(page, context, info, { data: d });
  // since 24.11.2026 the round's window opens only when asked: the tile is there at once
  const tile = page.locator('[data-section="heutecheck"]');
  await expect(tile).toBeVisible();
  await expect(tile.locator('[data-hc-count]')).toBeVisible();
  await expect(tile.locator('[data-hc-open]')).toHaveCount(0);
  await expect(tile.locator('[data-hc-links]')).toHaveAttribute('href', '#/me/insights');
  await page.evaluate(() => { location.hash = '#/check/morning'; });
  await expect(page).toHaveURL(/#\/check\/morning$/);
  const tabs = page.locator('[data-check-tabs]');
  await expect(tabs).toBeVisible();
  // step 2: «Was zusammenpasst» is a tab of the daily check itself, with the way back to the questionnaire
  await tabs.locator('[data-tab-insights]').click();
  await expect(page).toHaveURL(/#\/check\/insights$/);
  await expect(page.locator('[data-check="insights"] [data-check-tabs]')).toBeVisible();
  // step 3: «Alle Antworten» is a tab of the daily check too
  await page.locator('[data-check-tabs] a').nth(2).click();
  await expect(page).toHaveURL(/#\/check\/history$/);
  await expect(page.locator('[data-check="history"] [data-check-tabs]')).toBeVisible();
  await page.locator('[data-check-tabs] a').first().click();
  await expect(page).toHaveURL(/#\/check\/morning$/);
});
