// Bereich: Rennen
// «Papierkram nach Dringlichkeit» (Noah «b» 31.12.2026): the paperwork of a race in «Jetzt dran», «Bald» and «Später»,
// a line «n von m erledigt», the done ones folded away, the ⋯ of a row. The sample race (made up) carries it.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';

test('Paperwork by urgency: groups, progress, done folded, copy and menu', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').first().click();
  await expect(page).toHaveURL(/#\/race\/.+/);
  await page.goto('./#/race/race-sample/prepare?box=prep-papers');
  const box = page.locator('[data-race-box="prep-papers"]');
  await expect(box).toBeVisible();
  const rows = box.locator('[data-race-list="papers"] li');
  const n0 = await rows.count();
  expect(n0).toBeGreaterThan(5);
  await expect(box.locator('[data-race-papers-progress]')).toContainText(T('{done} of {total} done|papers', { done: 0, total: n0 }));

  // a new paper with a day in the past lands under «Right now» and counts as overdue
  await box.locator('[data-race-add="papers"]').fill('Test paper');
  await box.locator('[data-race-add="papers"]').press('Enter');
  const mine = rows.filter({ hasText: 'Test paper' });
  await expect(mine).toHaveCount(1);
  await mine.locator('.pp-main').click();
  await page.locator('dialog input[type="date"]').fill('2020-01-01');
  await page.locator('dialog').getByRole('button', { name: T('Save') }).click();
  const now = box.locator('[data-race-papers-group="now"]');
  await expect(now.locator('li', { hasText: 'Test paper' })).toBeVisible();
  await expect(box.locator('[data-race-papers-progress]')).toContainText(T('{n} overdue', { n: 1 }));

  // tick it: it leaves the group and waits folded under «Show done»
  await now.locator('li', { hasText: 'Test paper' }).locator('[data-race-paper-done]').check();
  await expect(box.locator('[data-race-papers-group="done"]')).toHaveCount(0);
  await box.locator('[data-race-papers-done-toggle]').click();
  await expect(box.locator('[data-race-papers-group="done"] li', { hasText: 'Test paper' })).toBeVisible();
  await expect(box.locator('[data-race-papers-progress]')).toContainText(T('{done} of {total} done|papers', { done: 1, total: n0 + 1 }));

  // the ⋯ of a row: change, copy, to my reminders, delete (Delete last)
  await box.locator('[data-race-papers-group="done"] li', { hasText: 'Test paper' }).getByRole('button', { name: T('More for {name}', { name: 'Test paper' }) }).click();
  await expect(page.getByText(T('To my reminders')).first()).toBeVisible();
  await page.getByText(T('Copy|item')).first().click();
  await expect(box.locator('[data-race-list="papers"] li')).toHaveCount(n0 + 2);
  const d = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(d).toBeLessThanOrEqual(1);
});
