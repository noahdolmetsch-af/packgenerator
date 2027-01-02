// Bereich: Training, Woche und Challenge
// «Mein Mix» (Noah 13.12.2026 «1-5a», Frage 2a): «Woche planen» zeigt die Stunden der Woche nach Art in einem Balken, sagt ruhig, wo eine Grenze
// ueberschritten ist (Velo hoechstens, Kraft mindestens), und die Grenzen lassen sich aendern und zuruecksetzen. Erfundene Daten (home0460-fixture.js).
import { test, expect } from './clock.js';
import { openHome, homeFixture, day } from './home0460-fixture.js';

function fixture() {
  const data = homeFixture();
  data.tables.settings.push({
    key: 'training.plan',
    value: { sessions: [
      { id: 'test_data_mix_s1', day: day(0), kind: 'bike', name: 'test_data_mix_ Intervalle', mins: 60, zone: 4 },
      { id: 'test_data_mix_s2', day: day(2), kind: 'bike', name: 'test_data_mix_ Lange Ausfahrt', mins: 180, zone: 2 },
      { id: 'test_data_mix_s3', day: day(1), kind: 'other', name: 'test_data_mix_ Kraft', mins: 30, zone: 3 },
      { id: 'test_data_mix_s4', day: day(1), kind: 'hike', name: 'test_data_mix_ Wanderung', mins: 120, zone: 2 },
    ] },
  });
  return data;
}

test('Woche planen: Mein Mix shows the shares, says where the bike limit is passed, limits change and reset', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { data: fixture() });
  await page.goto('./#/week/plan');
  const card = page.locator('[data-plan-mix]');
  await expect(card).toBeVisible();
  // one quiet line says the two numbers; a tap opens the card (Noah «alle lösen» 02.01.2027)
  await expect(card.locator('[data-mix-line]')).toContainText('Velo 62 % (Grenze 40 %)');
  if (!(await card.evaluate((el) => el.open))) await card.locator('[data-mix-line]').click();
  await expect(card.locator('[data-mix-group="bike"]')).toBeVisible();
  await expect(card.locator('[data-mix-group="kraft"]')).toBeVisible();
  await expect(card.locator('[data-mix-warn="bike"]')).toBeVisible(); // 240 of 390 minutes are bike (62 %), the limit is 40 %

  const limits = card.locator('[data-mix-limits]');
  if (!(await limits.evaluate((el) => el.open))) await limits.locator('summary').click();
  await expect(card.locator('[data-mix-val="bikeMax"]')).toHaveText('40 %');
  await expect(card.locator('[data-mix-reset]')).toHaveCount(0); // still the start values
  for (let i = 0; i < 8; i++) await card.locator('[data-mix-row="bikeMax"] button[aria-label="Mehr"]').click();
  await expect(card.locator('[data-mix-val="bikeMax"]')).toHaveText('80 %');
  await expect(card.locator('[data-mix-warn="bike"]')).toHaveCount(0);

  await page.reload();
  const card2 = page.locator('[data-plan-mix]');
  if (!(await card2.evaluate((el) => el.open))) await card2.locator('[data-mix-line]').click();
  await expect(page.locator('[data-plan-mix] [data-mix-warn="bike"]')).toHaveCount(0); // kept
  const again = page.locator('[data-plan-mix] [data-mix-limits]');
  if (!(await again.evaluate((el) => el.open))) await again.locator('summary').click();
  await expect(page.locator('[data-mix-val="bikeMax"]')).toHaveText('80 %');
  await page.locator('[data-mix-reset]').click();
  await expect(page.locator('[data-mix-val="bikeMax"]')).toHaveText('40 %');
  await expect(page.locator('[data-plan-mix] [data-mix-warn="bike"]')).toBeVisible();
  expect(errors).toEqual([]);
});
