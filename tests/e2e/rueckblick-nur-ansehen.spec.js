// Bereich: Touren
// Widersprüche-Jagd 27.12.2026: «Rückblick nur ansehen» darf nichts entscheiden. Eine Tour, deren Datum vorbei ist und
// die noch fragt «Datum vorbei. Bist du gefahren?», blieb nicht offen, wenn man ihren Rückblick (oder «Weiter zum
// Rückblick») nur öffnete: das Tour-Tagebuch schrieb sich von selbst, und ein angefangener Rückblick zählt als «Ja».
// Die Tour stand danach still als «Abgeschlossen» da und zählte als gefahren. Erfundene Daten, Handy und Computer.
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
// a trip whose date passed and nobody answered yet, and which has no debrief of its own
const ASK = tables.trips.filter((x) => asksRide(infos[x.id]) && !tables.debriefs.some((d) => d.tripId === x.id)).sort((a, b) => b.startDate.localeCompare(a.startDate))[0];

const debriefsOf = (page, id) =>
  page.evaluate(
    (tripId) =>
      new Promise((ok) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const q = r.result.transaction('debriefs').objectStore('debriefs').getAll();
          q.onsuccess = () => {
            r.result.close();
            ok(q.result.filter((d) => d.tripId === tripId).length);
          };
        };
      }),
    id,
  );

test('the fixture has a trip that still asks and has no debrief', () => {
  expect(ASK).toBeTruthy();
});

test('opening the Rückblick of a trip that still asks changes nothing: no debrief is stored, the question stays', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date(`${TODAY}T10:00:00+02:00`));
  await page.goto('./');
  await importAndSettle(page, FIX);

  // the Rückblick opens with its diary draft on the screen …
  await page.goto(`./#/debrief/${encodeURIComponent(ASK.id)}`);
  const diary = page.getByRole('textbox', { name: T('Tour diary') });
  await expect(diary).not.toHaveValue('', { timeout: 20_000 });
  // … and nothing is stored for the trip, however long the page has been open
  await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => setTimeout(ok, 600))));
  expect(await debriefsOf(page, ASK.id)).toBe(0);

  // the trip still asks, it was not turned into «Completed» by looking at its Rückblick
  await page.evaluate((x) => localStorage.setItem('pack.currentTrip', x), ASK.id);
  await page.goto('./#/pack');
  await page.reload();
  await expect(page.locator('.trip-band .stn')).toHaveAttribute('data-ask', '');
  await expect(page.locator('.trip-band .stn h2')).toHaveText(T('Date passed. Did you ride?'));
  expect(errors).toEqual([]);
});

test('writing in the diary is an answer of the person: then the Rückblick is stored', async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date(`${TODAY}T10:00:00+02:00`));
  await page.goto('./');
  await importAndSettle(page, FIX);
  await page.goto(`./#/debrief/${encodeURIComponent(ASK.id)}`);
  const diary = page.getByRole('textbox', { name: T('Tour diary') });
  await expect(diary).not.toHaveValue('', { timeout: 20_000 });
  await diary.fill('Es war nass und schön.');
  await expect.poll(() => debriefsOf(page, ASK.id)).toBe(1);
});
