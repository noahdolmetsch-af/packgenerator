// Bereich: Training, Woche und Challenge
// «Woche planen» impeccable-Funde (Noah «alle lösen mit deinen Vorschlägen» 02.01.2027, docs/decisions/woche-planen-funde.md): die Zeile oben
// zählt Plan und Vorschläge getrennt, «Alle übernehmen» fragt zuerst, «Hinzufügen» pro Tag, der Abschluss nennt die Zahlen und «Zur Woche»
// öffnet die geplante Woche. Erfundene Daten (home0460-fixture.js, test_data_gtp_); die Uhr steht auf Freitag 9. Oktober 2026.
import { test, expect } from './clock.js';
import { openHome, homeFixture, day } from './home0460-fixture.js';
import { flowSeeded } from './wall-fixture.js';
import { put } from './aktiv-fixture.js';

/** A plan of 4 h, a weekly plan (goal) of 6 h and a Saturday proposal of 3 h (yoga ticked on four Saturdays): 7 h together is too much. */
function fixture() {
  const data = homeFixture();
  data.tables.settings.push(
    { key: 'training.plan', value: { sessions: [
      { id: 'test_data_gtp_s1', day: day(0), kind: 'bike', name: 'test_data_gtp_ Intervalle', mins: 60, zone: 4 },
      { id: 'test_data_gtp_s3', day: day(2), kind: 'bike', name: 'test_data_gtp_ Lange Ausfahrt', mins: 180, zone: 2 },
    ] } },
    { key: 'training.goal', value: { name: 'test_data_gtp_ Ziel', hours: 6 } },
  );
  return data;
}
// Saturday 3 h in each of the four weeks (the proposal) and one 5 h tick on a weekday of its own each week (no second proposal): a usual week of 8 h
const yogaLog = () => [[-6, 180], [-13, 180], [-20, 180], [-27, 180], [-10, 300], [-16, 300], [-22, 300], [-28, 300]].map(([n, min]) => ({ id: `test_data_gtp_yoga${n}`, actId: 'yoga', day: day(n), at: `${day(n)}T09:30:00+02:00`, min, n: 1 }));

test('Woche planen: the line counts plan and proposals apart, Take all asks when the week would be too full', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const T = await openHome(page, context, info, { data: fixture() });
  await flowSeeded(page);
  await put(page, { flowLog: yogaLog() });
  await page.goto('./#/week/plan');
  await page.reload();
  await expect(page.locator('[data-week-line]')).toBeVisible();
  // the plan and the proposals stand apart, and the number has one name
  await expect(page.locator('[data-proposal]')).toHaveCount(1);
  await expect(page.locator('[data-week-line]')).toContainText('4 h');
  await expect(page.locator('[data-week-line-extra]')).toContainText('7 h');
  await expect(page.locator('[data-week-line]')).toContainText(T('Weekly plan: {h}', { h: '6 h' }));
  await expect(page.locator('[data-plan-key]')).toBeVisible();
  // the days come first: above «My goals this week» and the mix line is one quiet line
  const days = await page.locator('[data-plan-days]').boundingBox();
  const mix = await page.locator('[data-plan-mix]').boundingBox();
  expect(mix.height).toBeLessThan(90);
  expect(days.y).toBeGreaterThan(mix.y);
  // «Take all» asks first, because the week is above the weekly plan of 6 h
  await page.locator('[data-take-all]').click();
  const warn = page.locator('[data-take-warn]');
  await expect(warn).toBeVisible();
  await expect(warn).toContainText('6 h');
  // the proposal of 3 h does not fit the weekly plan, so «Only what fits» is not offered; Cancel closes the question and changes nothing
  await expect(page.locator('[data-take-warn-fit]')).toHaveCount(0);
  await warn.getByRole('button', { name: T('Cancel') }).click();
  await expect(warn).toHaveCount(0);
  await expect(page.locator('[data-plan-done]')).toHaveCount(0);
  await expect(page.locator('[data-proposal]')).toHaveCount(1);
  // taking all anyway writes the week and says its numbers against the weekly plan
  await page.locator('[data-take-all]').click();
  await page.locator('[data-take-warn-all]').click();
  await expect(page.locator('[data-plan-done-sum]')).toContainText('(Wochenplan 6 h)');
  expect(errors).toEqual([]);
});

test('Woche planen: the finished card says the numbers, Undo takes it back, To the week opens the week you planned', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { data: fixture() });
  await flowSeeded(page);
  await put(page, { flowLog: yogaLog() });
  await page.goto('./#/week/plan');
  await page.reload();
  await expect(page.locator('[data-proposal]')).toHaveCount(1);
  await page.locator('[data-take-all]').click();
  await page.locator('[data-take-warn-all]').click();
  await expect(page.locator('[data-plan-done]')).toBeVisible();
  await expect(page.locator('[data-plan-done-sum]')).toContainText('Einheiten');
  await expect(page.locator('[data-plan-done-week]')).toHaveAttribute('href', /#\/week\?w=\d{4}-\d{2}-\d{2}$/);
  // Undo: the page is open again and the proposal is back
  await page.locator('[data-plan-done-undo]').click();
  await expect(page.locator('[data-plan-done]')).toHaveCount(0);
  await expect(page.locator('[data-proposal]')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('Woche: the address #/week?w= opens that week, not the running one', async ({ page, context }, info) => {
  const T = await openHome(page, context, info, { data: fixture() });
  // Monday of the week after the clock's week (5 Oct 2026): 12 Oct
  await page.goto('./#/week?w=2026-10-12');
  await page.reload();
  await expect(page.locator('h1')).toHaveText(T('Next week'));
  await page.goto('./#/week?w=2026-10-05');
  await page.reload();
  await expect(page.locator('h1')).toHaveText(T('This week'));
  await page.goto('./#/week?w=nonsense');
  await page.reload();
  await expect(page.locator('h1')).toHaveText(T('This week'));
});

test('Woche planen: Add on a day lists your activities for that day and Own training opens the form', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info, { data: fixture() });
  await flowSeeded(page);
  await page.goto('./#/week/plan');
  await page.reload();
  const d = day(2);
  await page.locator(`[data-add-training="${d}"]`).click();
  const pick = page.locator(`[data-add-pick="${d}"]`);
  await expect(pick).toBeVisible();
  await expect(pick.locator('[data-add-act]').first()).toBeVisible();
  await pick.locator('[data-add-act]').first().click();
  await expect(page.locator('[data-plan-sheet]')).toBeVisible();
  expect(errors).toEqual([]);
});
