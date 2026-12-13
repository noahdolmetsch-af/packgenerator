// Bereich: Training, Woche und Challenge
// «TrainingPeaks jede Woche auswählen» (Noah 13.12.2026 «1-5a»): TrainingPeaks only offers its workouts; «Woche planen» shows them with ticks,
// the ticked ones go into the plan with one tap (and Undo), the others stay offered. Fictional data (home0460-fixture.js); the clock stands on Friday 9 October 2026.
import { test, expect } from './clock.js';
import { openHome, homeFixture, day } from './home0460-fixture.js';
import { put } from './aktiv-fixture.js';

const offer = (id, d, name, mins) => ({ id, day: day(d), kind: 'bike', name, mins, zone: null, src: 'tp' });

function fixture() {
  const data = homeFixture();
  data.tables.settings.push({
    key: 'training.plan',
    value: { sessions: [
      { id: 'test_data_gtp_s1', day: day(0), kind: 'bike', name: 'test_data_gtp_ Intervalle', mins: 60, zone: 4 },
      { id: 'test_data_gtp_s3', day: day(2), kind: 'bike', name: 'test_data_gtp_ Lange Ausfahrt', mins: 180, zone: 2 },
    ] },
  });
  return data;
}

test('Woche planen: TrainingPeaks offers, the ticked go into the plan, the rest stays offered', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const T = await openHome(page, context, info, { data: fixture() });
  await page.goto('./#/week/plan');
  await expect(page.locator('[data-plan-days]')).toBeVisible();
  await expect(page.locator('[data-plan-tp]')).toHaveCount(0); // nothing offered yet

  await put(page, {
    settings: [
      {
        key: 'trainingpeaks',
        value: {
          url: 'https://www.trainingpeaks.com/ical/TESTaaaa11bbbb.ics',
          pick: true,
          offered: true,
          offers: [offer('tp2-e2e1', 0, 'test_data_gtp_ Steady State', 60), offer('tp2-e2e2', 1, 'test_data_gtp_ VO2max', 60), offer('tp2-e2e3', 2, 'test_data_gtp_ Recovery spin', 45)],
        },
      },
    ],
  });
  await page.reload();
  const block = page.locator('[data-plan-tp]');
  await expect(block).toBeVisible();
  await expect(block.locator('[data-tp-offer]')).toHaveCount(3);
  await expect(block.locator('[data-tp-sum]')).toContainText('3 Einheiten');
  await expect(page.locator('[data-session^="tp2-"]')).toHaveCount(0); // offered only, not in the plan

  // the ticks are the app's proposal; make them what the test needs: Steady State and VO2max on, Recovery off
  const row = (id) => block.locator(`[data-tp-offer="${id}"]`);
  const setOn = async (id, on) => {
    if ((await row(id).getAttribute('data-tp-on')) !== (on ? 'yes' : 'no')) await row(id).locator('button.ib').click();
    await expect(row(id)).toHaveAttribute('data-tp-on', on ? 'yes' : 'no');
  };
  await setOn('tp2-e2e1', true);
  await setOn('tp2-e2e2', true);
  await setOn('tp2-e2e3', false);
  await expect(block.locator('[data-tp-take]')).toContainText('2 Einheiten übernehmen');

  // a change in the window: the length of Steady State, 45 minutes
  await row('tp2-e2e1').locator('button.tx').click();
  const sheet = page.locator('[data-plan-sheet]');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('[data-plan-why]')).toContainText('TrainingPeaks sagt');
  await sheet.locator('input[type="number"]').fill('45');
  await sheet.getByRole('button', { name: T('Use this') }).click();
  await expect(sheet).toHaveCount(0);
  await expect(row('tp2-e2e1')).toContainText('45 Min');

  await block.locator('[data-tp-take]').click();
  await expect(page.locator('[data-session="tp2-e2e1"]')).toBeVisible();
  await expect(page.locator('[data-session="tp2-e2e1"]')).toContainText('45 Min');
  await expect(page.locator('[data-session="tp2-e2e2"]')).toBeVisible();
  await expect(page.locator('[data-session="tp2-e2e3"]')).toHaveCount(0);
  await expect(block.locator('[data-tp-offer]')).toHaveCount(1); // only the unticked one stays offered
  await expect(row('tp2-e2e3')).toBeVisible();

  // it stays after a reload
  await page.reload();
  await expect(page.locator('[data-session="tp2-e2e2"]')).toBeVisible();
  await expect(page.locator('[data-plan-tp] [data-tp-offer]')).toHaveCount(1);
  expect(errors).toEqual([]);
});
