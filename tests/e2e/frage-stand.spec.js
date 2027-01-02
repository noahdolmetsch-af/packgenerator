// Bereich: Auswerten und Analyse
// «Stand» auf «Frag deine Daten» (Noah 30.11.2026 «1-5a», Datenanalyse T-B): the calm line «Stand heute, Daten bis …» reaches as far as
// the source was last fetched, not only as far as the last day with a value. Before, a week without a ride looked like old data.
// German, phone + desktop. Fictional data (Gesamttest fixture plus Fitbit days and Strava rides); the clock stands on 16 October 2026.
import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { readFileSync, writeFileSync } from 'node:fs';
import { importAndSettle } from './settle.js';
import { actRecord } from '../../src/lib/training.js';

const FIX = fileURLToPath(new URL('../fixtures/gesamttest/test_data_gtp_daten.json', import.meta.url));
const TODAY = '2026-10-16';
const addDays = (day, n) => {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/** 100 Fitbit days up to today, Strava rides every 5th day but none in the last 14 days (the last ride is 15 days back: 1 October). */
function rows() {
  const activities = [];
  for (let i = 15; i < 700; i += 5) {
    const date = addDays(TODAY, -i);
    activities.push(actRecord({ id: `8${i}`, startLocal: `${date}T08:00:00`, name: `Fictional ride ${i}`, type: 'Ride', km: 40, movingS: Math.round((40 / 26) * 3600) }));
  }
  const healthDays = [];
  for (let i = 0; i < 100; i++) {
    const date = addDays(TODAY, -i);
    healthDays.push({ date, restingHr: 52 + (i % 5), sleep: { asleepMin: 420 + (i % 3) * 5 }, src: 'google', at: `${date}T08:00:00Z` });
  }
  return { healthDays, activities };
}

async function open(page, context, info, stravaSync) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  page.on('dialog', (d) => d.accept());
  await page.clock.setFixedTime(new Date(`${TODAY}T10:00:00+02:00`));
  const data = JSON.parse(readFileSync(FIX, 'utf8'));
  Object.assign(data.tables, rows());
  data.tables.settings = (data.tables.settings ?? []).filter((s) => s.key !== 'strava');
  if (stravaSync) data.tables.settings.push({ key: 'strava', value: { lastSync: stravaSync } });
  const file = info.outputPath('stand-daten.json');
  writeFileSync(file, JSON.stringify(data));
  await page.goto('./');
  await importAndSettle(page, file);
  await page.goto('./#/auswerten/fragen');
  const root = page.locator('[data-fragen]');
  await expect(root.locator('[data-frage]')).toHaveCount(6);
  return { root, errors };
}

test('Stand: Strava fetched yesterday, last ride 15 days back: the line says up to yesterday', async ({ page, context }, info) => {
  const { root, errors } = await open(page, context, info, `${addDays(TODAY, -1)}T06:00:00.000Z`);
  await expect(root.locator('[data-frage="jahr"] [data-frage-stand]')).toHaveText('Stand heute, Daten bis gestern');
  await expect(root.locator('[data-frage="tempo"] [data-frage-stand]')).toHaveText('Stand heute, Daten bis gestern');
  // Fitbit has values up to today: the most common line stands once under the title (Noah «Ja» 01.01.2027), a card names its own only when it differs
  await expect(root.locator('[data-fragen-ruhig]')).toContainText('Stand heute, Daten bis heute');
  await expect(root.locator('[data-frage="koerper"] [data-frage-stand]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Stand: without a fetch time the line still names the last day with a value', async ({ page, context }, info) => {
  const { root, errors } = await open(page, context, info, null);
  await expect(root.locator('[data-frage="jahr"] [data-frage-stand]')).toContainText('Daten bis 1. Okt');
  expect(errors).toEqual([]);
});
