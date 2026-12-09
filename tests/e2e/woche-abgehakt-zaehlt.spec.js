// Bereich: Training, Woche und Challenge
// «Abgehakt zählt mit» (Noah 05.12.2026 «1a 2b 3a»): a unit of the weekly plan ticked off with the real duration counts at «Erledigt» of
// Training › Woche, with the note «davon X Std nur abgehakt»; a recording of the same sport on the same day takes the place of the tick (one unit,
// no double count); another sport does not. Since «Eine Wochenrechnung» (Noah 06.12.2026 «ja») «Erledigt» is the shared number of weekcalc.js
// (training/wochenzahlen.js): the tick keeps the minutes the person gave, the recording only joins it. German, phone + desktop, fictional data only, clock Tuesday 10 Nov 2026 (week of 9 Nov).
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';
import { flowSeeded } from './wall-fixture.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');
const SHOTS = process.env.SHOTS || '';

const put = (page, store, rec) =>
  page.evaluate(
    ([s, r]) =>
      new Promise((ok) => {
        const q = indexedDB.open('pack-generator');
        q.onsuccess = () => {
          const tx = q.result.transaction(s, 'readwrite');
          tx.objectStore(s).put(r);
          tx.oncomplete = () => (q.result.close(), ok());
        };
      }),
    [store, rec],
  );
const remove = (page, store, key) =>
  page.evaluate(
    ([s, k]) =>
      new Promise((ok) => {
        const q = indexedDB.open('pack-generator');
        q.onsuccess = () => {
          const tx = q.result.transaction(s, 'readwrite');
          tx.objectStore(s).delete(k);
          tx.oncomplete = () => (q.result.close(), ok());
        };
      }),
    [store, key],
  );
const rec = (id, day, type, kind = 'other') => ({ id, day, time: '18:00', kind, type, name: 'Test', movingS: 3600, distance: 0 });
const done = (page) => page.locator('[data-ws-done]');

test('Haken mit Dauer zählt, eine Aufzeichnung derselben Sportart ersetzt ihn, eine andere nicht', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date('2026-11-10T09:00:00+01:00'));
  await page.goto('./#/flow/wochenplan');
  await ready(page);
  await page.locator('[data-wochenplan] [data-empty] button').first().click();
  await expect(page.locator('[data-wp-hvalue]')).toHaveText('15 h');
  await flowSeeded(page);
  await page.goto('./#/flow/training');
  await ready(page);

  // nothing ticked: no note
  await expect(page.locator('[data-ws-hand]')).toHaveCount(0);

  // tennis ticked with 90 minutes (the sheet): it counts, and the note says how much of it is only ticked
  await page.locator('[data-wp-tick="tennis@1"]').click();
  const sheet = page.locator('[data-unit-sheet]');
  await sheet.getByRole('button', { name: T('{n} min').replace('{n}', '90') }).click();
  await sheet.locator('[data-unit-save]').click();
  await expect(page).toHaveURL(/#\/flow\/geschafft\?e=/);
  await page.goto('./#/flow/training');
  await ready(page);
  await expect(done(page)).toContainText('1 h 30');
  await expect(page.locator('[data-ws-done-note]')).toHaveText(T('{n} movement unit with a tick, watch or Strava, without everyday and meditation').replace('{n}', '1')); // the number says what it counts
  await expect(page.locator('[data-ws-hand]')).toHaveText(T('of which {n} h only ticked off').replace('{n}', '1 h 30'));
  if (SHOTS) {
    await page.screenshot({ path: `${SHOTS}/abgehakt-${info.project.name === 'phone' ? 390 : 1440}.png` });
  }

  // a recording of ANOTHER sport on that day does not take its place
  await put(page, 'activities', rec('t-yoga', '2026-11-10', 'Yoga'));
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-ws-hand]')).toContainText('1 h 30');

  // a recording of the same sport on ANOTHER day does not either
  await put(page, 'activities', rec('t-tennis-other', '2026-11-12', 'Tennis'));
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-ws-hand]')).toContainText('1 h 30');

  // the recording of the same sport comes later: it joins the tick (one unit, never twice), the minutes the person gave stay: 1 h yoga + 1 h tennis + 1:30 = 3:30, no note
  await put(page, 'activities', rec('t-tennis', '2026-11-10', 'Tennis'));
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-ws-hand]')).toHaveCount(0);
  await expect(done(page)).toContainText('3 h 30');

  // and if the recording goes away again, the tick counts again
  await remove(page, 'activities', 't-tennis');
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-ws-hand]')).toContainText('1 h 30');
  expect(errors).toEqual([]);
});
