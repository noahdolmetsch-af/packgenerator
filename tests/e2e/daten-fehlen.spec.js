// Bereich: Ich, Daten und Sicherung
// «Deine Daten fehlen» (Noah «1-4a» 18.12.2026, der ganze Speicher des Handys war leer): a device that had data (the mark
// pg.hadData in localStorage) and has an empty database now does not welcome like a new app; «Backup laden» comes first,
// the file picked there is read in Ich › Daten und Backup with its preview, nothing is replaced before the tap.
// Also: the line «Noch keine Sicherung ausserhalb der App» on a phone, the line about the kept storage. Fictional data only
// (fixture.json); German, phone and computer.
import { test, expect } from './clock.js';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { settle, openData, replaceAll } from './settle.js';

const T = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const FIXTURE = fileURLToPath(new URL('./fixture.json', import.meta.url));
const win = (page) => page.getByTestId('first-start');
const backDone = (page) => page.waitForFunction(() => !history.state?.pgDialog);

async function open(page, context, { had = '2026-01-05', ask = true, extra = null } = {}) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(
    (a) => {
      localStorage.setItem('lang', 'de');
      if (a.ask) localStorage.setItem('firstStart.ask', '1');
      if (a.had) localStorage.setItem('pg.hadData', a.had);
      if (a.extra) new Function(a.extra)();
    },
    { ask, had, extra },
  );
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./');
  return errors;
}

test('daten fehlen: the window says so, Backup laden shows the preview, Replace brings the data back', async ({ page, context }) => {
  const errors = await open(page, context);
  await expect(win(page)).toBeVisible();
  await expect(win(page).getByRole('heading', { name: T('Your data is missing on this device') })).toBeVisible();
  await expect(win(page).locator('[data-lost]')).toContainText('5. Januar');
  // no examples first: the interests and the example button are not there
  await expect(win(page).locator('[data-pick], [data-choice="examples"], [data-choice="empty"]')).toHaveCount(0);
  await expect(win(page).locator('[data-choice="load"]')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);

  await win(page).locator('[data-lost-file]').setInputFiles(FIXTURE);
  await expect(win(page)).toBeHidden();
  await expect(page).toHaveURL(/#\/me\/data/);
  const panel = page.locator('.datapanel');
  await expect(panel.getByRole('button', { name: T('Replace all data'), exact: true })).toBeVisible();
  // nothing is replaced yet
  expect(await page.evaluate(() => new Promise((ok) => { const r = indexedDB.open('pack-generator'); r.onsuccess = () => { const q = r.result.transaction('items').objectStore('items').count(); q.onsuccess = () => { r.result.close(); ok(q.result); }; }; }))).toBe(0);
  await replaceAll(panel);
  await settle(page);
  expect(await page.evaluate(() => new Promise((ok) => { const r = indexedDB.open('pack-generator'); r.onsuccess = () => { const q = r.result.transaction('items').objectStore('items').count(); q.onsuccess = () => { r.result.close(); ok(q.result); }; }; }))).toBeGreaterThan(0);

  // with data again the window never comes back, and the mark is kept up to date
  await page.reload();
  await expect(page.locator('html[data-ready="1"]')).toBeAttached();
  await expect(win(page)).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('pg.hadData'))).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  expect(errors).toEqual([]);
});

test('daten fehlen: «Später» rests for the day, «Stattdessen neu beginnen» gives the usual window and drops the mark', async ({ page, context }) => {
  const errors = await open(page, context);
  await expect(win(page).locator('[data-lost]')).toBeVisible();
  await win(page).locator('[data-choice="later"]').click();
  await expect(win(page)).toBeHidden();
  await backDone(page);
  await page.reload();
  await expect(page.locator('html[data-ready="1"]')).toBeAttached();
  await expect(win(page)).toHaveCount(0);
  // the next day it asks again (not three days later)
  await page.evaluate(() => localStorage.setItem('firstStart.later', '2000-01-01'));
  await page.reload();
  await expect(win(page).locator('[data-lost]')).toBeVisible();
  await win(page).locator('[data-choice="new"]').click();
  await expect(win(page).getByRole('heading', { name: T('Welcome to the Pack Generator') })).toBeVisible();
  await expect(win(page).locator('[data-choice="examples"]')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('pg.hadData'))).toBeNull();
  expect(errors).toEqual([]);
});

test('a new device without the mark gets the usual welcome', async ({ page, context }) => {
  await open(page, context, { had: null });
  await expect(win(page).getByRole('heading', { name: T('Welcome to the Pack Generator') })).toBeVisible();
  await expect(win(page).locator('[data-lost]')).toHaveCount(0);
});

test('phone: «Noch keine Sicherung ausserhalb der App» in Ich with «Ordner wählen»; the kept storage is said in words', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'phone', 'the line is for the phone');
  // the browser can pick a folder (the stub never opens a picker); the storage is kept
  await open(page, context, {
    had: null,
    ask: false,
    extra: "window.showDirectoryPicker = async () => { throw new DOMException('x', 'AbortError'); }; navigator.storage.persisted = async () => true;",
  });
  await settle(page);
  const panel = await openData(page);
  await panel.getByLabel(T('Import backup')).setInputFiles(FIXTURE);
  await replaceAll(panel);
  await settle(page);

  await expect(page.locator('[data-keep-line="kept"]')).toContainText(T('The browser keeps your data for good. That does not help when you or Android clear the website data: only a backup outside the app protects you then.'));

  // a backup was made today, so the red line «Zeit für ein Backup» does not stand in for it
  await page.evaluate(() => new Promise((ok) => { const r = indexedDB.open('pack-generator'); r.onsuccess = () => { const tx = r.result.transaction('meta', 'readwrite'); tx.objectStore('meta').put({ key: 'lastBackup', at: new Date().toISOString() }); tx.oncomplete = () => { r.result.close(); ok(); }; }; }));
  await page.goto('./#/me');
  await page.reload();
  await settle(page, { sameTrips: false });
  const row = page.locator('main').getByText(T('No backup outside the app yet')).first();
  await expect(row).toBeVisible();
  await expect(page.locator('main').getByRole('button', { name: T('Choose folder') }).first()).toBeVisible();
});
