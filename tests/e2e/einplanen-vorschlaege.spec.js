// Bereich: Training, Woche und Challenge
// «Vorschläge in den Wochenplan übernehmen» (Noah 06.12.2026 «1a 2b 3b 4a 5»): on the page «Woche» a suggestion from an activity of Aktiv (Yoga, ticked
// regularly, not for 25 days) opens ONE window with the proposed day; you choose the time; a full week is said and names what could give way. Nothing is removed
// for you; Undo takes the session back. Fictional data (home0460-fixture.js, test_data_gtp_); the clock stands on Friday 9 October 2026, 09:00.
import { test, expect } from './clock.js';
import { openHome, homeFixture, day } from './home0460-fixture.js';
import { flowSeeded } from './wall-fixture.js';
import { put } from './aktiv-fixture.js';

/** Yoga every 4 days, the last time 25 days ago; a week plan of 4 hours (240 min) with 240 min planned already (60 today, 180 the day after tomorrow). */
function fixture() {
  const data = homeFixture();
  data.tables.settings.push(
    {
      key: 'training.plan',
      value: {
        sessions: [
          { id: 'test_data_gtp_s1', day: day(0), kind: 'bike', name: 'test_data_gtp_ Intervalle', mins: 60, zone: 4 },
          { id: 'test_data_gtp_s3', day: day(2), kind: 'bike', name: 'test_data_gtp_ Lange Ausfahrt', mins: 180, zone: 2 },
        ],
      },
    },
    { key: 'training.goal', value: { name: 'test_data_gtp_ Ziel', hours: 4 } },
  );
  return data;
}

const yogaTicks = () => [-45, -41, -37, -33, -29, -25].map((n) => ({ id: `test_data_gtp_yoga${n}`, actId: 'yoga', day: day(n), at: `${day(n)}T18:00:00+02:00`, min: 45, n: 1 }));

test('Woche: a yoga suggestion opens the window, the time is chosen, the week is full, Undo takes it back', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const T = await openHome(page, context, info, { data: fixture() });
  await flowSeeded(page);
  await put(page, { flowLog: yogaTicks() });
  await page.goto('./#/week');
  await page.reload();
  const sg = page.locator('[data-sg-toggle]');
  if ((await sg.getAttribute('aria-expanded')) !== 'true') await sg.click();

  // 1. the suggestion comes from Aktiv: its reason names the days since the last tick and the usual gap
  const row = page.locator('[data-sugg="haken:yoga"]');
  await expect(row).toBeVisible();
  await expect(row).toContainText('25');
  await expect(row).toContainText('alle 4 Tage');

  // 2. «Take» opens the window; the day is proposed, the time is left to you
  await row.locator('[data-sg-take]').click();
  const sheet = page.locator('[data-plan-sheet]');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('[data-plan-day].on')).toHaveCount(1);
  await expect(sheet.locator('#pl-time')).toHaveValue('');

  // 3. the week is full (240 + 60 min against a plan of 240 min): it says so and names the smallest open session that is enough; nothing is removed
  const full = sheet.locator('[data-plan-full]');
  await expect(full).toBeVisible();
  await expect(full).toContainText('Intervalle');
  await expect(full).toContainText(T('Nothing is removed for you. You decide.'));

  // 4. a time is chosen, «Plan it» writes the session of the sport on the chosen day
  await sheet.locator('#pl-time').fill('07:30');
  const proposed = await sheet.locator('[data-plan-day].on').getAttribute('data-plan-day');
  await sheet.locator('[data-plan-save]').click();
  await expect(sheet).toHaveCount(0);
  const entry = page.locator(`[data-day="${proposed}"] [data-kind="sport"]`).filter({ hasText: 'Yoga' });
  await expect(entry).toHaveCount(1);
  await expect(entry).toContainText('07:30');
  await expect(row).toHaveCount(0); // planned now: no suggestion any more
  const plan = await page.evaluate(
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
  const yoga = plan.find((x) => x.sport === 'yoga');
  expect(yoga).toMatchObject({ day: proposed, time: '07:30', mins: 60 });
  expect(plan.filter((x) => x.sport !== 'yoga')).toHaveLength(2); // the two sessions that were there stay

  // 5. Undo takes it back
  await page.locator('.rtoast').getByRole('button', { name: T('Undo') }).first().click();
  await expect(entry).toHaveCount(0);
  await expect(row).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('Woche: the window «in die Woche legen» fits phone 320, phone 390 and the laptop; the main button is whole', async ({ page, context }, info) => {
  test.skip(info.project.name === 'phone', 'the sizes are set inside the test, one project is enough');
  await openHome(page, context, info, { data: fixture() });
  await flowSeeded(page);
  await put(page, { flowLog: yogaTicks() });
  await page.goto('./#/week');
  await page.reload();
  const sg = page.locator('[data-sg-toggle]');
  if ((await sg.getAttribute('aria-expanded')) !== 'true') await sg.click();
  for (const [w, h] of [[320, 568], [390, 844], [1440, 700], [1440, 900]]) {
    await page.setViewportSize({ width: w, height: h });
    const row = page.locator('[data-sugg="haken:yoga"]');
    await row.scrollIntoViewIfNeeded();
    await row.locator('[data-sg-take]').click();
    const sheet = page.locator('[data-plan-sheet]');
    await expect(sheet).toBeVisible();
    await expect(sheet.locator('[data-plan-full]')).toBeVisible();
    await sheet.evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished.catch(() => {})))); // the window slides in from below: measure when it stands still
    const b = await sheet.boundingBox();
    expect(b.x, `window at ${w}x${h}`).toBeGreaterThanOrEqual(-0.5);
    expect(b.y).toBeGreaterThanOrEqual(-0.5);
    expect(b.x + b.width).toBeLessThanOrEqual(w + 0.5);
    expect(b.y + b.height).toBeLessThanOrEqual(h + 0.5);
    const main = await sheet.locator('[data-plan-save]').boundingBox();
    expect(main.y + main.height, `main button at ${w}x${h}`).toBeLessThanOrEqual(h + 0.5);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await page.keyboard.press('Escape');
    await expect(sheet).toHaveCount(0);
  }
});
