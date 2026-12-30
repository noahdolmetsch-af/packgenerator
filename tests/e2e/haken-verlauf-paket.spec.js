// Bereich: Auswerten und Analyse
// Paket «Haken-Verlauf» (Noah 29.11.2026): the list with day, time and device, «Woher kommt die Zahl?», the self-test, «Von selbst zählen».
// German, phone + desktop, fictional ticks, the clock on Friday 9 October 2026.
import { tapMin } from './tapmin.js';
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { flowSeeded } from './wall-fixture.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
const press = (loc, info) => (info.project.name === 'phone' ? loc.tap() : loc.click());
const tick = (id, actId, back, extra = {}) => ({ id: `test_hvp_${id}`, actId, day: addDays(TODAY, -back), at: `${addDays(TODAY, -back)}T08:30:00+02:00`, n: 1, ...extra });

async function open(page, context, hash, rows) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.addInitScript(() => { globalThis.__pgCardsOpen = true; }); // Auswerten › Woche: the cards after the first start as one line (01.12.2026); this spec looks at them
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow');
  await ready(page);
  await flowSeeded(page);
  await put(page, rows);
  await page.goto(hash);
  await page.reload();
  await ready(page);
  return errors;
}

const noOverflow = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);

test('Liste: every tick with day, time and where it came from; weeks fold; the grid comes back', async ({ page, context }, info) => {
  const flowLog = [
    tick('a', 'gym', 0, { min: 45, dev: 'phone' }),
    tick('b', 'yoga', 0, { at: `${TODAY}T18:10:00+02:00`, dev: 'computer', sub: 'studio' }),
    tick('c', 'gym', 2, { via: 'strava', stravaId: '99', min: 60 }),
    tick('d', 'gym', 3),
    tick('e', 'gym', 12, { dev: 'phone' }),
  ];
  const errors = await open(page, context, './#/auswerten/woche', { flowLog });
  const card = page.locator('[data-haken-verlauf]');
  await expect(card.locator('[data-hv-grid]')).toBeVisible();
  await press(card.locator('[data-hv-ansicht] [role="radio"]').nth(1), info);
  const list = card.locator('[data-haken-liste]');
  await expect(list).toBeVisible();
  await expect(card.locator('[data-hv-grid]')).toHaveCount(0);
  // this week is open: the two ticks of today, newest first, with the device
  const a = list.locator('[data-hv-tick="test_hvp_a"]');
  const b = list.locator('[data-hv-tick="test_hvp_b"]');
  await expect(a).toContainText('08:30');
  await expect(a).toContainText(T('Phone|hv'));
  await expect(a).toContainText('45');
  await expect(b).toContainText('18:10');
  await expect(b).toContainText(T('Computer|hv'));
  await expect(list.locator('[data-hv-tick="test_hvp_c"]')).toContainText(T('Strava|hv'));
  await expect(list.locator('[data-hv-tick="test_hvp_d"]')).toContainText(T('device not known|hv'));
  const order = await list.locator('[data-hv-tick]').evaluateAll((els) => els.map((x) => x.getAttribute('data-hv-tick')));
  expect(order.indexOf('test_hvp_b')).toBeLessThan(order.indexOf('test_hvp_a'));
  // the older week is shut; a tap opens it, a second tap shuts it
  const old = list.locator('[data-hl-toggle]').last();
  await expect(list.locator('[data-hv-tick="test_hvp_e"]')).toHaveCount(0);
  await press(old, info);
  await expect(list.locator('[data-hv-tick="test_hvp_e"]')).toBeVisible();
  await expect(old).toHaveAttribute('aria-expanded', 'true');
  expect((await old.boundingBox()).height).toBeGreaterThanOrEqual(await tapMin(page));
  await press(old, info);
  await expect(list.locator('[data-hv-tick="test_hvp_e"]')).toHaveCount(0);
  // the choice stays after a reload; back to the grid
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-haken-liste]')).toBeVisible();
  await press(page.locator('[data-hv-ansicht] [role="radio"]').first(), info);
  await expect(page.locator('[data-hv-grid]')).toBeVisible();
  await noOverflow(page);
  expect(errors).toEqual([]);
});

