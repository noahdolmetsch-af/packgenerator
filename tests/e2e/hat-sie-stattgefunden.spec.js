// Bereich: Touren
// Widersprüche-Jagd 27.12.2026 (Noah «1a» und «3b»): (1) eine Tour, deren Datum vorbei ist und die noch fragt «Hat sie stattgefunden?»,
// hat als Hauptknopf die Frage, nicht «Weiter zum Rückblick» («Diese Tour ist noch geplant» und «Rückblick» widersprachen sich);
// (2) «Was war dabei» einer noch nicht gefahrenen Tour heisst «Was wird dabei sein» und zeigt die Liste als Vorschau.
// Erfundene Daten.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { tripStates } from '../../src/lib/tripstate.js';
import { asksRide } from '../../src/lib/trip/fixed.js';
import { importAndSettle } from './settle.js';

const FIX = fileURLToPath(new URL('../fixtures/gesamttest/test_data_gtp_daten.json', import.meta.url));
const TODAY = '2026-10-13';
const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');

const tables = JSON.parse(readFileSync(FIX, 'utf8')).tables;
const infos = tripStates(tables.trips, { debriefs: tables.debriefs, rides: tables.rides, today: TODAY });
const withList = (x) => (x.entries ?? []).length > 0 && !x.skipped;
const ASK = tables.trips.filter((x) => withList(x) && asksRide(infos[x.id])).sort((a, b) => b.startDate.localeCompare(a.startDate))[0];
const AHEAD = tables.trips.filter((x) => withList(x) && infos[x.id]?.state === 'plan' && !infos[x.id].ask && !infos[x.id].unconfirmed && x.startDate > TODAY)[0];
const RIDDEN = tables.trips.filter((x) => withList(x) && (infos[x.id]?.state === 'done' || infos[x.id]?.state === 'rated'))[0];

async function open(page, context) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date(`${TODAY}T10:00:00+02:00`));
  await page.goto('./');
  await importAndSettle(page, FIX);
}

test('the fixture has a trip that asks, one that lies ahead and one that was ridden', () => {
  expect(ASK).toBeTruthy();
  expect(AHEAD).toBeTruthy();
  expect(RIDDEN).toBeTruthy();
});

test('the tour page of a trip that still asks has the question as its button, not «Continue to Debrief»', async ({ page, context }) => {
  await open(page, context);
  await page.goto(`./#/tour/${encodeURIComponent(`t:${ASK.id}`)}`);
  const go = page.locator('[data-tour-planned-ask]');
  await expect(go).toBeVisible({ timeout: 20_000 });
  await expect(go).toHaveText(T('Did it take place?'));
  await expect(page.getByRole('link', { name: T('Continue to Debrief') })).toHaveCount(0);
  await go.click();
  // the question with its answers is the focused place now
  await expect(page.locator('[data-ask] [data-frage-tour] button').first()).toBeFocused();
});

test('Plan and Pack of a trip that still asks have the same button', async ({ page, context }) => {
  await open(page, context);
  await page.evaluate((x) => localStorage.setItem('pack.currentTrip', x), ASK.id);
  await page.goto('./#/pack');
  await page.reload();
  await expect(page.locator('[data-ask-go]').first()).toHaveText(T('Did it take place?'), { timeout: 20_000 });
  await expect(page.getByRole('link', { name: T('Continue to Debrief') })).toHaveCount(0);
});

test('«Was war dabei» of a trip that lies ahead is a preview, of a ridden trip the record', async ({ page, context }) => {
  await open(page, context);
  await page.goto(`./#/dabei/${encodeURIComponent(AHEAD.id)}`);
  await expect(page.locator('[data-dabei-note]')).toHaveAttribute('data-dabei-note', 'preview', { timeout: 20_000 });
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(T('What will be along'));
  await page.goto(`./#/dabei/${encodeURIComponent(RIDDEN.id)}`);
  await expect(page.locator('[data-dabei-note]')).not.toHaveAttribute('data-dabei-note', 'preview', { timeout: 20_000 });
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(T('What was along'));
});
