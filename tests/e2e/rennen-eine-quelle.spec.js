// Bereich: Rennen
// One source for the start and the days of a race (Noah 14.12.2026 «1-5a»): «Start and goal» writes the day and the days of the trip, so the header and the
// other parts show them; an old stored goal in days moves to the trip once. Invented sample race; German UI.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';
import { settle } from './settle.js';

const idb = (page, fn, arg) =>
  page.evaluate(
    ([src, a]) =>
      new Promise((done, fail) => {
        const req = indexedDB.open('pack-generator');
        req.onerror = fail;
        req.onsuccess = async () => {
          const db = req.result;
          try {
            // eslint-disable-next-line no-new-func
            done(await new Function('db', 'a', `return (${src})(db, a)`)(db, a));
          } catch (e) {
            fail(e);
          } finally {
            db.close();
          }
        };
      }),
    [fn.toString(), arg],
  );

const getTrip = (page) =>
  idb(page, (db) => new Promise((ok) => {
    db.transaction('trips').objectStore('trips').get('race-sample').onsuccess = (e) => ok({ startDate: e.target.result.startDate, days: e.target.result.days });
  }));
const getRace = (page) =>
  idb(page, (db) => new Promise((ok) => {
    db.transaction('settings').objectStore('settings').get('races').onsuccess = (e) => ok(e.target.result?.value?.races?.['race-sample'] ?? null);
  }));

test('Start and goal: the day and the days are those of the trip, an old goal moves there once', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').click();
  await expect(page.locator('[data-race-sample]')).toBeVisible();
  await settle(page);
  await page.goto('./#/race/race-sample/strategy');
  const day = page.locator('[data-race-start-day]');
  await expect(day).toBeVisible();
  const before = await getTrip(page);
  const intro0 = await page.locator('.rc-intro').innerText();
  // a new day and a goal in days: both are written on the trip
  const next = new Date(`${before.startDate}T12:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 7);
  const nextDay = next.toISOString().slice(0, 10);
  await day.fill(nextDay);
  await day.blur();
  const goal = page.locator('[data-race-target]');
  await goal.fill('12');
  await goal.blur();
  await expect.poll(() => getTrip(page)).toEqual({ startDate: nextDay, days: 12 });
  // the header reads the same day: it starts one week later
  await expect.poll(async () => await page.locator('.rc-intro').innerText()).not.toBe(intro0);
  await page.reload();
  await expect(page.locator('[data-race-start-day]')).toHaveValue(nextDay);
  await expect(page.locator('[data-race-target]')).toHaveValue('12');
  expect((await getRace(page)).targetDays).toBeUndefined();
  // an old goal in days (as stored by an older version, or put back by a scenario) moves to the trip once and is gone from the race
  await idb(page, (db) => new Promise((ok) => {
    const tx = db.transaction('settings', 'readwrite');
    const st = tx.objectStore('settings');
    st.get('races').onsuccess = (e) => {
      const rec = e.target.result;
      rec.value.races['race-sample'].targetDays = 9;
      st.put(rec);
    };
    tx.oncomplete = () => ok(true);
  }));
  await page.reload();
  await expect.poll(async () => (await getTrip(page)).days).toBe(9);
  await expect.poll(async () => (await getRace(page)).targetDays).toBeUndefined();
  await expect(page.locator('[data-race-target]')).toHaveValue('9');
  expect(errors).toEqual([]);
});

test('Goal in days: the plan stretches the riding hours to reach it and says so, a goal out of reach is said', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info);
  await page.goto('./#/race');
  await page.locator('[data-race-sample-open]').click();
  await expect(page.locator('[data-race-sample]')).toBeVisible();
  await settle(page);
  await page.goto('./#/race/race-sample/strategy');
  const goal = page.locator('[data-race-target]');
  await expect(goal).toBeVisible();
  const setGoal = async (n) => {
    await page.goto('./#/race/race-sample/strategy');
    await expect(goal).toBeVisible();
    await goal.fill(String(n));
    await goal.blur();
    await expect.poll(async () => (await getTrip(page)).days).toBe(n);
  };
  const daysOfPlan = async () => {
    await page.goto('./#/race/race-sample/plan');
    const sum = page.locator('[data-race-summary]');
    await expect(sum).toBeVisible();
    return Number(/nach (\d+) Tag/.exec(await sum.innerText())[1]);
  };
  // a long goal: nothing to say
  await setGoal(40);
  const natural = await daysOfPlan();
  expect(natural).toBeGreaterThan(3);
  await expect(page.locator('[data-race-goal-note]')).toHaveCount(0);
  // one day less: the plan rides longer days and says so
  await setGoal(natural - 1);
  const shorter = await daysOfPlan();
  expect(shorter).toBeLessThanOrEqual(natural - 1);
  await expect(page.locator('[data-race-goal-note]')).toContainText('bis zu');
  await page.goto('./#/race/race-sample/strategy');
  await expect(page.locator('[data-race-goal-note]')).toContainText(`Für ${natural - 1} Tage`);
  // a goal that cannot be reached: the plan keeps its days and shows the gap
  await setGoal(2);
  await expect(page.locator('[data-race-goal-note]')).toContainText('Der Plan braucht');
  expect(errors).toEqual([]);
});
