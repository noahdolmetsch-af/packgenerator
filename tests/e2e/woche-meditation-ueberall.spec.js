// Bereich: Training, Woche und Challenge
// «Meditation zählt überall in den Wochenstunden» (Noah «Ja» 01.01.2027): die Stunden einer Woche sind auf Training › Woche und im Wochenrückblick
// (Auswerten › Woche) dieselben: Bewegung plus abgehakte Meditation; das Fenster «Woher?» nennt die Meditation in einem eigenen Abschnitt.
// Deutsch, Handy + Computer, erfundene Daten, Uhr Dienstag 10.11.2026 (Woche ab 9.11.).
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';
import { flowSeeded } from './wall-fixture.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z ]+$/, '');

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

test('Die Wochenstunden sind auf Training und im Wochenrückblick gleich, mit der Meditation drin', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date('2026-11-10T09:00:00+01:00'));
  await page.goto('./#/flow/training');
  await ready(page);
  await flowSeeded(page);
  await put(page, 'activities', { id: 't-yoga', day: '2026-11-10', time: '18:00', kind: 'other', type: 'Yoga', name: 'Test', movingS: 3600, distance: 0 });
  await put(page, 'flowLog', { id: 'test_data_gtp_med', actId: 'meditation', day: '2026-11-10', at: '2026-11-10T06:30:00.000Z', n: 1, min: 25, via: 'timer' });
  await page.reload();
  await ready(page);

  // Training: 1 h movement + 25 min meditation = 1 h 25
  await expect(page.locator('[data-ws-done]')).toContainText('1 h 25');

  // Wochenrückblick: the same hours
  await page.goto('./#/auswerten/woche');
  await ready(page);
  await expect(page.locator('[data-five="hours"]')).toContainText('1 h 25');

  // «Woher?»: the meditation has its own part and is not told twice as recovery
  await page.locator('[data-wr-where-open]').click();
  const where = page.locator('[data-wr-where]');
  await expect(where.locator('[data-where="quiet"] li')).toHaveCount(1);
  await expect(where.locator('[data-where="quiet"] li')).toContainText('25 min');
  await expect(where).toContainText(T('Meditation and stretching (in the hours)'));
  await expect(where.locator('[data-where="rest"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
