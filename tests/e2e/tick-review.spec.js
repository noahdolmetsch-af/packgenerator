// «Auswertung wie Training» (since S5 the ticks are in the Sports year, the answers keep their page) (Noah 20.10.2026 «das ist ab jetzt unser standard», «zum auswerten von meinen
// täglich abgehakten aktivitäten»): Aktiv › Ziele › Auswerten (#/flow/auswertung) with the key tiles and the
// «Analysen» cards of the ride page, in German, at 390 px and on a computer. One card hidden and back with
// «Rückgängig», the period and the activity changed. Fixed clock, fictional ticks only (aktiv-fixture.js).
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { ANALYSES } from '../../src/lib/training/analyses.js';
import { D0, TODAY, addDays, aktivRows, put } from './aktiv-fixture.js';
import { ready } from './settle.js';

const T = (en, vars) => {
  const s = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};

test('Sportjahr › Haken und Rhythmus: the old page «Haken ausgewertet» lives here, tiles, the tick analyses, hide and undo, one activity', async ({ page, context }, info) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow');
  await ready(page);
  await put(page, aktivRows());

  // the old address leads to the Sports year (S5, Noah 22.11.2026 «a»)
  await page.goto('./#/flow/auswertung');
  await page.reload();
  await ready(page);
  await expect(page).toHaveURL(/#\/auswerten\/sportjahr$/);
  await page.locator('[data-period-bar] [data-key="all"]').click();
  const rh = page.locator('[data-sj-rhythm]');
  await expect(rh.getByRole('heading', { level: 2, name: T('Ticks and rhythm') })).toBeVisible();

  // the key tiles like on the old page
  const vals = rh.locator('[data-section="values"]');
  for (const k of ['days', 'ticks', 'week', 'min', 'longest', 'current', 'acts']) await expect(vals.locator(`[data-val="${k}"]`)).toBeVisible();
  await expect(vals.locator('[data-val="days"] small')).toHaveText(T('Days with a tick'));

  // every tick card, in the order of «Analysen anpassen», with its German title
  const sec = rh.locator('[data-section="analyses"]');
  const card = (k) => sec.locator(`[data-ana="${k}"]`);
  const keys = ANALYSES.ticks.map((a) => a.key);
  await expect(sec.locator('.anh .num')).toContainText(`${keys.length} von ${keys.length} ·`);
  for (const a of ANALYSES.ticks) await expect(card(a.key).getByRole('heading', { name: T(a.head ?? a.title) })).toBeVisible();
  expect(await sec.locator('[data-ana]').evaluateAll((els) => els.map((e) => e.dataset.ana))).toEqual(keys);
  await expect(card('tkgrid').locator('[data-grid-act="meditation"]')).toBeVisible(); // meditation is no sport, its ticks are here
  await expect(card('tkhalves').locator('[data-halves-sentence]')).toContainText(T('In the second half you ticked'));
  await expect(card('tkbest').locator('[data-best="run"]')).toBeVisible();

  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/tick-review-${info.project.name === 'phone' ? 390 : 1440}.png`, fullPage: true });

  // the page never scrolls sideways
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);

  // «…» › Ausblenden, then «Rückgängig»
  await card('tkhours').getByRole('button', { name: new RegExp(T('More for {title}', { title: T('Time of day spread') })) }).click();
  await page.getByRole('menuitem', { name: T('Hide|ana') }).click();
  await expect(card('tkhours')).toHaveCount(0);
  await expect(sec.locator('.anh .num')).toContainText(`${keys.length - 1} von ${keys.length} ·`);
  await page.getByRole('button', { name: 'Rückgängig' }).click();
  await expect(card('tkhours')).toBeVisible();

  // one activity: no grid, no «activities» tile
  await rh.locator('[data-tk-act]').selectOption('meditation');
  await expect(vals.locator('[data-val="acts"]')).toHaveCount(0);
  await expect(card('tkgrid')).toHaveCount(0);
  await expect(card('tkweeks')).toBeVisible();

  // the old address with an activity picks it
  await page.goto('./#/flow/auswertung?act=sauna&p=30');
  await page.reload();
  await ready(page);
  await expect(page).toHaveURL(/#\/auswerten\/sportjahr\?act=sauna$/);
  await expect(page.locator('[data-sj-rhythm] [data-tk-act]')).toHaveValue('sauna');

  expect(errors).toEqual([]);
});

test('Auswerten › Antworten ausgewertet: the same cards for a check question with a number', async ({ page, context }, info) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow');
  await ready(page);
  // fictional answers: the battery 1–10 on 60 days
  const abAnswers = [];
  for (let i = 60; i >= 0; i--) {
    if (i % 7 === 3) continue;
    const day = addDays(TODAY, -i);
    abAnswers.push({ id: `test_ak_${day}`, qid: 'erholung.akku', area: 'erholung', day, at: `${day}T08:10`, slot: `${day}T08:00`, kind: 'scale', value: 4 + (i % 5), note: null, src: 'hand' });
  }
  // coffees (a number with a unit) and one answer of the air question 50 days back (nothing in the last 4 weeks)
  for (const i of [9, 6, 2]) {
    const day = addDays(TODAY, -i);
    abAnswers.push({ id: `test_kaffee_${day}`, qid: 'erholung.kaffee', area: 'erholung', day, at: `${day}T12:10`, slot: `${day}T12:00`, kind: 'number', value: 2 + (i % 3), note: null, unit: 'cups', src: 'hand' });
  }
  const far = addDays(TODAY, -50);
  abAnswers.push({ id: `test_luft_${far}`, qid: 'natur.luft', area: 'natur', day: far, at: `${far}T12:10`, slot: `${far}T12:00`, kind: 'scale', value: 6, note: null, src: 'hand' });
  await put(page, { ...aktivRows(), abAnswers });
  await page.goto('./#/flow/auswertung?what=answers');
  await page.reload();
  await ready(page);
  await expect(page).toHaveURL(/#\/flow\/auswertung\?what=answers&q=erholung\.akku$/);
  await expect(page.getByRole('heading', { level: 1, name: T('Answers evaluated|tab') })).toBeVisible();
  const vals = page.locator('[data-section="values"]');
  for (const k of ['n', 'days', 'mean', 'min', 'max', 'last']) await expect(vals.locator(`[data-val="${k}"]`)).toBeVisible();
  const sec = page.locator('[data-section="analyses"]');
  const keys = ANALYSES.answers.map((a) => a.key);
  for (const a of ANALYSES.answers) await expect(sec.locator(`[data-ana="${a.key}"]`).getByRole('heading', { name: T(a.head ?? a.title) })).toBeVisible();
  expect(await sec.locator('[data-ana]').evaluateAll((els) => els.map((e) => e.dataset.ana))).toEqual(keys);
  await expect(sec.locator('[data-ana="anhalves"] [data-halves-sentence]')).toContainText(T('In the second half your answer was'));
  // «Diagramme überall verbessern» (Noah 23.11.2026 «ja»): Verlauf and Wochentage are touch charts with the axis 0 to 10, a sentence, a sheet and «Als Tabelle»
  const line = sec.locator('[data-ana="anline"]');
  await expect(line.locator('[data-chart-sentences]')).toContainText(/^Zuletzt Ø /);
  await expect(line.locator('[data-readout]')).toContainText(T('Ø of 7 days'));
  await expect(line.locator('[data-yticks]')).toContainText('10');
  await line.locator('[data-plot]').click({ position: { x: 20, y: 40 } });
  await expect(page.locator('[data-anline-sheet]')).toBeVisible();
  await page.getByRole('button', { name: T('Close') }).click();
  await line.getByRole('button', { name: T('As table') }).click();
  await expect(line.locator('[data-chart-table]')).toBeVisible();
  await line.getByRole('button', { name: T('Chart|table') }).click();
  const days = sec.locator('[data-ana="andays"]');
  await days.locator('[data-plot]').click({ position: { x: 20, y: 40 } });
  await expect(page.locator('[data-andays-sheet]')).toBeVisible();
  await page.getByRole('button', { name: T('Close') }).click();
  // the question stands over the tiles and on every card, the list says how many answers each question has in the period
  await expect(vals.locator('[data-q-name]')).toHaveText(/Akku/);
  await expect(sec.locator('[data-ana="anmonths"] [data-ana-q]')).toContainText('Akku');
  await expect(page.locator('[data-tk-q] option').first()).toHaveText(/^\d+ · /);
  // a unit is a German word: cups → Tassen
  await page.locator('[data-tk-q]').selectOption('erholung.kaffee');
  await expect(vals.locator('[data-val="mean"] b')).toContainText('Tassen');
  await expect(vals.locator('[data-val="mean"] b')).not.toContainText('cups');
  // a question without an answer in the period: a sentence with the next longer period and a button, no row of dashes
  await page.locator('[data-tk-q]').selectOption('natur.luft');
  await page.locator('[data-spanne]').getByText(T('4 weeks|spanne'), { exact: true }).click();
  const empty = page.locator('[data-empty-period]');
  await expect(empty).toBeVisible();
  await expect(empty.locator('[data-val]')).toHaveCount(0);
  await empty.getByRole('button', { name: new RegExp(T('3 months|spanne')) }).click();
  await expect(page.locator('[data-section="values"] [data-val="n"] b')).toHaveText('1');
  // one answer is no course: a sentence instead of a chart
  await expect(sec.locator('[data-anline-few]')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/answer-review-${info.project.name === 'phone' ? 390 : 1440}.png`, fullPage: true });
  expect(errors).toEqual([]);
});
