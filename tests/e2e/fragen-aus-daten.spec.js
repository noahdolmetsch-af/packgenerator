// «Fragen aus deinen Daten» (Noah 03.11.2026 «1b 2a 3a 4a 5a», «bau stufe 1»), German UI, phone 390 and desktop 1440,
// fictional data (home0460-fixture.js; the clock on Friday 9 October 2026, 09:00):
// - a resting pulse of 61 against a usual of 52: the morning window asks first, with «Warum frage ich das?»
// - the answer lands in the history; a normal day asks nothing; the switch under Deine Abfragen turns the rule off
import { test, expect } from './clock.js';
import { mkdirSync } from 'node:fs';
import { openHome as openHomeBase, homeFixture, day } from './home0460-fixture.js';
import { openRoundIfDue, toQuestion, toSelector, saveRound, toLastStep, notAsked } from './runde-fixture.js';
import { QUESTIONS, ON_AT_START } from '../../src/lib/abfragen.js';

// «Die App fragt dich» is a closed line on the page since 24.11.2026 (Noah «1-5a»): the page opens with it open
const goAbfragen = async (page) => {
  await page.goto('./#/me/abfragen');
  await page.locator('[data-datenfragen]').evaluate((d) => (d.open = true));
};

const SHOTS = '/tmp/claude-0/sn-shots/fad';
// the window opens only when asked (Noah 24.11.2026): open it after the home is ready, when something is due
async function openHome(page, context, info, opts) {
  const T = await openHomeBase(page, context, info, opts);
  await openRoundIfDue(page);
  return T;
}
const shot = async (page, info, name) => {
  mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: `${SHOTS}/${name}-${info.project.name === 'phone' ? 390 : 1440}.png`, fullPage: true });
};

function data(todayHr, { sleepMin = null, moods = null, sport = null, cfg = null, guess = false } = {}) {
  const d = homeFixture();
  const q = Object.fromEntries(QUESTIONS.filter((x) => ON_AT_START.has(x.id) && x.id !== 'erholung.akku').map((x) => [x.id, { on: false }]));
  d.tables.settings.push({ key: 'abfragen', value: { density: 'low', since: `${day(-1)}T19:00`, q, own: [] } });
  d.tables.healthDays = [
    // guess: long nights (8 h) go with a good mood (8), short ones (5 h) with a low one (5), every other day
    ...Array.from({ length: 20 }, (_, i) => ({ date: day(-(i + 1)), restingHr: 51 + (i % 3), ...(guess ? { sleep: { asleepMin: i % 2 ? 300 : 480 } } : {}) })),
    { date: day(0), restingHr: todayHr, ...(sleepMin != null ? { sleep: { asleepMin: sleepMin } } : {}) },
  ];
  if (sport) d.tables.sportItems = sport.map(([kind, n, extra], i) => ({ id: `fad-s${i}`, sport: 'act:tennis', kind, day: day(n), at: `${day(n)}T18:00`, ...extra }));
  if (cfg) d.tables.settings.push({ key: 'datenfragen', value: cfg });
  if (guess) {
    d.tables.abAnswers = Array.from({ length: 20 }, (_, i) => ({ id: `fad-g${i}`, qid: 'spass.stimmung', area: 'spass', day: day(-(i + 1)), at: `${day(-(i + 1))}T20:40`, slot: `${day(-(i + 1))}T20:30`, kind: 'scale', value: i % 2 ? 5 : 8, note: null, unit: null, src: 'hand' }));
  }
  if (moods) {
    const row = (n, v) => ({ id: `fad-m${n}`, qid: 'spass.stimmung', area: 'spass', day: day(n), at: `${day(n)}T20:40`, slot: `${day(n)}T20:30`, kind: 'scale', value: v, note: null, unit: null, src: 'hand' });
    d.tables.abAnswers = [...Array.from({ length: 20 }, (_, i) => row(-(i + 3), 8)), ...moods.map((v, i) => row(i - 2, v))];
  }
  return d;
}

/**
 * The saved home forecast of today (Heute fetched it) and the calendar copy: both tables are not in the backup, so they
 * are written into the open database, then the page loads again. wx: fields of today's forecast; cal: [[startHourUtc, hours]].
 */
