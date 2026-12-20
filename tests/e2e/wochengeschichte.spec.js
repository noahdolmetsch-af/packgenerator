// Bereich: Auswerten und Analyse
// «Deine Woche als Geschichte» (Probe 4 von «Mutiger bedienen», Noah «1-5a» 19.12.2026, docs/decisions/wochengeschichte.md): the week as pictures to tap
// through, opened by one line in the week card on Heute (Sunday from 17:00) and by a button in the Wochenblick. Fictional data only; the clock stands on
// Sunday 15 November 2026, 18:30 (Zürich), like tests/e2e/wochenkarte.spec.js.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { put } from './aktiv-fixture.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
const SUNDAY = '2026-11-15T18:30:00+01:00';
const THURSDAY = '2026-11-12T10:00:00+01:00';

const act = (id, day, movingS, km, hm) => ({ id: `test_wg_${id}`, day, kind: 'bike', type: 'Ride', name: 'Test ride', movingS, km, hm, hist: null });
const rows = {
  activities: [
    act('a', '2026-11-09', 7200, 60, 400), act('b', '2026-11-11', 5400, 45, 300), act('c', '2026-11-13', 7200, 37, 200), // this week: 5 h 30, 142 km
    act('d', '2026-11-02', 3600, 80, 500), act('e', '2026-11-04', 3600, 62, 300),
  ],
};
// the challenge «Draussen» (60 minutes a day) runs the whole month: three days of the week reach it with the rides above
const settings = [{ key: 'outdoor', value: { from: '2026-11-01', until: '2026-11-30', goalMin: 60, name: 'Outdoors' } }];

async function open(page, context, at, hash = './#/', off = false) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript((off) => {
    localStorage.setItem('lang', 'de');
    if (off) localStorage.setItem('ops.wochengeschichte', '0');
  }, off);
  await page.clock.install({ time: new Date(at) });
  await page.goto('./#/');
  await ready(page);
  await put(page, { ...rows, settings });
  await page.goto(hash);
  await page.reload();
  await ready(page);
}

test('on Sunday evening the week card opens the story; the last picture keeps a goal for next week', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page, context, SUNDAY);
  const card = page.locator('[data-section="week-card"]');
  await expect(card).toBeVisible();
  const line = card.locator('[data-wk-story]');
  await expect(line).toHaveText(T('Your week as a story'));
  await expect(line).toHaveAttribute('href', '#/auswerten/woche?w=2026-11-09&geschichte=1');
  await line.click();

  const story = page.locator('[data-wochengeschichte]');
  await expect(story).toBeVisible();
  await expect(story).toHaveAttribute('data-slide', 'cover');
  await expect(story.locator('[data-wg-num="km"]')).toContainText('142');
  await expect(story.locator('[data-wg-num="hours"]')).toContainText('5 h 30');
  await expect(story.locator('[data-wg-num="n"]')).toContainText('3');

  const next = story.locator('[data-wg-next]');
  await next.click();
  await expect(story).toHaveAttribute('data-slide', 'days');
  await expect(story).toContainText(T('Outdoors'));
  await expect(story.locator('.dots li.on')).toHaveCount(3);
  await next.click();
  await expect(story).toHaveAttribute('data-slide', 'act'); // no trip this week: the longest activity
  await expect(story).toContainText('Test ride');
  // «What does you good» needs 90 days of answers: with this little data it is left out, the story goes on to the end
  await next.click();
  if ((await story.getAttribute('data-slide')) === 'good') await next.click();
  await expect(story).toHaveAttribute('data-slide', 'take');
  await expect(story).toContainText(T('What do you take along?'));
  await story.locator('[data-wg-goal]').fill('Test: zweimal draussen');
  await story.locator('[data-wg-keep]').click();
  await expect(story.locator('[data-wg-kept]')).toBeVisible();
  await expect(story.locator('[data-wg-plan]')).toHaveAttribute('href', '#/week');

  await story.locator('[data-wg-review]').click();
  await expect(story).toHaveCount(0);
  await expect(page).toHaveURL(/#\/auswerten\/woche\?w=2026-11-09$/);
  // the goal stands where the Wochenblick keeps it: «My note and my goal» of the next week
  const goal = await page.evaluate(
    () =>
      new Promise((res) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const q = r.result.transaction('settings').objectStore('settings').get('weeknotes');
          q.onsuccess = () => (r.result.close(), res(q.result?.value ?? null));
        };
      }),
  );
  expect(JSON.stringify(goal)).toContain('Test: zweimal draussen');
  expect(errors).toEqual([]);
});

test('the Wochenblick has the button any day; Escape closes and the arrow keys go through', async ({ page, context }) => {
  await open(page, context, THURSDAY, './#/auswerten/woche');
  const btn = page.locator('[data-wg-open]');
  await expect(btn).toHaveText(T('Your week as a story'));
  await btn.click();
  const story = page.locator('[data-wochengeschichte]');
  await expect(story).toHaveAttribute('data-slide', 'cover');
  await page.keyboard.press('ArrowRight');
  await expect(story).toHaveAttribute('data-slide', 'days');
  await page.keyboard.press('ArrowLeft');
  await expect(story).toHaveAttribute('data-slide', 'cover');
  await page.keyboard.press('Escape');
  await expect(story).toHaveCount(0);
  await expect(btn).toBeVisible();
});

test('with the switch off there is no line on Sunday and no button in the Wochenblick', async ({ page, context }) => {
  await open(page, context, SUNDAY, './#/', true);
  const card = page.locator('[data-section="week-card"]');
  await expect(card).toBeVisible();
  await expect(card.locator('[data-wk-story]')).toHaveCount(0);
  await page.goto('./#/auswerten/woche');
  await expect(page.locator('[data-wochenrueckblick]')).toBeVisible();
  await expect(page.locator('[data-wg-open]')).toHaveCount(0);
});
