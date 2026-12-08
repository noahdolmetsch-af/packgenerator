// «Draussen» challenge on Heute (Noah 21.11.2026 «1a 2b 3a 4a»): start, Strava minutes and minutes by hand count together,
// Undo, the days as dots, the light line from 16:00, change and end. Fictional data only (home0460 fixture: the clock stands
// on Friday 9 October 2026, 17:00 Zürich); the challenge started on 6 October, day 4 of 26. SHOTS=<folder> saves pictures.
// «Jede Sache nur einmal» (Noah 07.12.2026): on Heute the minutes of today stand in the line of the card «Für heute»; the card there keeps the course and the buttons.
// The tests that read every line of the card open it where it is whole: Challenges (`#/flow/challenges`).
import { test, expect } from './clock.js';
import { openHome, homeFixture, day } from './home0460-fixture.js';

const walk = (id, d, min, extra = {}) => ({ id: `test_out_${id}`, day: d, kind: 'hike', type: 'Walk', name: 'Test walk', movingS: min * 60, km: 3, hm: 0, hist: null, ...extra });
const rec = (hand = {}) => ({ key: 'outdoor', value: { name: 'Outdoors', goalMin: 90, from: day(-3), until: day(22), hand, stopped: false, closed: false, no: null } });
/** the card with every line: the page Challenges (on Heute the card is lean, the line of «Für heute» says the minutes) */
async function wholeCard(page) {
  await page.goto('./#/flow/challenges');
  await expect(page.locator('[data-outdoor-card]')).toBeVisible({ timeout: 20000 });
}
function fixture(rows = {}) {
  const data = homeFixture();
  data.tables.activities = rows.activities ?? [];
  data.tables.settings = [...data.tables.settings, ...(rows.settings ?? [])];
  if (rows.healthDays) data.tables.healthDays = [...(data.tables.healthDays ?? []), ...rows.healthDays];
  return data;
}

test('without a challenge one quiet line offers it; Start makes the card, minutes add up with Undo', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const T = await openHome(page, context, info, { hour: 17, data: fixture() });
  const offer = page.locator('[data-outdoor-offer]');
  await expect(offer).toBeVisible();
  if (process.env.SHOTS) {
    await offer.evaluate((el) => (el.style.outline = '3px solid #f08a24')); // the new part, framed for the pictures
    await offer.scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${process.env.SHOTS}/draussen-start-${info.project.name === 'phone' ? 390 : 1440}.png` });
  }
  await offer.locator('[data-outdoor-start]').click();
  await page.locator('dialog.oc-sheet').getByRole('button', { name: T('Start'), exact: true }).click();
  const card = page.locator('[data-outdoor-card]');
  await expect(card).toBeVisible();
  const line = page.locator('[data-fuer-heute] [data-cl-outdoor]');
  await expect(line).toContainText(T('Day {n} of {total}', { n: 1, total: 84 }));
  await expect(line).toContainText('0 ');
  await expect(card.locator('[data-outdoor-now]')).toHaveCount(0); // once: the card on Heute does not say the minutes again
  await card.locator('[data-outdoor-add="30"]').click();
  await expect(line).toContainText('30 ');
  await page.getByRole('button', { name: /Rückgängig/ }).first().click();
  await expect(line).toContainText('0 ');
  expect(errors).toEqual([]);
});

test('Strava minutes and minutes by hand add up, the trainer does not count, own minutes without a sport', async ({ page, context }, info) => {
  const acts = [walk('a', day(-3), 100), walk('b', day(-2), 60), walk('c', day(-1), 20), walk('d', day(0), 40), walk('e', day(0), 50, { type: 'Ride', kind: 'bike', trainer: true })];
  const T = await openHome(page, context, info, { hour: 17, data: fixture({ activities: acts, settings: [rec({ [day(-2)]: [30], [day(0)]: [15] })] }) });
  await wholeCard(page);
  const card = page.locator('[data-outdoor-card]');
  await expect(card).toContainText(T('Day {n} of {total}', { n: 4, total: 26 }));
  await expect(card.locator('[data-outdoor-now]')).toContainText('55 ');
  await expect(card.locator('[data-outdoor-strava]')).toContainText('40');
  await expect(card).toContainText(T('{n} min to go', { n: 35 }));
  await expect(card.locator('.dots i.ok')).toHaveCount(2); // 22nd (100) and 23rd (60 + 30)
  await expect(card.locator('.dots i.miss')).toHaveCount(1); // the 24th (20)
  await expect(card.locator('.dots i.today')).toHaveCount(1);
  await expect(card.locator('[data-outdoor-light]')).toContainText(T('The sun sets at {set}.', { set: '' }).slice(0, 12));
  // jump-off (Challenges nach Gelegenheit): while the day is open, a link to the trip tips
  await expect(card.locator('[data-outdoor-tips]')).toHaveAttribute('href', '#/trips/dreams');
  await expect(card.locator('[data-outdoor-tips]')).toContainText(T('Trip tips for your time'));
  if (process.env.SHOTS) {
    await card.evaluate((el) => (el.style.outline = '3px solid #f08a24')); // the new part, framed for the pictures
    await card.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${process.env.SHOTS}/draussen-offen-${info.project.name === 'phone' ? 390 : 1440}.png` });
  }
  await card.locator('[data-own-min-input]').fill('120');
  await card.locator('[data-own-min-input]').press('Enter');
  await expect(card.locator('[data-outdoor-now]')).toContainText(T('Done today: {min} of {goal} min', { min: 175, goal: 90 }));
  await expect(card.locator('.dots i.ok')).toHaveCount(3);
  await expect(card.locator('[data-outdoor-tips]')).toHaveCount(0); // the day is done: no more tip
  if (process.env.SHOTS) {
    await card.scrollIntoViewIfNeeded();
    await page.waitForTimeout(8500); // the message with Undo is gone
    await page.screenshot({ path: `${process.env.SHOTS}/draussen-${info.project.name === 'phone' ? 390 : 1440}.png` });
  }
});

