// Bereich: Training, Woche und Challenge
// «Meditations-Timer: Ohne Ende und Sanduhr» (Noah 01.12.2026): on a phone and a computer, in German, with a fixed clock (page.clock).
// 1. «Neue Sitzung»: the chip «Ohne Ende» hides «oder frei» and «zufällig», «Gong alle» 1 minute, «Starten · ohne Ende»; the running
//    view counts up with «nächster Gong in …»; after a long absence «Läuft noch?» asks; «Beenden» saves the minutes as an open session.
// 2. A fixed session with «Gong am Start: aus» has only the end gong; «an» also has the start gong.
// 3. A template keeps «ohne Ende», the clock and the lead-in; the two new suggestions are there; «Vorlauf» counts down first.
// No sideways scroll, no page errors. Fictional data only.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';

const T = (en, vars) => {
  const s = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};
const D0 = '2026-10-09T07:00:00+02:00'; // a Friday morning; the browser runs in Europe/Zurich

async function open(page, context, hash) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`./${hash}`);
  await ready(page);
  return errors;
}
const rows = (page, table) =>
  page.evaluate(async (table) => {
    const db = await new Promise((res) => {
      const r = indexedDB.open('pack-generator');
      r.onsuccess = () => res(r.result);
    });
    const list = await new Promise((res) => {
      const q = db.transaction(table).objectStore(table).getAll();
      q.onsuccess = () => res(q.result);
    });
    db.close();
    return list;
  }, table);
const timerOf = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('flow.timer') ?? 'null'));
async function fits(page, where) {
  const w = page.viewportSize().width;
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(sw, `${where}: no sideways scroll`).toBeLessThanOrEqual(w);
}

