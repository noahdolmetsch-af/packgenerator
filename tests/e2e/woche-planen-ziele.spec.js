// Bereich: Training, Woche und Challenge
// «Meine Ziele diese Woche» (Noah 13.12.2026 «1-5a», Frage 4a): in «Woche planen» aendern «+» und «-» eine Einheit nur fuer diese Woche (Standard bleibt),
// mit «Immer so» das Standardziel. Erfundene Daten (home0460-fixture.js).
import { test, expect } from './clock.js';
import { openHome, homeFixture } from './home0460-fixture.js';

const counts = { hockey: 1, tennis: 2, yoga: 2, gym: 1, sauna: 0, rest: 0, bikeOut: 2, bikeIn: 0, runOut: 1, runIn: 0, mini: 0 };
function fixture() {
  const data = homeFixture();
  data.tables.settings.push({ key: 'training.weekplan', value: { winter: { hours: 8, counts }, summer: { hours: 8, counts } } });
  return data;
}

test('Woche planen: Meine Ziele diese Woche changes one week, Immer so changes the standard', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { data: fixture() });
  await page.goto('./#/week/plan');
  const card = page.locator('[data-plan-goals]');
  await expect(card).toBeVisible();
  const open = card.locator('[data-goals-open]');
  if (!(await open.evaluate((el) => el.open))) await open.locator('summary').click();
  const row = (t) => card.locator(`[data-goal="${t}"]`);
  await expect(row('tennis')).toHaveAttribute('data-goal-now', '2');
  await expect(row('tennis').locator('[data-goal-std]')).toHaveCount(0);

  await row('tennis').locator('button[aria-label^="Mehr"]').click();
  await expect(row('tennis')).toHaveAttribute('data-goal-now', '3');
  await expect(row('tennis').locator('[data-goal-std]')).toContainText('Standard: 2');

  await page.reload(); // kept
  const again = page.locator('[data-plan-goals] [data-goals-open]');
  if (!(await again.evaluate((el) => el.open))) await again.locator('summary').click();
  await expect(page.locator('[data-goal="tennis"]')).toHaveAttribute('data-goal-now', '3');
  await page.locator('[data-goal="tennis"] button[aria-label^="Weniger"]').click(); // back to the standard: the note goes
  await expect(page.locator('[data-goal="tennis"]')).toHaveAttribute('data-goal-now', '2');
  await expect(page.locator('[data-goal="tennis"] [data-goal-std]')).toHaveCount(0);

  await page.locator('[data-goals-scope-btn="always"]').click();
  await page.locator('[data-goal="yoga"] button[aria-label^="Weniger"]').click();
  await expect(page.locator('[data-goal="yoga"]')).toHaveAttribute('data-goal-now', '1');
  await expect(page.locator('[data-goal="yoga"] [data-goal-std]')).toHaveCount(0); // it is the standard now
  await page.locator('[data-goals-scope-btn="week"]').click();
  await page.reload();
  const third = page.locator('[data-plan-goals] [data-goals-open]');
  if (!(await third.evaluate((el) => el.open))) await third.locator('summary').click();
  await expect(page.locator('[data-goal="yoga"]')).toHaveAttribute('data-goal-now', '1');
  expect(errors).toEqual([]);
});
