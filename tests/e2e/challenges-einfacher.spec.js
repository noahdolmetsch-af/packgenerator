// Bereich: Training, Woche und Challenge
// «Challenges einfacher» (Noah «1a 2a 3a 4a» 01.01.2027): the meditation challenge says «Tag 2 von 30» on the tile «Meditation» and has no card next to the tiles
// (it keeps its card on Meditation and Challenges); days before the start are a faint dash; «Läuft jetzt» shows only what runs and «Vorbei (n)» is one closed line.
// German, phone, fictional data only, the clock fixed.
import { test, expect } from '@playwright/test';
import { ready } from './settle.js';

const D0 = '2026-10-09T07:00:00+02:00';
const goal = { id: 'tz-test-1', name: '30 Tage Meditation', unit: 'min', word: '', link: 'meditation', goal: 10, from: '2026-10-08', until: '2026-11-06', remindAt: '', hand: {}, stopped: false, closed: false };
const old = { id: 'tz-test-2', name: 'Alt', unit: 'min', word: '', link: '', goal: 10, from: '2026-09-01', until: '2026-09-04', remindAt: '', hand: {}, stopped: false, closed: false };

async function put(page, rows) {
  await page.evaluate(
    (list) =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => bad(r.error);
        r.onsuccess = () => {
          const tx = r.result.transaction([...new Set(list.map((x) => x[0]))], 'readwrite');
          for (const [s, rec] of list) tx.objectStore(s).put(rec);
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => bad(tx.error);
        };
      }),
    rows,
  );
}
async function start(page, context, goals) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/flow/milestones'); // the first visit seeds the sports
  await ready(page);
  await put(page, [['settings', { key: 'tagesziele', value: goals }]]);
  await page.reload();
  await ready(page);
}

test('Aktiv: the tile «Meditation» says «Tag 2 von 30» and the challenge has no card there; the card stays on Meditation and Challenges', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, [goal]);
  await page.goto('./#/flow');
  await ready(page);
  await expect(page.locator('[data-act="meditation"] [data-tile-challenge]')).toHaveText('Tag 2 von 30', { timeout: 20000 });
  await expect(page.locator('[data-aktiv-challenges] [data-ziel-card]')).toHaveCount(0);
  await page.goto('./#/flow/act/meditation');
  await ready(page);
  await expect(page.locator('[data-med-challenge="running"] [data-ziel-card]')).toBeVisible({ timeout: 20000 });
  await page.goto('./#/flow/challenges');
  await ready(page);
  await expect(page.locator('[data-challenges-now] [data-ziel-card]')).toBeVisible({ timeout: 20000 });
  expect(errors).toEqual([]);
});

test('The days before the first day are a faint dash, not an empty circle', async ({ page, context }) => {
  await start(page, context, [goal]);
  await page.goto('./#/flow/challenges');
  await ready(page);
  const dots = page.locator('[data-ziel-card] .dots');
  await expect(dots.locator('i.pre')).toHaveCount(5, { timeout: 20000 }); // the last 7 days end on Fri 9 October, the challenge began on Thu 8
});

test('Challenges: «Läuft jetzt» shows only what runs, «Vorbei (1)» is one closed line, an idea starts at once', async ({ page, context }) => {
  await start(page, context, [goal, old]);
  await page.goto('./#/flow/challenges');
  await ready(page);
  const now = page.locator('[data-challenges-now]');
  await expect(now.locator('[data-ziel-card]')).toHaveCount(1, { timeout: 20000 });
  await expect(now).not.toContainText('Alt');
  const fold = page.locator('[data-challenges-over]');
  await expect(fold.locator('[data-challenges-over-toggle]')).toContainText('Vorbei (1)');
  await expect(fold.locator('[data-ziel-over]')).toBeHidden();
  await fold.locator('[data-challenges-over-toggle]').click();
  await expect(fold.locator('[data-ziel-over]')).toBeVisible();
  // an idea: one tap, it runs from today, a message says so
  await page.locator('[data-ziel-idea]').first().click();
  await expect(page.locator('[data-challenges-now] [data-ziel-card]')).toHaveCount(2);
  await expect(page.getByText('läuft seit heute')).toBeVisible();
});