test('Ohne Ende: the chip, a gong every minute, counting up, «Läuft noch?», «Beenden» saves an open session', async ({ page, context }) => {
  const errors = await open(page, context, '#/flow/act/meditation/timer?new=1');
  const main = page.locator('main');
  await main.locator('[data-dur="open"]').click();
  await expect(main.locator('[data-dur="open"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(main.locator('[data-dur][aria-pressed="true"]')).toHaveCount(1);
  await expect(main.locator('[data-open-hint]')).toHaveText(T('Runs until you tap «End». The app counts the time.'));
  await expect(main.locator('[data-min]')).toHaveCount(0); // no free minutes without an end
  await expect(main.locator('[data-mode]')).toHaveCount(2); // none · own; «zufällig» needs an end
  await expect(main.locator('[data-mode="own"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(main.locator('[data-every]')).toHaveValue('10');
  await expect(main.locator('[data-start-gong="on"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(main.locator('[data-start="timer"]')).toHaveText(T('Start · no end'));
  await fits(page, 'Neue Sitzung ohne Ende');
  await main.locator('[data-every]').fill('1');
  await main.locator('[data-start="timer"]').click();

  const sess = page.locator('dialog.sess[open]');
  const timer = sess.locator('[role="timer"]');
  await expect(sess.locator('.sub')).toContainText(T('No end · gong every {n} min', { n: 1 }));
  await expect(sess.locator('.k')).toHaveText(T('running for'));
  await expect(sess.locator('.dial')).toBeVisible(); // a ring shows one round of the gong
  await expect(sess.locator('[data-clock-view]')).toHaveCount(4);
  const tm0 = await timerOf(page);
  expect(tm0).toMatchObject({ open: true, targetSec: 0 });
  expect(tm0.bowls.slice(0, 3)).toEqual([0, 60, 120]);

  await page.clock.runFor(61_000);
  await expect(timer).toHaveAttribute('data-left', '61');
  await expect(sess.locator('.next')).toHaveText(T('next gong in {t}', { t: '0:59' }));
  await sess.locator('[data-clock-view="glass"]').click();
  await expect(sess.locator('.glass > svg')).toBeVisible();
  await sess.locator('[data-clock-view="digits"]').click();
  await expect(sess.locator('[data-clock="digits"] [role="timer"]')).toBeVisible();

  // the app was away for two hours: it asks before the time counts
  await page.clock.fastForward('02:00:00');
  await expect(sess.locator('[data-forgot]')).toBeVisible();
  await fits(page, 'Läuft noch?');
  await sess.locator('[data-forgot-go]').click();
  await expect(sess.locator('[data-forgot]')).toHaveCount(0);
  await expect.poll(async () => Number(await timer.getAttribute('data-left'))).toBeGreaterThan(7200);
  expect(await timerOf(page)).toMatchObject({ open: true });

  await sess.locator('[data-end-session]').click();
  await expect(page).toHaveURL(/#\/flow\/act\/meditation\/done\//);
  const sessions = await rows(page, 'flowSessions');
  expect(sessions).toHaveLength(1);
  expect(sessions[0]).toMatchObject({ open: true, target: null });
  expect(sessions[0].min).toBeGreaterThan(120);
  expect((await rows(page, 'flowLog'))[0]).toMatchObject({ open: true });
  expect(await timerOf(page)).toBeNull();
  expect(errors).toEqual([]);
});

test('Ohne Ende: «Beenden bei …» counts only until the app was last seen', async ({ page, context }) => {
  const errors = await open(page, context, '#/flow/act/meditation/timer?new=1');
  const main = page.locator('main');
  await main.locator('[data-dur="open"]').click();
  await main.locator('[data-start="timer"]').click();
  const sess = page.locator('dialog.sess[open]');
  await expect(sess.locator('[role="timer"]')).toBeVisible();
  await page.clock.runFor(185_000); // 3 minutes: the page notes that it was there
  await page.clock.fastForward('03:00:00');
  await expect(sess.locator('[data-forgot]')).toBeVisible();
  await sess.locator('[data-forgot-end]').click();
  await expect(page).toHaveURL(/#\/flow\/act\/meditation\/done\//);
  const sessions = await rows(page, 'flowSessions');
  expect(sessions).toHaveLength(1);
  expect(sessions[0].min).toBeGreaterThanOrEqual(3);
  expect(sessions[0].min).toBeLessThanOrEqual(4); // the 3 hours of absence are not counted
  expect(errors).toEqual([]);
});

test('Gong am Start: a fixed session with it off has only the gong at the end', async ({ page, context }) => {
  const errors = await open(page, context, '#/flow/act/meditation/timer?new=1');
  const main = page.locator('main');
  await main.locator('[data-dur="20"]').click();
  await main.locator('[data-clock-pick="glass"]').click();
  await expect(main.locator('[data-hide-time]')).toHaveCount(2); // the time of the hourglass can be hidden: its two chips
  await main.locator('[data-start-gong="off"]').click();
  await expect(main.locator('[data-start-gong="off"]')).toHaveAttribute('aria-pressed', 'true');
  await main.locator('[data-start="timer"]').click();
  const sess = page.locator('dialog.sess[open]');
  await expect(sess.locator('[data-clock-view="glass"]')).toHaveAttribute('aria-pressed', 'true'); // the clock of the form
  expect((await timerOf(page)).bowls).toEqual([1200]);
  await sess.locator('[data-end-session]').click();
  await sess.locator('[data-end-confirm]').click(); // a fixed session asks once; one without end does not
  await page.goto('./#/flow/act/meditation/timer?new=1');
  await ready(page);
  await main.locator('[data-dur="20"]').click();
  await main.locator('[data-start-gong="on"]').click();
  await main.locator('[data-start="timer"]').click();
  expect((await timerOf(page)).bowls).toEqual([0, 1200]); // «an» is the old behaviour
  expect(errors).toEqual([]);
});

test('Vorlage: «ohne Ende», the clock and the lead-in are kept; the two new suggestions are there; the lead-in counts down first', async ({ page, context }) => {
  const errors = await open(page, context, '#/flow/act/meditation');
  // a fresh database has the three first suggestions; an existing one (no marker «flow.medSeed2» yet) gets the two new ones once
  // the page seeds the suggestions once its data is loaded: wait for the state instead of reading at once
  await expect.poll(async () => (await rows(page, 'flowTemplates')).map((x) => x.id).sort()).toEqual(['tpl-morning20', 'tpl-oah30', 'tpl-sit45']);
  await page.evaluate(async () => {
    const db = await new Promise((res) => {
      const r = indexedDB.open('pack-generator');
      r.onsuccess = () => res(r.result);
    });
    await new Promise((res) => {
      const q = db.transaction('settings', 'readwrite').objectStore('settings').delete('flow.medSeed2');
      q.onsuccess = () => res();
    });
    db.close();
  });
  await page.reload();
  await ready(page);
  await expect.poll(async () => (await rows(page, 'flowTemplates')).map((x) => x.id).sort()).toEqual(['tpl-glass20', 'tpl-morning20', 'tpl-oah30', 'tpl-open10', 'tpl-sit45']);
  const glass = (await rows(page, 'flowTemplates')).find((x) => x.id === 'tpl-glass20');
  expect(glass).toMatchObject({ clock: { view: 'glass' }, bowl: { mode: 'none', start: false } });

  await page.goto('./#/flow/act/meditation/timer?new=1');
  await ready(page);
  const main = page.locator('main');
  await main.locator('[data-dur="open"]').click();
  await main.locator('[data-every]').fill('5');
  await main.locator('[data-clock-pick="glass"]').click();
  await main.locator('[data-lead="10"]').click();
  await main.locator('[data-tpl-save]').click();
  const saved = (await rows(page, 'flowTemplates')).find((x) => !['tpl-glass20', 'tpl-morning20', 'tpl-oah30', 'tpl-open10', 'tpl-sit45'].includes(x.id));
  expect(saved).toMatchObject({ open: true, lead: 10, clock: { view: 'glass' }, bowl: { mode: 'every', every: 5 } });

  await page.goto(`./#/flow/act/meditation/timer?tpl=${saved.id}`);
  await ready(page);
  await expect(main.locator('[data-dur="open"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(main.locator('[data-every]')).toHaveValue('5');
  await expect(main.locator('[data-clock-pick="glass"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(main.locator('[data-lead="10"]')).toHaveAttribute('aria-pressed', 'true');
  await main.locator('[data-start="timer"]').click();

  const sess = page.locator('dialog.sess[open]');
  await expect(sess.locator('[data-lead]')).toHaveText('10'); // the lead-in counts down; the clock waits
  expect(await timerOf(page)).toMatchObject({ open: true });
  await page.clock.runFor(10_500);
  await expect(sess.locator('[role="timer"]').first()).toHaveAttribute('data-left', /^[01]$/);
  await expect(sess.locator('[data-lead]')).toHaveCount(0);
  await sess.locator('[data-end-session]').click();
  expect(errors).toEqual([]);
});