test('the challenge can be changed and ended', async ({ page, context }, info) => {
  const T = await openHome(page, context, info, { hour: 17, data: fixture({ settings: [rec()] }) });
  const card = page.locator('[data-outdoor-card]');
  await card.locator('[data-outdoor-change]').click();
  const sheet = page.locator('dialog.oc-sheet');
  await sheet.locator('input.num').fill('60');
  await sheet.getByRole('button', { name: T('Save'), exact: true }).click();
  await expect(page.locator('[data-fuer-heute] [data-cl-outdoor]')).toContainText(' 60 ');
  await card.locator('[data-outdoor-change]').click();
  await sheet.getByRole('button', { name: T('End the challenge') }).click();
  await expect(card).toHaveCount(0);
});

const pushOn = { key: 'push', value: { on: true, kinds: { outdoor: true } } };

test('the phone reminder: on shows its time and switches off, off offers the button and takes it back when the phone cannot be reached', async ({ page, context }, info) => {
  const T = await openHome(page, context, info, { hour: 17, data: fixture({ settings: [rec(), pushOn] }) });
  const card = page.locator('[data-outdoor-card]');
  const row = card.locator('[data-outdoor-remind]');
  await expect(row).toContainText(T('Reminder on the phone every day at {time}', { time: '16:00' }));
  if (process.env.SHOTS) {
    await row.evaluate((el) => (el.style.outline = '3px solid #f08a24')); // the new part, framed for the pictures
    await card.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${process.env.SHOTS}/draussen-erinnerung-an-${info.project.name === 'phone' ? 390 : 1440}.png` });
  }
  await row.locator('[data-outdoor-remind-off]').click();
  const on = row.locator('[data-outdoor-remind-on]');
  await expect(on).toContainText(T('Remind me on the phone every day at {time}', { time: '16:00' }));
  if (process.env.SHOTS) {
    await row.evaluate((el) => (el.style.outline = '3px solid #f08a24'));
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${process.env.SHOTS}/draussen-erinnerung-aus-${info.project.name === 'phone' ? 390 : 1440}.png` });
  }
  // the push server cannot be reached: the switch is taken back and the reason shows
  await page.route('**/api/push*', (r) => r.abort());
  await on.click();
  await expect(row.locator('[role="alert"]')).toBeVisible();
  await expect(on).toBeVisible();
});

