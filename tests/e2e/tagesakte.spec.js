// Bereich: Auswerten und Analyse
// «Tagesakte» (Noah «1a 2c 3c 4b 5c» 29.12.2026, Idee 2): im Fenster eines angetippten Tages (Form und Erholung › Verlauf) steht «Alles von diesem Tag ansehen».
// Das Fenster zeigt Koerper mit uebliche Spanne, Gemachtes, Antworten, Wetter und den Ruhe-Vorschlag des Tages; «Tag davor» und «Naechster Tag» gehen weiter.
// Uhr auf Freitag 9. Oktober 2026, alles erfundene Daten.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
const P = 'test_data_ta_';
const YDAY = addDays(TODAY, -1);

function rows() {
  const healthDays = [];
  for (let i = 0; i < 60; i++) {
    const date = addDays(TODAY, -i);
    healthDays.push({ date, azm: 25, restingHr: i === 1 ? 64 : 50 + (i % 3), hrvMs: 45 + (i % 4), steps: 9000, sleep: { asleepMin: 430 + (i % 6) * 5, deepMin: 70, remMin: 90, lightMin: 230, awakeMin: 25, start: '23:05', end: '06:55', efficiency: 91 }, src: 'google', at: `${date}T08:00:00Z` });
  }
  const act = (id, day, movingS) => ({ id: `${P}${id}`, day, time: '07:10', start: `${day}T05:10:00Z`, name: `${P}${id}`, type: 'Run', kind: 'run', km: 8, hm: 90, movingS, elapsedS: movingS + 300, gearId: null, hrAvg: 150, hrMax: 175, commute: false, trainer: false, wAvg: null, wMax: null, wDevice: false, spdAvg: null, spdMax: null, cad: null, hist: { 120: movingS / 2, 150: movingS / 2 }, tempAvg: null, wNorm: null, kj: null, effort: 45, line: null, workout: null, prs: 0, achv: 0, elevHigh: null, elevLow: null, kcal: 500 });
  const activities = [act('lauf', YDAY, 2700), act('lauf2', addDays(TODAY, -2), 2400)];
  const abAnswers = [{ id: `${P}stimmung`, qid: 'spass.stimmung', area: 'spass', day: YDAY, at: `${YDAY}T20:10`, slot: `${YDAY}T20:00`, kind: 'scale', value: 8, note: null, unit: null, src: 'hand' }];
  const meta = [{ key: 'dayWeather', fetchedDay: TODAY, place: { lat: 47.3, lon: 8.5 }, days: { [YDAY]: { tmax: 17.4, rainMm: 1.2, sunH: 6.5, lightH: 11 } } }];
  const settings = [{ key: 'ruhe', value: { days: [{ day: YDAY, kind: 'night', ex: null, helped: 'yes' }] } }];
  return { healthDays, activities, abAnswers, meta, settings };
}

async function open(page, context) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow/form');
  await ready(page);
  await put(page, rows());
  await page.reload();
  await ready(page);
  return errors;
}

test('Tagesakte: aus dem Tages-Fenster des Verlaufs alles von diesem Tag ansehen', async ({ page, context }, info) => {
  const errors = await open(page, context);
  const ch = page.locator('[data-chart="formweeks"]');
  await expect(ch).toBeVisible();
  const plot = ch.locator('[data-plot]');
  await plot.focus();
  await page.keyboard.press('End');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Enter');
  const sheet = page.locator('[data-chart-sheet]');
  await expect(sheet).toBeVisible();
  await sheet.locator('[data-sheet-akte]').click();
  const akte = page.locator(`[data-akte="${YDAY}"]`);
  await expect(akte).toBeVisible();
  // Koerper: der Ruhepuls von gestern (64) steht ueber der ueblichen Spanne, der Schlaf hat seine Spanne
  await expect(akte.locator('[data-akte-wert="rhr"]')).toContainText('64');
  await expect(akte.locator('[data-akte-wert="rhr"]')).toContainText(T('above your usual range|akte'));
  await expect(akte.locator('[data-akte-wert="sleep"]')).toBeVisible();
  // Gemachtes: der Lauf, mit Weg zu seiner Seite
  await expect(akte.locator(`[data-akte-zeile="${P}lauf"] a`)).toHaveAttribute('href', new RegExp(`#/flow/training/a/${P}lauf`));
  // Antwort, Wetter, Ruhe-Vorschlag
  await expect(akte.locator('[data-akte-antwort="spass.stimmung"]')).toContainText('8');
  await expect(akte.locator('[data-akte-wetter]')).toContainText('17');
  await expect(akte.locator('[data-akte-said]')).toContainText(T('Calm minutes: a short night|akte'));
  await expect(akte.locator('[data-akte-said]')).toContainText(T('You said: it helped|akte'));
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/tagesakte-${info.project.name === 'phone' ? 390 : 1440}.png` });
  // ein Tag davor: ohne Antwort und Wetter, der Lauf von vorgestern
  const dlg = page.locator('[data-chart-sheet]').last();
  await dlg.getByRole('button', { name: T('Day before') }).click();
  const before = page.locator(`[data-akte="${addDays(TODAY, -2)}"]`);
  await expect(before.locator(`[data-akte-zeile="${P}lauf2"]`)).toBeVisible();
  await expect(before.locator('[data-akte-antwort]')).toHaveCount(0);
  await expect(before.locator('[data-akte-wetter]')).toHaveCount(0);
  // vor Beginn der Daten: leer, mit Satz
  await dlg.getByRole('button', { name: T('Next day') }).click();
  await dlg.getByRole('button', { name: T('Next day') }).click();
  await expect(page.locator(`[data-akte="${TODAY}"]`)).toBeVisible();
  await expect(dlg.getByRole('button', { name: T('Next day') })).toBeDisabled();
  expect(errors).toEqual([]);
});
