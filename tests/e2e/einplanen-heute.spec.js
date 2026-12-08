// Bereich: Heute
// «Vorschläge in den Wochenplan übernehmen» (Noah 06.12.2026 «1a 2b 3b 4a 5»), Ort Heute: the hint under «Heute abhaken» («Yoga: 12 days without a tick, otherwise every 3 days»)
// gets the button «Diese Woche einplanen»; it opens the window of the page Woche. Fictional data (home0460-fixture.js); the clock stands on Friday 9 October 2026, 09:00.
import { test, expect } from './clock.js';
import { openHome, homeFixture, day } from './home0460-fixture.js';
import { flowSeeded } from './wall-fixture.js';
import { put } from './aktiv-fixture.js';

/** A week plan of 4 hours with 240 min planned already (60 today, 180 the day after tomorrow): a yoga session of 60 min makes it full. */
function fixture() {
  const data = homeFixture();
  data.tables.settings.push(
    {
      key: 'training.plan',
      value: {
        sessions: [
          { id: 'test_data_gth_s1', day: day(0), kind: 'bike', name: 'test_data_gth_ Intervalle', mins: 60, zone: 4 },
          { id: 'test_data_gth_s3', day: day(2), kind: 'bike', name: 'test_data_gth_ Lange Ausfahrt', mins: 180, zone: 2 },
        ],
      },
    },
    { key: 'training.goal', value: { name: 'test_data_gth_ Ziel', hours: 4 } },
  );
  return data;
}

// yoga every 3 days, the last time 12 days ago: a gap (from 6 days, twice the usual)
const yogaTicks = () => [-33, -30, -27, -24, -21, -18, -15, -12].map((n) => ({ id: `test_data_gth_yoga${n}`, actId: 'yoga', day: day(n), at: `${day(n)}T18:00:00+02:00`, min: 45, n: 1 }));

async function open(page, context, info) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const T = await openHome(page, context, info, { data: fixture() });
  await flowSeeded(page);
  await put(page, { flowLog: yogaTicks() });
  await page.reload();
  const ab = page.locator('[data-section="abfragen"]');
  if (await ab.isVisible().catch(() => false)) await ab.locator('[data-ab-later]').click();
  return { T, errors };
}

const readPlan = (page) =>
  page.evaluate(
    () =>
      new Promise((res) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const q = r.result.transaction('settings').objectStore('settings').get('training.plan');
          q.onsuccess = () => {
            r.result.close();
            res(q.result?.value?.sessions ?? []);
          };
        };
      }),
  );

test('Heute: the gap line offers the window, the time is chosen, the week is full, Undo takes it back', async ({ page, context }, info) => {
  const { T, errors } = await open(page, context, info);
  const line = page.locator('[data-haken-top] [data-haken-hinweis="gap"]');
  await expect(line).toBeVisible();
  const btn = page.locator('[data-haken-top] [data-haken-plan]');
  await expect(btn).toBeVisible();
  await expect(btn).toContainText(T('Plan this week'));

  await btn.click();
  const sheet = page.locator('[data-plan-sheet]');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('[data-plan-day].on')).toHaveCount(1);
  await expect(sheet.locator('#pl-time')).toHaveValue('');
  await expect(sheet.locator('[data-plan-full]')).toContainText(T('Nothing is removed for you. You decide.'));

  await sheet.locator('#pl-time').fill('07:30');
  const proposed = await sheet.locator('[data-plan-day].on').getAttribute('data-plan-day');
  await sheet.locator('[data-plan-save]').click();
  await expect(sheet).toHaveCount(0);
  await expect.poll(async () => (await readPlan(page)).find((x) => x.sport === 'yoga')).toMatchObject({ day: proposed, time: '07:30', mins: 60 });
  expect((await readPlan(page)).filter((x) => x.sport !== 'yoga')).toHaveLength(2); // the two sessions that were there stay
  await expect(btn).toHaveCount(0); // planned now: no more button

  await page.locator('.rtoast').getByRole('button', { name: T('Undo') }).first().click();
  await expect.poll(async () => (await readPlan(page)).some((x) => x.sport === 'yoga')).toBe(false);
  await expect(btn).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('Heute: the line with the button stays on one tidy row, the window fits and the main button is whole', async ({ page, context }, info) => {
  await open(page, context, info);
  const btn = page.locator('[data-haken-top] [data-haken-plan]');
  await expect(btn).toBeVisible();
  const { width: w, height: h } = page.viewportSize();
  const bb = await btn.boundingBox();
  expect(bb.x + bb.width).toBeLessThanOrEqual(w + 0.5);
  await btn.click();
  const sheet = page.locator('[data-plan-sheet]');
  await expect(sheet).toBeVisible();
  await sheet.evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished.catch(() => {})))); // the window slides in from below: measure when it stands still
  const b = await sheet.boundingBox();
  expect(b.x).toBeGreaterThanOrEqual(-0.5);
  expect(b.y).toBeGreaterThanOrEqual(-0.5);
  expect(b.x + b.width).toBeLessThanOrEqual(w + 0.5);
  expect(b.y + b.height).toBeLessThanOrEqual(h + 0.5);
  const main = await sheet.locator('[data-plan-save]').boundingBox();
  expect(main.y + main.height).toBeLessThanOrEqual(h + 0.5);
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
});