test('Liste: «Show all» brings the older ticks in months, closed; a Strava tick names the recording device', async ({ page, context }, info) => {
  const act = (id, device) => ({ id, day: addDays(TODAY, -2), time: '09:00', start: `${addDays(TODAY, -2)}T07:00:00Z`, name: 'Ride fiction', type: 'MountainBikeRide', kind: 'ride', km: 20, hm: 300, movingS: 3600, elapsedS: 3700, gearId: null, hrAvg: 130, hrMax: 160, commute: false, trainer: false, wAvg: null, wMax: null, wDevice: false, spdAvg: null, spdMax: null, cad: null, tempAvg: null, wNorm: null, kj: null, effort: null, line: null, workout: null, prs: 0, achv: 0, elevHigh: null, elevLow: null, device });
  const flowLog = [
    tick('r1', 'gym', 2, { via: 'strava', stravaId: 'test_hvp_s1', min: 60 }),
    tick('o1', 'gym', 200, { dev: 'phone' }),
    tick('o2', 'gym', 201),
    tick('o3', 'yoga', 400, { via: 'strava', stravaId: 'test_hvp_s2', min: 30 }),
  ];
  const errors = await open(page, context, './#/auswerten/woche', { flowLog, activities: [act('test_hvp_s1', 'Garmin Edge 1040'), act('test_hvp_s2', 'Strava App')] });
  const card = page.locator('[data-haken-verlauf]');
  await press(card.locator('[data-hv-ansicht] [role="radio"]').nth(1), info);
  const list = card.locator('[data-haken-liste]');
  await expect(list.locator('[data-hv-tick="test_hvp_r1"]')).toContainText('Garmin Edge 1040');
  await expect(list.locator('[data-hv-tick="test_hvp_r1"]')).toHaveAttribute('data-hv-rec', 'Garmin Edge 1040');
  // the period shows no old tick; the line offers all of them
  await expect(list.locator('[data-hv-tick="test_hvp_o1"]')).toHaveCount(0);
  const all = list.locator('[data-hl-alles]');
  await expect(all).toHaveAttribute('data-hl-alles', 'off');
  expect((await all.boundingBox()).height).toBeGreaterThanOrEqual(await tapMin(page));
  await press(all, info);
  await expect(all).toHaveAttribute('data-hl-alles', 'on');
  const months = list.locator('[data-hl-month]');
  await expect(months).toHaveCount(2);
  await expect(list.locator('[data-hv-tick="test_hvp_o1"]')).toHaveCount(0); // closed
  await press(months.first().locator('[data-hl-toggle]'), info);
  await expect(list.locator('[data-hv-tick="test_hvp_o1"]')).toBeVisible();
  await expect(list.locator('[data-hv-tick="test_hvp_o1"]')).toContainText(T('Phone|hv'));
  // «Strava App» is a source, not a device: the tick says only «Strava»
  await press(months.last().locator('[data-hl-toggle]'), info);
  await expect(list.locator('[data-hv-tick="test_hvp_o3"]')).not.toHaveAttribute('data-hv-rec', /.+/);
  // the choice stays after a reload; «only the chosen period» goes back
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-hl-alles]')).toHaveAttribute('data-hl-alles', 'on');
  await press(page.locator('[data-hl-alles]'), info);
  await expect(page.locator('[data-hl-month]')).toHaveCount(0);
  await noOverflow(page);
  expect(errors).toEqual([]);
});

test('Woher kommt die Zahl?: a tap on a sentence lists the ticks behind it, the window fits', async ({ page, context }, info) => {
  const flowLog = [0, 1, 3, 5, 8, 10, 14, 20].map((b) => tick(`g${b}`, 'gym', b, { min: 40, dev: 'phone' }));
  const errors = await open(page, context, './#/auswerten/woche', { flowLog });
  const sentence = page.locator('[data-tw-belege="day"]');
  await expect(sentence).toBeVisible();
  expect((await sentence.boundingBox()).height).toBeGreaterThanOrEqual(await tapMin(page));
  await press(sentence, info);
  const sheet = page.locator('[data-belege-sheet="day"]');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('[data-belege-text]')).toContainText(T('Today|tw'));
  await expect(sheet.locator('[data-belege-group="day"] [data-hv-tick="test_hvp_g0"]')).toContainText(T('Phone|hv'));
  const done = sheet.locator('[data-belege-done]');
  // the window slides in: wait until the main button has come to rest inside the screen
  await expect
    .poll(async () => {
      const box = await done.boundingBox();
      return box.y + box.height <= page.viewportSize().height && box.y >= 0;
    })
    .toBe(true);
  await press(done, info);
  await expect(sheet).toBeHidden();
  // the free days: the window names them and lists the last seven days
  await press(page.locator('[data-tw-belege="free"]'), info);
  await expect(page.locator('[data-belege-sheet="free"] [data-belege-free]')).toContainText(T('Without movement: {days}.').split('{days}')[0]);
  await press(page.locator('[data-belege-done]'), info);
  await noOverflow(page);
  expect(errors).toEqual([]);
});