test('the time of the reminder is set behind the pencil and saved with the challenge', async ({ page, context }, info) => {
  const T = await openHome(page, context, info, { hour: 17, data: fixture({ settings: [rec(), pushOn] }) });
  const card = page.locator('[data-outdoor-card]');
  await card.locator('[data-outdoor-change]').click();
  const sheet = page.locator('dialog.oc-sheet');
  await sheet.locator('[data-outdoor-at]').fill('17:30');
  await sheet.getByRole('button', { name: T('Save'), exact: true }).click();
  await expect(card.locator('[data-outdoor-remind]')).toContainText('17:30');
});

test('Tick off counts the minutes that are missing, a second tap takes them back, Strava stays', async ({ page, context }, info) => {
  const acts = [walk('t', day(0), 30)];
  const T = await openHome(page, context, info, { hour: 17, data: fixture({ activities: acts, settings: [rec({ [day(0)]: [10] })] }) });
  await wholeCard(page);
  const card = page.locator('[data-outdoor-card]');
  const tick = card.locator('[data-outdoor-tick]');
  await expect(tick).toContainText(T('Tick off|habit'));
  await expect(card.locator('[data-outdoor-now]')).toContainText(T('{n} min to go', { n: 50 }));
  if (process.env.SHOTS) {
    await card.evaluate((el) => (el.style.outline = '3px solid #f08a24')); // the new part, framed for the pictures
    await card.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${process.env.SHOTS}/draussen-abhaken-offen-${info.project.name === 'phone' ? 390 : 1440}.png` });
  }
  await tick.click();
  await expect(card.locator('[data-outdoor-now]')).toContainText(T('Done today: {min} of {goal} min', { min: 90, goal: 90 }));
  await expect(tick).toHaveAttribute('aria-pressed', 'true');
  await expect(tick).toContainText(T('Ticked · take back'));
  if (process.env.SHOTS) {
    await page.waitForTimeout(8500); // the message with Undo is gone
    await page.screenshot({ path: `${process.env.SHOTS}/draussen-abhaken-geschafft-${info.project.name === 'phone' ? 390 : 1440}.png` });
  }
  await tick.click();
  await expect(card.locator('[data-outdoor-now]')).toContainText(T('{n} min to go', { n: 50 }));
  await expect(card.locator('[data-outdoor-strava]')).toContainText('30'); // Strava stays
});

test('Tick off is not offered when Strava alone reached the goal', async ({ page, context }, info) => {
  await openHome(page, context, info, { hour: 17, data: fixture({ activities: [walk('u', day(0), 120)], settings: [rec()] }) });
  await wholeCard(page);
  const card = page.locator('[data-outdoor-card]');
  await expect(card.locator('[data-outdoor-now]')).toContainText('120');
  await expect(card.locator('[data-outdoor-tick]')).toHaveCount(0);
});

test('workouts of the watch count too, but not when Strava has the same walk, and not on the trainer', async ({ page, context }, info) => {
  const ex = (type, start, min) => ({ type, name: type, start, end: `${String(Math.floor((Number(start.slice(0, 2)) * 60 + Number(start.slice(3)) + min) / 60)).padStart(2, '0')}:${String((Number(start.slice(3)) + min) % 60).padStart(2, '0')}`, min });
  const health = [{ date: day(0), exercises: [ex('Walk', '07:30', 25), ex('Spinning', '12:00', 30), ex('Walk', '17:00', 99)] }];
  const acts = [walk('w', day(0), 40, { time: '17:05' })];
  const T = await openHome(page, context, info, { hour: 18, data: fixture({ activities: acts, healthDays: health, settings: [rec()] }) });
  await wholeCard(page);
  const card = page.locator('[data-outdoor-card]');
  await expect(card.locator('[data-outdoor-now]')).toContainText('65 '); // Strava 40 + watch 25; the same walk of 17:00 and the spinning do not count
  await expect(card.locator('[data-outdoor-strava]')).toContainText(T('{n} min from the watch', { n: 25 }));
});
