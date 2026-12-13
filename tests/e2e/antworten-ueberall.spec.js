// Bereich: Auswerten und Analyse
// «Antworten überall nutzen» (Noah «1a 2a 3a 4a 5b» 08.12.2026): your answers of «Wi gaht's?» where you look at your numbers: the sign
// «Aus deinen Antworten» with the window behind it, «Gefühlt und gemessen» on Form, «Wie du dich gefühlt hast» on Woche, the pattern of the rides in
// «Was die App über dich weiss» and the list «Wohin deine Antworten fliessen». Fictional days only; the clock stands on Friday 9 October 2026;
// German UI, phone and desktop. SHOTS=<folder> saves pictures.
import { test, expect } from '@playwright/test';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';

const SHOTS = process.env.SHOTS || '';
const P = 'test_data_aw_';

/** 80 days: the watch's sleep goes round 5 h 30 .. 8 h; the felt sleep follows it, except on every 7th day (felt worse than the watch says); a bike ride every 3rd day,
 *  harder after short nights, longer rides in every second week. */
function rows() {
  const healthDays = [];
  const abAnswers = [];
  const activities = [];
  const at = (day, h) => `${day}T${h}:00`;
  for (let i = 0; i < 80; i++) {
    const day = addDays(TODAY, -i);
    const sleepMin = 330 + (i % 6) * 30; // 5 h 30 .. 8 h
    healthDays.push({ date: day, restingHr: 50 + (i % 3), hrvMs: 45 + (i % 5), steps: 8000, sleep: { asleepMin: sleepMin, deepMin: 70, remMin: 90, lightMin: 230, awakeMin: 25, start: '23:05', end: '06:55', efficiency: 90 }, src: 'google', at: `${day}T08:00:00Z` });
    if (i % 9 === 8) continue; // a few days without any answer
    const felt = Math.max(1, Math.min(10, 2 + (i % 6) * 1.5 - (i % 7 === 0 ? 4 : 0)));
    const q = (qid, area, value, h) => ({ id: `${P}${qid}-${day}`, qid, area, day, at: at(day, h), slot: at(day, h), kind: 'scale', value: Math.round(value), note: null, unit: null, src: 'hand' });
    abAnswers.push(q('erholung.schlaf', 'erholung', felt, '07:10'), q('erholung.akku', 'erholung', 3 + (i % 4) * 2, '08:10'), q('spass.stimmung', 'spass', 5 + (i % 3) * 2, '20:10'), q('erreicht.zufrieden', 'erreicht', 5 + (i % 4), '20:20'));
    if (i % 3 === 0 && i >= 1) {
      const week = Math.floor(i / 7);
      const long = week % 2 === 0;
      activities.push({
        id: `${P}r${i}`, day, time: '07:10', start: `${day}T05:10:00Z`, name: `${P}r${i}`, type: 'Ride', kind: 'bike', km: long ? 60 : 25, hm: 400, movingS: long ? 10800 : 3600, elapsedS: long ? 11100 : 3900, gearId: null,
        hrAvg: 135, hrMax: 160, commute: false, trainer: false, wAvg: null, wMax: null, wDevice: false, spdAvg: null, spdMax: null, cad: 84, hist: { 120: 2700, 150: 2700 },
        tempAvg: 8, wNorm: null, kj: null, effort: 80, line: null, workout: null, prs: 0, achv: 0, elevHigh: null, elevLow: null, kcal: 900, feelWord: sleepMin <= 390 ? 'hard' : sleepMin >= 480 ? 'light' : 'good',
      });
    }
  }
  const trips = [{ id: `${P}trip`, name: `${P}Probefahrt`, domain: 'bike', status: 'done', startDate: addDays(TODAY, -12), days: 1 }];
  const debriefs = [{ tripId: `${P}trip`, status: 'done', note: '', doneAt: `${addDays(TODAY, -11)}T18:00:00.000Z`, updatedAt: `${addDays(TODAY, -11)}T18:00:00.000Z` }];
  return { healthDays, abAnswers, activities, trips, debriefs };
}