async function seed(page, { wx = null, cal = null, tasks = null }) {
  await page.evaluate(async ({ wx, cal, tasks }) => {
    const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const today = iso(new Date());
    const db = await new Promise((ok) => { const r = indexedDB.open('pack-generator'); r.onsuccess = () => ok(r.result); });
    const put = (store, rows) => new Promise((ok) => {
      const tx = db.transaction(store, 'readwrite');
      for (const row of rows) tx.objectStore(store).put(row);
      tx.oncomplete = ok;
    });
    if (wx) {
      // Heute fetches the forecast when it opens; that fetch writes the table when it lands. Wait for it first,
      // else it lands after the seed below and writes the mocked forecast (rain chance 60) over it.
      const has = () => new Promise((ok) => { const q = db.transaction('meta').objectStore('meta').get('homeForecast'); q.onsuccess = () => ok(!!q.result); });
      for (let i = 0; i < 100 && !(await has()); i++) await new Promise((r) => setTimeout(r, 100));
      const place = await new Promise((ok) => { const q = db.transaction('settings').objectStore('settings').get('homePlace'); q.onsuccess = () => ok(q.result.value); });
      await put('meta', [{ key: 'homeForecast', fetchedAt: new Date().toISOString(), place, days: [{ date: today, min: 9, max: 19, rainMm: 0, rainPct: 10, ...wx }] }]);
    }
    if (cal) await put('gEvents', cal.map(([h, len], i) => ({ id: `fad-e${i}`, gid: `fad-e${i}`, day: today, lastDay: today, cal: 'primary', title: 'Test', start: `${today}T${h}:00:00Z`, end: `${today}T${String(Number(h) + len).padStart(2, '0')}:00:00Z`, allDay: false, busy: true })));
    if (tasks) {
      await put('gTasks', tasks.map((days, i) => {
        const d = new Date();
        d.setDate(d.getDate() - days);
        return { id: `fad-t${i}`, list: 'l', title: 'test_data_gtp_ Steuern', due: iso(d), done: false };
      }));
    }
    db.close();
  }, { wx, cal, tasks });
  await page.reload();
  await openRoundIfDue(page); // the window opens only when asked (Noah 24.11.2026)
}

