// Bereich: Auswerten und Analyse
// «Wie war's?» nutzen (Noah «1c 2a 3b 4a 5a» 23.12.2026): after a word the card says which hard session of the week it is and how the last time went;
// a training page says where your word and your pulse do not go together; Auswerten › Woche counts the words; Heute says «hart» once three were hard;
// «Wohin deine Antworten fliessen» says where the words count. Fictional rides only; the clock stands on Friday 9 October 2026; German UI, phone and desktop.
// SHOTS=<folder> saves pictures.
import { test, expect } from '@playwright/test';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';

const SHOTS = process.env.SHOTS || '';
const P = 'test_data_ww_';

const ride = (id, day, time, word, hr) => ({
  id: `${P}${id}`, day, time, start: `${day}T${time}:00Z`, name: `Beispiel-Runde ${id}`, type: 'Ride', kind: 'bike', km: 25, hm: 300, movingS: 3600, elapsedS: 3900, gearId: null,
  hrAvg: hr, hrMax: hr + 20, commute: false, trainer: false, wAvg: null, wMax: null, wDevice: false, spdAvg: null, spdMax: null, cad: 84, hist: null,
  tempAvg: 8, wNorm: null, kj: null, effort: 80, line: null, workout: null, prs: 0, achv: 0, elevHigh: null, elevLow: null, kcal: 700, ...(word ? { feelWord: word } : {}),
});

/** Your words follow your pulse: light about 105, good about 128, hard about 150. Three hard rides on Tuesday to Thursday of this week (Wednesday at a «good» pulse),
 *  and one new ride today that waits for its word. Monday of this week is 5 October. */
function rows() {
  const activities = [];
  const spec = [['light', 105, 3], ['good', 128, 4], ['hard', 150, 3]];
  let i = 0;
  for (const [w, hr, n] of spec) for (let k = 0; k < n; k++) activities.push(ride(`p${i}`, addDays(TODAY, -12 - 3 * i++), '07:00', w, hr + (k % 3) - 1));
  activities.push(ride('tue', '2026-10-06', '07:00', 'hard', 150), ride('wed', '2026-10-07', '07:00', 'hard', 128), ride('thu', '2026-10-08', '07:00', 'hard', 150));
  activities.push(ride('neu', TODAY, '07:10', null, 128));
  return { activities };
}

/** Fitbit days and the connection, so that «Dein Körper heute» stands on Heute: calm values, so that no other hint comes first. */
const health = () => ({
  healthDays: Array.from({ length: 40 }, (_, i) => ({ date: addDays(TODAY, -i), restingHr: 50 + (i % 3), hrvMs: 55 + ((i * 7) % 10), azm: 20, sleep: { asleepMin: 440, efficiency: 91 }, at: `${addDays(TODAY, -i)}T07:00:00Z` })),
  settings: [{ key: 'health', value: { connected: true, values: ['sleep', 'steps', 'azm', 'restingHr', 'hrvMs'], fetch: 'manual', lastSync: `${TODAY}T05:42:00.000Z` } }],
});

async function open(page, context, hash, extra = {}) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.addInitScript(() => localStorage.setItem('pg.weekDetail', 'mehr'));
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/flow');
  await ready(page);
  await put(page, { ...rows(), ...extra });
  await page.goto(`./#${hash}`);
  await page.reload();
  await ready(page);
  return errors;
}
const shot = async (page, info, name, locator) => {
  if (!SHOTS) return;
  // one screen per picture with header and bar, the new part framed (Regel 5)
  const vp = page.viewportSize();
  await locator.scrollIntoViewIfNeeded();
  await locator.evaluate((el) => {
    el.style.outline = '3px solid #d9822b';
    el.style.outlineOffset = '3px';
  });
  await page.screenshot({ path: `${SHOTS}/${name}-${vp.width}x${vp.height}.png` });
};