async function open(page, context, hash) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.addInitScript(() => localStorage.setItem('pg.weekDetail', 'mehr')); // the weekly review starts calm now (Detailgrad, 13.12.2026); the card «How you felt» is on «More»
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/flow');
  await ready(page);
  await put(page, rows());
  await page.goto(`./#${hash}`);
  await page.reload();
  await ready(page);
  return errors;
}
const shot = async (page, info, name, locator = null) => {
  if (!SHOTS) return;
  const path = `${SHOTS}/${name}-${info.project.name === 'phone' ? 390 : 1440}.png`;
  if (locator) await locator.screenshot({ path });
  else await page.screenshot({ path, fullPage: true });
};

test('Form: felt and measured with a sentence, the sign opens the answers behind it', async ({ page, context }, info) => {
  const errors = await open(page, context, '/flow/form');
  const card = page.locator('[data-form-gefuehl]');
  await expect(card).toBeVisible();
  await expect(card.locator('[data-form-gefuehl-satz]')).toContainText(/Tagen/);
  const sign = card.locator('[data-aus-antworten]');
  await expect(sign).toContainText('Aus deinen Antworten');
  await shot(page, info, 'form-karte', page.locator('#gefuehl-h').locator('xpath=ancestor::section[1]'));
  await sign.click();
  const sheet = page.locator('[data-chart-sheet]');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('[data-aus-antworten-list] li').first()).toBeVisible();
  await shot(page, info, 'fenster', sheet);
  await expect(sheet.locator('[data-aus-antworten-alle]')).toHaveAttribute('href', '#/me/history');
  expect(errors).toEqual([]);
});

test('Woche: how you felt, and the sentence about hard and easy weeks', async ({ page, context }, info) => {
  const errors = await open(page, context, '/auswerten/woche');
  if (info.project.name === 'phone') {
    // on the phone the cards are one line each: «More on it», then the line «How you felt»
    await page.locator('[data-card-line="wo:mehr"]').click();
    const line = page.locator('[data-card-line="wo:gefuehl"]');
    await expect(line).toBeVisible();
    await line.click();
  }
  const card = page.locator('[data-woche-gefuehl]');
  await expect(card).toBeVisible();
  await expect(card.locator('[data-gefuehl="erholung.akku"]')).toContainText('Akku');
  await expect(card.locator('[data-aus-antworten]')).toContainText('Aus deinen Antworten');
  await shot(page, info, 'woche-karte', card);
  expect(errors).toEqual([]);
});

test('Was die App ueber dich weiss: rides after short nights and where the answers go', async ({ page, context }, info) => {
  const errors = await open(page, context, '/me/weiss');
  await expect(page.locator('[data-weiss-line="fahrten.schlaf"]')).toContainText('härter');
  const wohin = page.locator('[data-weiss-wohin]');
  await expect(wohin).toBeVisible();
  await expect(wohin.locator('[data-wohin-q="erholung.schlaf"]')).toContainText('Form und Erholung');
  await expect(wohin.locator('[data-wohin-aendern]')).toHaveAttribute('href', '#/me/abfragen');
  await shot(page, info, 'weiss-fahrten', page.locator('[data-weiss-group="fahrten"]'));
  await shot(page, info, 'weiss-wohin', wohin);
  expect(errors).toEqual([]);
});

test('Tour: and afterwards, the day after the trip next to your usual', async ({ page, context }, info) => {
  const errors = await open(page, context, `/debrief/${encodeURIComponent(`${P}trip`)}`);
  // the daily check sits in the group «body» of the trip, which starts folded
  const head = page.locator('section[data-group="body"] button.gb');
  await head.waitFor();
  if ((await head.getAttribute('aria-expanded')) !== 'true') await head.click();
  const card = page.locator('[data-danach]');
  await expect(card).toBeVisible();
  await expect(card.locator('[data-danach-row="erholung.akku"]')).toContainText('Akku');
  await expect(card.locator('[data-danach-row="erholung.akku"]')).toContainText('sonst meist');
  await expect(card.locator('[data-aus-antworten]')).toContainText('Aus deinen Antworten');
  await shot(page, info, 'tour-danach', card);
  expect(errors).toEqual([]);
});