test.describe('Fragen aus deinen Daten', () => {
  test('a standout resting pulse: the question comes first, with the reason, the answer is saved', async ({ page, context }, info) => {
    const T = await openHome(page, context, info, { data: data(61) });
    const card = page.locator('[data-section="abfragen"]');
    await expect(card).toHaveJSProperty('open', true);
    // since 30.11.2026 (Frage des Moments, PR 1939) the core questions come first in the window (sleep, battery): walk to the data question
    const first = await toQuestion(card, 'daten.ruhepuls');
    await expect(first).toHaveAttribute('data-q', 'daten.ruhepuls');
    await expect(first.getByText(T('What did you do yesterday that throws you off so much today?'))).toBeVisible();
    await expect(first.locator('[data-why]')).toContainText('Warum frage ich das?');
    await expect(first.locator('[data-why]')).toContainText('Ruhepuls ist heute 61');
    await expect(first.locator('[data-why]')).toContainText('52');
    await expect(first.locator('[data-from-data]')).toHaveText('aus deinen Daten');
    mkdirSync(SHOTS, { recursive: true });
    await card.screenshot({ path: `${SHOTS}/fad-fenster-${info.project.name === 'phone' ? 390 : 1440}.png` });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
    await first.getByRole('button', { name: T('Alcohol|data'), exact: true }).click();
    await first.getByRole('button', { name: T('Stress|data'), exact: true }).click();
    await saveRound(card);
    await expect(card.locator('[data-q="daten.ruhepuls"]')).toHaveCount(0);
    // the answer is in the history and the question does not come back the next days
    await page.goto('./#/me/history');
    await expect(page.locator('[data-row="daten.ruhepuls"]').first()).toContainText('Alkohol');
  });

  test('a normal resting pulse asks nothing', async ({ page, context }, info) => {
    await openHome(page, context, info, { data: data(52) });
    const card = page.locator('[data-section="abfragen"]');
    await toQuestion(card, 'erholung.akku');
    await notAsked(page.locator('[data-section="abfragen"]'), '[data-q="daten.ruhepuls"]');
  });

  test('the switch under Deine Abfragen turns the rule off and on', async ({ page, context }, info) => {
    const T = await openHome(page, context, info, { data: data(61) });
    await goAbfragen(page);
    const rule = page.locator('[data-rule="ruhepuls"]');
    await expect(rule).toBeVisible();
    await expect(rule.locator('b').filter({ hasText: T('Resting pulse above your usual') })).toBeVisible();
    await shot(page, info, 'fad-regel');
    const sw = rule.getByRole('switch');
    await expect(sw).toBeChecked();
    await sw.uncheck();
    await page.goto('./#/');
    await openRoundIfDue(page);
    await toQuestion(page.locator('[data-section="abfragen"]'), 'erholung.akku');
    await notAsked(page.locator('[data-section="abfragen"]'), '[data-q="daten.ruhepuls"]');
    await goAbfragen(page);
    await expect(page.locator('[data-rule="ruhepuls"]').getByRole('switch')).not.toBeChecked();
  });

  test('a short night asks what kept you awake, with the hours as the reason', async ({ page, context }, info) => {
    const T = await openHome(page, context, info, { data: data(52, { sleepMin: 295 }) });
    const card = page.locator('[data-section="abfragen"]');
    const q = await toQuestion(card, 'daten.schlaf');
    await expect(q).toBeVisible();
    await expect(q.getByText(T('What kept you awake last night?'))).toBeVisible();
    await expect(q.locator('[data-why]')).toContainText('4 h 55 min');
    await expect(card.locator('[data-q="daten.ruhepuls"]')).toHaveCount(0);
    await q.getByRole('button', { name: T('Thoughts|data'), exact: true }).click();
    await saveRound(card);
    await expect(card.locator('[data-q="daten.schlaf"]')).toHaveCount(0);
  });

  test('three low mood days ask what would do you good', async ({ page, context }, info) => {
    const T = await openHome(page, context, info, { data: data(52, { moods: [4, 5, 4] }) });
    const card = page.locator('[data-section="abfragen"]');
    const q = await toQuestion(card, 'daten.stimmung');
    await expect(q).toBeVisible();
    await expect(q.getByText(T('What would do you good today?'))).toBeVisible();
    await expect(q.locator('[data-why]')).toContainText('8');
    await mkdirSync(SHOTS, { recursive: true });
    await card.screenshot({ path: `${SHOTS}/fad2-stimmung-${info.project.name === 'phone' ? 390 : 1440}.png` });
    await q.getByRole('button', { name: T('A walk|data'), exact: true }).click();
    await saveRound(card);
    await expect(card.locator('[data-q="daten.stimmung"]')).toHaveCount(0);
  });

  test('normal sleep and mood ask nothing; all three rules have their switch', async ({ page, context }, info) => {
    await openHome(page, context, info, { data: data(52, { sleepMin: 450, moods: [7, 8, 7] }) });
    const card = page.locator('[data-section="abfragen"]');
    await toQuestion(card, 'erholung.akku');
    await notAsked(page.locator('[data-section="abfragen"]'), '[data-q^="daten."]');
    await goAbfragen(page);
    for (const id of ['ruhepuls', 'schlaf', 'stimmung', 'training', 'pause', 'spiel', 'platz']) await expect(page.locator(`[data-rule="${id}"]`).getByRole('switch')).toBeChecked();
  });

  test('a long day yesterday asks how the legs feel, with the time as the reason', async ({ page, context }, info) => {
    const d = data(52);
    d.tables.activities = [{ id: 'fad-a1', day: day(-1), kind: 'bike', name: 'Long loop', km: 90, movingS: 3.4 * 3600 }];
    const T = await openHome(page, context, info, { data: d });
    const card = page.locator('[data-section="abfragen"]');
    const q = await toQuestion(card, 'daten.training');
    await expect(q).toBeVisible();
    await expect(q.getByText(T('How do your legs feel after yesterday?'))).toBeVisible();
    await expect(q.locator('[data-why]')).toContainText('3 h 24 min');
    mkdirSync(SHOTS, { recursive: true });
    await card.screenshot({ path: `${SHOTS}/fad4-training-${info.project.name === 'phone' ? 390 : 1440}.png` });
    await q.getByRole('button', { name: T('Heavy legs|data'), exact: true }).click();
    await saveRound(card);
    await expect(card.locator('[data-q="daten.training"]')).toHaveCount(0);
  });

  test('six days without training ask what kept you from it', async ({ page, context }, info) => {
    const d = data(52);
    d.tables.activities = [{ id: 'fad-p1', day: day(-8), kind: 'bike', name: 'Loop', km: 40, movingS: 7200 }, { id: 'fad-p2', day: day(-6), kind: 'run', name: 'Run', km: 8, movingS: 3000 }];
    const T = await openHome(page, context, info, { data: d });
    const card = page.locator('[data-section="abfragen"]');
    const q = await toQuestion(card, 'daten.pause');
    await expect(q).toBeVisible();
    await expect(q.getByText(T('What kept you from training lately?'))).toBeVisible();
    await expect(q.locator('[data-why]')).toContainText('vor 6 Tagen');
    await card.screenshot({ path: `${SHOTS}/fad4-pause-${info.project.name === 'phone' ? 390 : 1440}.png` });
    await q.getByRole('button', { name: T('Tired|data'), exact: true }).click();
    await saveRound(card);
    await expect(card.locator('[data-q="daten.pause"]')).toHaveCount(0);
  });

  test('sports ticked off count as training: no pause question although Strava is six days back', async ({ page, context }, info) => {
    const d = data(52);
    d.tables.activities = [{ id: 'fad-p2', day: day(-6), kind: 'run', name: 'Run', km: 8, movingS: 3000 }];
    // Noah 21.11.2026: ticks of Aktiv on the last days (a run yesterday, yoga two days ago) and a tick of the weekly plan
    d.tables.flowLog = [
      { id: 'fad-t1', actId: 'run', day: day(-1), at: `${day(-1)}T07:30:00.000Z`, n: 1, min: 40 },
      { id: 'fad-t2', actId: 'yoga', day: day(-2), at: `${day(-2)}T18:00:00.000Z`, n: 1 },
    ];
    const T = await openHome(page, context, info, { data: d });
    await expect(page.locator('[data-section="abfragen"]')).toBeVisible();
    await expect(page.locator('[data-q="daten.pause"]')).toHaveCount(0);
    await expect(page.getByText(T('What kept you from training lately?'))).toHaveCount(0);
  });

  test('a game yesterday asks what worked, with the minutes as the reason', async ({ page, context }, info) => {
    const T = await openHome(page, context, info, { data: data(52, { sport: [['played', -1, { type: 'training', min: 90, court: 'clay', result: 'none', worked: '' }]] }) });
    const card = page.locator('[data-section="abfragen"]');
    const q = await toQuestion(card, 'daten.spiel');
    await expect(q).toBeVisible();
    await expect(q.getByText(T('How was the game yesterday? What worked, what did not?'))).toBeVisible();
    await expect(q.locator('[data-why]')).toContainText('90 Minuten');
    await card.screenshot({ path: `${SHOTS}/fad5-spiel-${info.project.name === 'phone' ? 390 : 1440}.png` });
    await q.getByRole('button', { name: T('Serve worked|data'), exact: true }).click();
    await saveRound(card);
    await expect(card.locator('[data-q="daten.spiel"]')).toHaveCount(0);
  });

  test('a court time marked as not played asks what got in the way', async ({ page, context }, info) => {
    const T = await openHome(page, context, info, { data: data(52, { sport: [['slot', -1, { time: '18:00', min: 60, court: 'clay', answer: 'skipped' }]] }) });
    const card = page.locator('[data-section="abfragen"]');
    const q = await toQuestion(card, 'daten.platz');
    await expect(q).toBeVisible();
    await expect(q.getByText(T('What got in the way of the court time?'))).toBeVisible();
    await card.screenshot({ path: `${SHOTS}/fad5-platz-${info.project.name === 'phone' ? 390 : 1440}.png` });
    await q.getByRole('button', { name: T('Work came up|data'), exact: true }).click();
    await saveRound(card);
    await expect(card.locator('[data-q="daten.platz"]')).toHaveCount(0);
  });

  test('rain and a mood below your usual ask what does you good on grey days', async ({ page, context }, info) => {
    const T = await openHome(page, context, info, { data: data(52, { moods: [8, 8, 5] }) });
    await seed(page, { wx: { rainPct: 90, rainMm: 6 } });
    const card = page.locator('[data-section="abfragen"]');
    const q = await toQuestion(card, 'daten.grau');
    await expect(q).toBeVisible();
    await expect(q.getByText(T('What does you good on grey days?'))).toBeVisible();
    await expect(q.locator('[data-why]')).toContainText('Regen');
    await card.screenshot({ path: `${SHOTS}/fad7-grau-${info.project.name === 'phone' ? 390 : 1440}.png` });
    await q.getByRole('button', { name: T('A short walk|data'), exact: true }).click();
    await saveRound(card);
    await expect(card.locator('[data-q="daten.grau"]')).toHaveCount(0);
  });

  test('rain with a normal mood, or a low mood on a dry day, asks nothing', async ({ page, context }, info) => {
    await openHome(page, context, info, { data: data(52, { moods: [8, 8, 8] }) });
    await seed(page, { wx: { rainPct: 90 } });
    await toQuestion(page.locator('[data-section="abfragen"]'), 'erholung.akku');
    await notAsked(page.locator('[data-section="abfragen"]'), '[data-q="daten.grau"]');
  });

  test('fine weather and a free evening ask whether something is planned outside', async ({ page, context }, info) => {
    const T = await openHome(page, context, info, { data: data(52) });
    await seed(page, { wx: { max: 21 }, cal: [['08', 1]] });
    const card = page.locator('[data-section="abfragen"]');
    const q = await toQuestion(card, 'daten.draussen');
    await expect(q).toBeVisible();
    await expect(q.getByText(T('Anything planned outside?'))).toBeVisible();
    await expect(q.locator('[data-why]')).toContainText('21 Grad');
    await card.screenshot({ path: `${SHOTS}/fad7-draussen-${info.project.name === 'phone' ? 390 : 1440}.png` });
    await q.getByRole('button', { name: T('A ride|data'), exact: true }).click();
    await saveRound(card);
    await expect(card.locator('[data-q="daten.draussen"]')).toHaveCount(0);
  });

  test('an appointment in the evening keeps the outside question away', async ({ page, context }, info) => {
    await openHome(page, context, info, { data: data(52) });
    await seed(page, { wx: { max: 21 }, cal: [['17', 2]] });
    await toQuestion(page.locator('[data-section="abfragen"]'), 'erholung.akku');
    await notAsked(page.locator('[data-section="abfragen"]'), '[data-q="daten.draussen"]');
  });

  test('a to-do that is long past its date asks what is in the way, with the to-do as the reason', async ({ page, context }, info) => {
    const T = await openHome(page, context, info, { data: data(52) });
    await seed(page, { tasks: [8] });
    const card = page.locator('[data-section="abfragen"]');
    const q = await toQuestion(card, 'daten.todo');
    await expect(q).toBeVisible();
    await expect(q.getByText(T('What is in the way of this to-do?'))).toBeVisible();
    await expect(q.locator('[data-why]')).toContainText('Steuern');
    await expect(q.locator('[data-why]')).toContainText('8 Tagen');
    await card.screenshot({ path: `${SHOTS}/fad11-todo-${info.project.name === 'phone' ? 390 : 1440}.png` });
    await q.getByRole('button', { name: T('Too big|data'), exact: true }).click();
    await saveRound(card);
    await expect(card.locator('[data-q="daten.todo"]')).toHaveCount(0);
  });

  test('a to-do that is only a little past its date asks nothing', async ({ page, context }, info) => {
    await openHome(page, context, info, { data: data(52) });
    await seed(page, { tasks: [2] });
    await toQuestion(page.locator('[data-section="abfragen"]'), 'erholung.akku');
    await notAsked(page.locator('[data-section="abfragen"]'), '[data-q="daten.todo"]');
  });

  test('no calendar or no weather yet: the box says why the weather rules are quiet', async ({ page, context }, info) => {
    await openHome(page, context, info, { data: data(52) });
    await goAbfragen(page);
    await expect(page.locator('[data-data-empty-calendar]')).toBeVisible();
    await expect(page.locator('[data-rule="grau"]')).toBeVisible();
    await expect(page.locator('[data-rule="draussen"]')).toBeVisible();
    await expect(page.locator('[data-rule="todo"]')).toBeVisible();
    await expect(page.locator('[data-data-empty-tasks]')).toBeVisible();
    await page.screenshot({ path: `${SHOTS}/fad11-regeln-${info.project.name === 'phone' ? 390 : 1440}.png`, fullPage: true });
  });

  test('a random question from the switched-off samples comes marked and never again takes it out for good', async ({ page, context }, info) => {
    const T = await openHome(page, context, info, { data: data(52) });
    const card = page.locator('[data-section="abfragen"]');
    await toLastStep(card); // the random question comes last (and one question per screen, Noah 24.11.2026)
    const q = card.locator('[data-q]').filter({ has: page.locator('[data-random]') });
    await expect(q).toHaveCount(1);
    await expect(q.locator('[data-random]')).toHaveText('eine Zufallsfrage');
    await expect(q.locator('[data-why]')).toContainText('Zufallsfrage');
    const id = await q.getAttribute('data-q');
    await card.screenshot({ path: `${SHOTS}/fad8-zufall-${info.project.name === 'phone' ? 390 : 1440}.png` });
    await q.locator('[data-never]').click();
    await expect(card.locator(`[data-q="${id}"]`)).toHaveCount(0);
    await goAbfragen(page);
    const row = page.locator('[data-rule="zufall"]');
    await expect(row.locator('[data-random-never]')).toContainText('1');
    await page.screenshot({ path: `${SHOTS}/fad8-regeln-${info.project.name === 'phone' ? 390 : 1440}.png`, fullPage: true });
    await row.locator('[data-random-back]').click();
    await expect(row.locator('[data-random-never]')).toHaveCount(0);
  });

  test('the switch under Deine Abfragen turns the random question off', async ({ page, context }, info) => {
    await openHome(page, context, info, { data: data(52, { cfg: { zufall: { off: true } } }) });
    await toQuestion(page.locator('[data-section="abfragen"]'), 'erholung.akku');
    await expect(page.locator('[data-random]')).toHaveCount(0);
    await goAbfragen(page);
    await expect(page.locator('[data-random-switch]')).not.toBeChecked();
  });

  test('a hint from what goes together asks yes or no on a day that fits, with the sentence as the reason', async ({ page, context }, info) => {
    const T = await openHome(page, context, info, { data: data(52, { guess: true, sleepMin: 500 }) });
    const card = page.locator('[data-section="abfragen"]');
    const q = await toQuestion(card, 'daten.vermutung');
    await expect(q).toBeVisible();
    await expect(q.getByText(T('Do you notice that today too?'))).toBeVisible();
    await expect(q.locator('[data-why]')).toContainText('In deinen Daten fällt auf');
    await expect(q.locator('[data-why]')).toContainText('Schlaf');
    await card.screenshot({ path: `${SHOTS}/fad9-vermutung-${info.project.name === 'phone' ? 390 : 1440}.png` });
    await q.getByRole('button', { name: T('Yes, that fits|data'), exact: true }).click();
    await saveRound(card);
    await expect(card.locator('[data-q="daten.vermutung"]')).toHaveCount(0);
    await page.goto('./#/me/history');
    await expect(page.locator('[data-row="daten.vermutung"]').first()).toContainText('Ja, das passt');
  });

  test('a short night does not fit the hint: no guess, and the rule has its switch', async ({ page, context }, info) => {
    await openHome(page, context, info, { data: data(52, { guess: true, sleepMin: 250 }) });
    await toQuestion(page.locator('[data-section="abfragen"]'), 'erholung.akku');
    await notAsked(page.locator('[data-section="abfragen"]'), '[data-q="daten.vermutung"]');
    await goAbfragen(page);
    await expect(page.locator('[data-rule="vermutung"]').getByRole('switch')).toBeChecked();
    await page.screenshot({ path: `${SHOTS}/fad9-regeln-${info.project.name === 'phone' ? 390 : 1440}.png`, fullPage: true });
  });

  test('no tennis noted: the box says why the tennis rules are quiet', async ({ page, context }, info) => {
    await openHome(page, context, info, { data: data(52) });
    await goAbfragen(page);
    await expect(page.locator('[data-data-empty-tennis]')).toBeVisible();
    await page.locator('[data-datenfragen]').screenshot({ path: `${SHOTS}/fad5-regeln-${info.project.name === 'phone' ? 390 : 1440}.png` });
  });

  test('no activities yet: the box says why the training rules are quiet', async ({ page, context }, info) => {
    await openHome(page, context, info, { data: data(52) });
    await goAbfragen(page);
    await expect(page.locator('[data-data-empty-training]')).toBeVisible();
    await page.locator('[data-datenfragen]').screenshot({ path: `${SHOTS}/fad4-regeln-${info.project.name === 'phone' ? 390 : 1440}.png` });
  });

  test('skipped three times: the window offers to ask less often, and the rule then says so', async ({ page, context }, info) => {
    const cfg = { skips: { ruhepuls: { n: 3, day: day(-1) } } };
    const T = await openHome(page, context, info, { data: data(61, { cfg }) });
    const card = page.locator('[data-section="abfragen"]');
    const q = await toQuestion(card, 'daten.ruhepuls');
    await expect(q.locator('[data-fewer]')).toContainText('dreimal übersprungen');
    await card.screenshot({ path: `${SHOTS}/fad6-seltener-${info.project.name === 'phone' ? 390 : 1440}.png` });
    await q.locator('[data-fewer-yes]').click();
    await expect(q.locator('[data-fewer]')).toHaveCount(0);
    await goAbfragen(page);
    await expect(page.locator('[data-rule-gap="ruhepuls"]')).toContainText('alle 7 Tage');
    await page.locator('[data-rule="ruhepuls"] [data-rule-reset]').click();
    await expect(page.locator('[data-rule-gap="ruhepuls"]')).toHaveCount(0);
    expect(T).toBeTruthy();
  });

  // leaving Heute with the window open counts as «Heute nicht» (quiet until the evening), so each way is its own test
  test('a higher threshold keeps the rule quiet', async ({ page, context }) => {
    await openHome(page, context, test.info(), { data: data(61) });
    await goAbfragen(page);
    const rule = page.locator('[data-rule="ruhepuls"]');
    await expect(rule.locator('[data-rule-reset]')).toHaveCount(0);
    // 61 against 52 is 9 above: a threshold of 12 keeps the rule quiet
    // the page loads its settings a moment after it shows the fields: a value typed before that is overwritten, so type it again
    // (a «change» fires only when the value differs from the one before: typing «12» again into a field that already shows «12» does nothing, so each
    // round goes through another value; before, one lost first change made all later rounds empty and the test ran into its 20 s)
    await expect(async () => {
      await rule.locator('[data-rule-val]').fill('11');
      await rule.locator('[data-rule-val]').blur();
      await rule.locator('[data-rule-val]').fill('12');
      await rule.locator('[data-rule-val]').blur();
      await expect(rule.locator('[data-rule-reset]')).toBeVisible({ timeout: 3000 });
    }).toPass({ timeout: 20000 });
    await page.goto('./#/');
    await openRoundIfDue(page);
    await toQuestion(page.locator('[data-section="abfragen"]'), 'erholung.akku');
    await notAsked(page.locator('[data-section="abfragen"]'), '[data-q="daten.ruhepuls"]');
  });

  test('own wording and threshold: it asks in your words, links to the rule, goes back to standard', async ({ page, context }, info) => {
    await openHome(page, context, info, { data: data(61) });
    await goAbfragen(page);
    const rule = page.locator('[data-rule="ruhepuls"]');
    await rule.locator('[data-rule-val]').fill('6');
    await rule.locator('[data-rule-val]').blur();
    await rule.locator('[data-rule-text]').fill('Was war gestern anders?');
    await rule.locator('[data-rule-text]').blur();
    await expect(rule.locator('[data-rule-reset]')).toBeVisible();
    await page.goto('./#/');
    await openRoundIfDue(page);
    const q = await toQuestion(page.locator('[data-section="abfragen"]'), 'daten.ruhepuls');
    await expect(q.getByText('Was war gestern anders?')).toBeVisible();
    await q.locator('[data-why-adjust]').click();
    await expect(page).toHaveURL(/#\/me\/abfragen/);
    mkdirSync(SHOTS, { recursive: true });
    await page.locator('[data-datenfragen]').screenshot({ path: `${SHOTS}/fad3-regeln-${info.project.name === 'phone' ? 390 : 1440}.png` });
    await rule.locator('[data-rule-reset]').click();
    await expect(rule.locator('[data-rule-reset]')).toHaveCount(0);
    await expect(rule.locator('[data-rule-text]')).toHaveValue('');
    await expect(rule.locator('[data-rule-val]')).toHaveValue('5');
  });

  // Noah 05.11.2026 «nutzer kann diese und andere regeln im front end eingeben, ändern, löschen, neue erstellen»
  test('a rule of your own: make it, it asks with the reason, change it, delete it with Undo', async ({ page, context }, info) => {
    const T = await openHome(page, context, info, { data: data(52) });
    await goAbfragen(page);
    const px = info.project.name === 'phone' ? 390 : 1440;
    await page.locator('[data-rule-add]').click();
    const sheet = page.locator('[data-rule-sheet]');
    await expect(sheet).toBeVisible();
    await sheet.locator('[data-rule-title]').fill('Regentag');
    await sheet.locator('[data-cond-value]').selectOption('rain');
    await sheet.locator('[data-cond-op]').selectOption('over');
    await sheet.locator('[data-cond-n]').fill('50');
    await sheet.locator('[data-rule-question]').fill('Wie bleibe ich heute in Bewegung?');
    await sheet.screenshot({ path: `${SHOTS}/fad12-regel-neu-${px}.png` });
    await sheet.locator('[data-rule-save]').click();
    const row = page.locator('[data-rule^="own-"]');
    await expect(row).toHaveCount(1);
    await expect(row).toContainText('Regentag');
    await expect(row).toContainText('Regenchance heute (Prozent) ist über 50');
    await expect(row).toContainText('Wie bleibe ich heute in Bewegung?');
    await expect(row.getByRole('switch')).toBeChecked();
    await page.locator('[data-datenfragen]').screenshot({ path: `${SHOTS}/fad13-regeln-liste-${px}.png` });
    // a rainy day: the window asks the question, with the rule and what it saw
    await seed(page, { wx: { rainPct: 80 } });
    await page.goto('./#/');
    await openRoundIfDue(page);
    const card = page.locator('[data-section="abfragen"]');
    const q = await toSelector(card, '[data-q^="own-"]');
    await expect(q.locator('b').filter({ hasText: 'Wie bleibe ich heute in Bewegung?' })).toBeVisible();
    await expect(q.locator('[data-why]')).toContainText('Deine Regel «Regentag» passt heute.');
    await expect(q.locator('[data-why]')).toContainText('Regenchance heute beträgt 80 Prozent');
    await expect(q.locator('[data-from-data]')).toHaveText('aus deinen Daten');
    await card.screenshot({ path: `${SHOTS}/fad14-regel-frage-${px}.png` });
    await q.getByRole('textbox').first().fill('Spazieren');
    await saveRound(card);
    await expect(card.locator('[data-q^="own-"]')).toHaveCount(0);
    // change it: a second condition and another name
    await goAbfragen(page);
    await page.locator('[data-rule^="own-"] [data-rule-change]').click();
    await expect(sheet.locator('[data-cond]')).toHaveCount(1);
    await sheet.locator('[data-cond-add]').click();
    await expect(sheet.locator('[data-cond]')).toHaveCount(2);
    await expect(sheet.locator('[data-cond-add]')).toHaveCount(0);
    await sheet.locator('[data-rule-title]').fill('Nasser Tag');
    await sheet.locator('[data-rule-save]').click();
    await expect(page.locator('[data-rule^="own-"]')).toContainText('Nasser Tag');
    await expect(page.locator('[data-rule^="own-"]')).toContainText('und');
    // the switch works for it as for the others
    await page.locator('[data-rule^="own-"]').getByRole('switch').uncheck();
    await expect(page.locator('[data-rule^="own-"]').getByRole('switch')).not.toBeChecked();
    await page.locator('[data-rule^="own-"]').getByRole('switch').check();
    // delete it: asks first, Undo brings it back
    await page.locator('[data-rule-edit]').click();
    await page.locator('[data-rule-row^="own-"] [data-rule-delete]').click();
    await page.getByRole('dialog').getByRole('button', { name: T('Delete'), exact: true }).click();
    await expect(page.locator('[data-rule-row^="own-"]')).toHaveCount(0);
    await page.getByRole('button', { name: T('Undo') }).last().click();
    await expect(page.locator('[data-rule-row^="own-"]')).toHaveCount(1);
    await page.reload();
    await expect(page.locator('[data-rule^="own-"]')).toContainText('Nasser Tag');
  });

  test('a rule of your own needs a question and a condition that fits the data; no data, no question', async ({ page, context }, info) => {
    await openHome(page, context, info, { data: data(52) });
    await goAbfragen(page);
    await page.locator('[data-rule-add]').click();
    const sheet = page.locator('[data-rule-sheet]');
    await expect(sheet.locator('[data-rule-save]')).toBeDisabled();
    await sheet.locator('[data-cond-value]').selectOption('rain');
    await sheet.locator('[data-cond-op]').selectOption('over');
    await sheet.locator('[data-cond-n]').fill('100'); // the mocked forecast of Heute has 60 percent: 100 never fits
    await sheet.locator('[data-rule-question]').fill('Und jetzt?');
    await expect(sheet.locator('[data-rule-save]')).toBeEnabled();
    await sheet.locator('[data-rule-save]').click();
    // the condition does not fit today's forecast: the rule stays quiet
    await page.goto('./#/');
    const card = await openRoundIfDue(page);
    if (card) await notAsked(card, '[data-q^="own-"]');
  });

  test('rules of the app: rename, sort, delete with Undo, bring back', async ({ page, context }, info) => {
    const T = await openHome(page, context, info, { data: data(61) });
    await goAbfragen(page);
    const px = info.project.name === 'phone' ? 390 : 1440;
    await page.locator('[data-rule-edit]').click();
    await expect(page.locator('[data-rule-row]').first()).toHaveAttribute('data-rule-row', 'ruhepuls');
    await page.locator('[data-datenfragen]').screenshot({ path: `${SHOTS}/fad15-regeln-sortieren-${px}.png` });
    // rename
    await page.locator('[data-rule-row="schlaf"] [data-rule-rename]').click();
    const rn = page.getByRole('dialog', { name: T('Rename rule') });
    await rn.getByRole('textbox').fill('Wenig Schlaf');
    await rn.getByRole('button', { name: T('Save') }).click();
    await expect(page.locator('[data-rule-row="schlaf"]')).toContainText('Wenig Schlaf');
    // sort: the second rule one place up
    await page.locator('[data-rule-row="schlaf"] .sort-ar').first().click();
    await expect(page.locator('[data-rule-row]').first()).toHaveAttribute('data-rule-row', 'schlaf');
    await page.reload();
    await page.locator('[data-datenfragen]').evaluate((d) => (d.open = true)); // closed again after a reload
    await page.locator('[data-rule-edit]').click();
    await expect(page.locator('[data-rule-row]').first()).toHaveAttribute('data-rule-row', 'schlaf');
    // the new name and place count on the normal view
    await page.locator('[data-rule-edit]').click();
    await expect(page.locator('[data-rule="schlaf"] b')).toHaveText('Wenig Schlaf');
    await expect(page.locator('[data-rule]').first()).toHaveAttribute('data-rule', 'schlaf');
    await expect(page.locator('[data-rule="schlaf"] [data-rule-reset]')).toBeVisible();
    // delete: asks first; Undo brings it back
    await page.locator('[data-rule-edit]').click();
    await page.locator('[data-rule-row="ruhepuls"] [data-rule-delete]').click();
    await page.getByRole('dialog').getByRole('button', { name: T('Delete'), exact: true }).click();
    await expect(page.locator('[data-rule-row="ruhepuls"]')).toHaveCount(0);
    await page.getByRole('button', { name: T('Undo') }).last().click();
    await expect(page.locator('[data-rule-row="ruhepuls"]')).toHaveCount(1);
    // delete for good: it no longer asks, and «Deleted rules» brings it back
    await page.locator('[data-rule-row="ruhepuls"] [data-rule-delete]').click();
    await page.getByRole('dialog').getByRole('button', { name: T('Delete'), exact: true }).click();
    await expect(page.locator('[data-rule-row="ruhepuls"]')).toHaveCount(0);
    await page.reload();
    await page.goto('./#/');
    const gone = await openRoundIfDue(page);
    if (gone) await notAsked(gone, '[data-q="daten.ruhepuls"]');
    await goAbfragen(page);
    await page.locator('[data-rules-gone] summary').click();
    await page.locator('[data-rule-restore="ruhepuls"]').click();
    await expect(page.locator('[data-rule="ruhepuls"]')).toBeVisible();
    await expect(page.locator('[data-rules-gone]')).toHaveCount(0);
    await page.goto('./#/');
    await openRoundIfDue(page);
    await toQuestion(page.locator('[data-section="abfragen"]'), 'daten.ruhepuls');
  });

  test('without Fitbit values the page says why the pulse and sleep rules are quiet', async ({ page, context }, info) => {
    const d = data(61);
    d.tables.healthDays = [];
    await openHome(page, context, info, { data: d });
    await goAbfragen(page);
    await expect(page.locator('[data-data-empty]')).toBeVisible();
    await expect(page.locator('[data-data-next]')).toHaveAttribute('href', '#/me/insights');
  });
});