test('Aktiv: after hart the card says the 4th hard session of the week and how the last time went', async ({ page, context }, info) => {
  const errors = await open(page, context, '/flow');
  const ask = page.locator('[data-section="feel-ask"]');
  await expect(ask).toBeVisible();
  await ask.locator('[data-feel-word="hard"]').first().click();
  const week = ask.locator('[data-wiewars-zeile="week"]');
  await expect(week).toHaveText('Die 4. harte Einheit diese Woche.');
  await expect(ask.locator('[data-wiewars-zeile="before"]')).toContainText('Letztes Mal, gleiche Sportart');
  await expect(ask.locator('[data-wiewars-zeile="before"]')).toContainText('«hart»');
  // under the card one quiet link says where the answers go (the long paragraph moved there, Noah «1-5a» 29.12.2026, Flow-Startseite ruhiger)
  await expect(ask.locator('.fnote')).toContainText('Wohin deine Antworten fliessen');
  await expect(ask.locator('.fnote')).not.toContainText('Nur auf diesem Gerät');
  await expect(ask.locator('[data-wiewars-wohin]')).toHaveAttribute('href', '#/me/weiss');
  await shot(page, info, 'aktiv-karte', ask);
  expect(errors).toEqual([]);
});

test('Training: harder than usual at a pulse where you usually say gut', async ({ page, context }, info) => {
  const errors = await open(page, context, `/flow/training/a/${encodeURIComponent(`${P}wed`)}`);
  const line = page.locator('[data-gefuehl-mass]');
  await expect(line).toBeVisible();
  await expect(line).toHaveAttribute('data-gefuehl-mass', 'harder');
  await expect(line).toContainText('Härter als sonst: bei Ø Puls 128 sagst du sonst «gut».');
  await shot(page, info, 'training-zeile', page.locator('[data-section="feel"]'));
  expect(errors).toEqual([]);
});

test('Woche: the words of the period and the session where word and pulse do not go together', async ({ page, context }, info) => {
  const errors = await open(page, context, '/auswerten/woche');
  if (info.project.name === 'phone') {
    await page.locator('[data-card-line="wo:mehr"]').click();
    await page.locator('[data-card-line="wo:gefuehl"]').click();
  }
  const card = page.locator('[data-woche-wiewars]');
  await expect(card).toBeVisible();
  await expect(card.locator('[data-wiewars-zahlen]')).toContainText('0 leicht, 0 gut, 3 hart');
  const off = card.locator('[data-wiewars-off="harder"]');
  await expect(off).toHaveCount(1);
  await expect(off).toContainText('Härter als sonst');
  await expect(off.locator('a')).toHaveAttribute('href', new RegExp(`#/flow/training/a/${P}wed`));
  await shot(page, info, 'woche-karte', card);
  expect(errors).toEqual([]);
});

test('Heute: three hard sessions of the week make one quiet line, and Heute nicht sends it away', async ({ page, context }, info) => {
  const errors = await open(page, context, '/', health());
  const ab = page.locator('[data-section="abfragen"]');
  if (await ab.isVisible().catch(() => false)) await ab.locator('[data-ab-later]').click();
  const note = page.locator('[data-body-note="hard"]');
  await expect(note).toBeVisible();
  await expect(note).toContainText('Diese Woche (Montag bis heute) hast du 3 Einheiten «hart» genannt.');
  await expect(note.locator('a')).toHaveAttribute('href', '#/auswerten/woche');
  await shot(page, info, 'heute-zeile', note);
  await note.locator('[data-body-note-no]').click();
  await expect(page.locator('[data-body-note="hard"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Was die App weiss: the card after training says where the words count', async ({ page, context }, info) => {
  const errors = await open(page, context, '/me/weiss');
  const card = page.locator('[data-weiss-wohin-wiewars]');
  await expect(card).toBeVisible();
  await expect(card).toContainText('«Wie war\'s?» nach dem Training');
  await expect(card).toContainText('13-mal');
  await shot(page, info, 'wohin', card);
  expect(errors).toEqual([]);
});