test('Selbsttest: runs by itself, names two Gym, and the merge line stands in the card; «Check now» runs again', async ({ page, context }, info) => {
  const acts = [{ id: 'act-own-gym', name: 'Gym', nameDe: 'Gym', ring: 'move', icon: 'dumbbell', order: 99, goals: [], perTap: 1 }];
  const flowLog = [tick('s1', 'gym', 1), tick('s2', 'act-own-gym', 2)];
  const errors = await open(page, context, './#/auswerten/woche', { flowLog, flowActs: acts });
  const card = page.locator('[data-haken-verlauf]');
  const st = card.locator('[data-selbsttest]');
  await expect(st).toBeVisible();
  await expect(st).toHaveAttribute('data-st-issues', '1');
  await expect(st.locator('[data-st-issue^="doppelt"]')).toContainText('Gym');
  await expect(card.locator('[data-doppelt]')).toBeVisible();
  await expect(st.locator('[data-st-line]')).toContainText('9. Okt');
  await press(st.locator('[data-st-run]'), info);
  await expect(st).toHaveAttribute('data-st-issues', '1');
  expect(errors).toEqual([]);
});

test('Selbsttest: clean data says all agree', async ({ page, context }) => {
  const errors = await open(page, context, './#/auswerten/woche', { flowLog: [tick('c1', 'gym', 1), tick('c2', 'yoga', 2)] });
  const st = page.locator('[data-selbsttest]');
  await expect(st).toHaveAttribute('data-st-issues', '0');
  await expect(st.locator('[data-st-line]')).toContainText(T('Check again|st'));
  expect(errors).toEqual([]);
});

test('Von selbst: clear watch workouts count by themselves, can be seen in the list and the type can be stopped', async ({ page, context }, info) => {
  const healthDays = [{ date: addDays(TODAY, -2), exercises: [{ type: 'OTHER', name: 'Sport', start: '18:00', end: '18:50', min: 50 }] }, { date: addDays(TODAY, -3), exercises: [{ type: 'OTHER', name: 'Aerobic Workout', start: '07:00', end: '07:40', min: 40 }] }];
  const errors = await open(page, context, './#/flow', { healthDays });
  // both workouts are clear (10 to 180 minutes, the last days): they count by themselves, nothing is asked
  await expect(page.locator('[data-fitbit-zaehlen]')).toHaveCount(0);
  await page.goto('./#/flow/sports');
  await ready(page);
  const rules = page.locator('[data-fz-rules]');
  await expect(rules).toBeVisible();
  await expect(rules.locator('summary')).toContainText('Gym'); // one quiet line with the sports in the person's words
  await press(rules.locator('summary'), info);
  await expect(rules.locator('[data-fz-rule="gym"]')).toContainText(T('counts for «{name}»').replace('{name}', 'Gym'));
  const stop = page.locator('[data-fz-stop="gym"]');
  expect((await stop.boundingBox()).height).toBeGreaterThanOrEqual(await tapMin(page));
  // the list says where the ticks came from
  await page.goto('./#/auswerten/woche');
  await ready(page);
  await press(page.locator('[data-hv-ansicht] [role="radio"]').nth(1), info);
  await expect(page.locator('[data-hv-source="fitbit"]')).toHaveCount(2);
  await expect(page.locator('[data-hv-source="fitbit"]').first()).toContainText(T('counted automatically|hv'));
  // stop this kind: nothing is counted by itself for it any more, the ticks already made stay
  await page.goto('./#/flow/sports');
  await ready(page);
  await press(page.locator('[data-fz-rules] summary'), info);
  await press(page.locator('[data-fz-stop="gym"]'), info);
  await expect(page.locator('[data-fz-rules]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
