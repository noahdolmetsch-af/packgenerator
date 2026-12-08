// Bereich: Heute
// «Jede Sache nur einmal» (Noah 07.12.2026, Gesamtklicktest mit echtem Backup: Heute sagte «Draussen» sechsmal, die Velo-Pflege viermal, den Meilenstein dreimal): where a fact has its
// one place on Heute, the other tiles leave it out while that place is on Heute. The minutes of the challenge stand in the line of «Für heute»; the care points of the bikes stand in
// «Jetzt dran»; the next km milestone stands in its own tile. Without that place the other tiles say it as before. Fictional data only (home0460 fixture, Friday 9 October 2026).
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { READY } from '../../src/lib/home/tiles.js';
import { flowSeeded, wallRow } from './wall-fixture.js';
import { openHome, homeFixture, day } from './home0460-fixture.js';

const T = (en, vars) => {
  const s = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};
const WALL = [...READY, { id: 'routine', size: 'long' }, { id: 'nextms', size: 'w' }];
const YDAY = '2026-10-08';
const CHALLENGE = { key: 'outdoor', value: { name: 'test_data_gtp_ Outdoor winter', goalMin: 60, from: day(-15), until: day(25), hand: { [day(0)]: [23], [day(-5)]: [70], [day(-9)]: [65] }, stopped: false, closed: false, no: null } };

async function put(page, store, rows) {
  await page.evaluate(
    ([store, rows]) =>
      new Promise((res, rej) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => rej(r.error);
        r.onsuccess = () => {
          const tx = r.result.transaction(store, 'readwrite');
          for (const row of rows) tx.objectStore(store).put(row);
          tx.oncomplete = () => (r.result.close(), res());
          tx.onerror = () => rej(tx.error);
        };
      }),
    [store, rows],
  );
}
async function firstAct(page, ring) {
  return page.evaluate(
    (ring) =>
      new Promise((res, rej) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => rej(r.error);
        r.onsuccess = () => {
          const q = r.result.transaction('flowActs').objectStore('flowActs').getAll();
          q.onsuccess = () => (r.result.close(), res(q.result.find((a) => a.ring === ring && !a.paused)?.id ?? null));
        };
      }),
    ring,
  );
}
/** Heute with a running challenge, a bike whose chain is due, a tour tomorrow and a day yesterday with movement but no minutes outdoors */
async function open(page, context, info, tiles = WALL) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const data = homeFixture();
  data.tables.settings.push(wallRow(tiles), CHALLENGE);
  await openHome(page, context, info, { data });
  await flowSeeded(page);
  const act = await firstAct(page, 'move');
  await put(page, 'flowLog', [{ id: 'fl-test-y', actId: act, day: YDAY, at: `${YDAY}T18:00:00.000Z`, n: 1, min: 40 }]);
  await put(page, 'healthDays', [{ date: YDAY, azm: 25, steps: 8000 }]);
  await page.reload();
  const ab = page.locator('[data-section="abfragen"]');
  if (await ab.isVisible().catch(() => false)) await ab.locator('[data-ab-later]').click();
  await expect(page.locator('[data-fuer-heute] [data-cl-outdoor]')).toBeVisible({ timeout: 20000 });
  return errors;
}
const count = (text, re) => (text.match(re) ?? []).length;

test('Draussen: the minutes of today stand once, in the line of Fuer heute; the card keeps the course and the buttons', async ({ page, context }, info) => {
  const errors = await open(page, context, info);
  const line = page.locator('[data-fuer-heute] [data-cl-outdoor]');
  await expect(line).toContainText(T('{min} of {goal} min today', { min: 23, goal: 60 }));
  await expect(line.locator('[data-cl-day]')).toContainText(T('Day {n} of {total}', { n: 16, total: 41 }));
  // the chip under the greeting, the field of the body band, the offer of the goals card are gone
  await expect(page.locator('[data-goal-outdoor]')).toHaveCount(0);
  await expect(page.locator('[data-body="outdoor"]')).toHaveCount(0);
  await expect(page.locator('[data-ziele-karte]')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('[data-ziele-karte] [data-gas="outdoor"]')).toHaveCount(0);
  // the card below: no second sentence with the minutes, no bar, no day n of N, no «today n min are missing»; the verdict, the dots, the days and the buttons stay
  const card = page.locator('[data-outdoor-card]');
  await expect(card).toBeVisible();
  await expect(card.locator('[data-outdoor-now]')).toHaveCount(0);
  await expect(card.locator('.bar')).toHaveCount(0);
  await expect(card.locator('[data-outdoor-kurs]')).toContainText(T('A little behind'));
  await expect(card.locator('[data-outdoor-kurs]')).not.toContainText(T('{n} min are still missing today. Every day that counts helps.', { n: 37 }));
  await expect(card.locator('.dots i').first()).toBeVisible();
  await expect(card.locator('[data-outdoor-add="30"]')).toBeVisible();
  await expect(card.locator('[data-outdoor-tick]')).toBeVisible();
  await expect(card).not.toContainText(T('Day {n} of {total}', { n: 16, total: 41 }));
  // yesterday says its Draussen line, and the tip does not say the same thing again
  const gk = page.locator('[data-section="yesterday-card"]');
  await expect(gk).toBeVisible({ timeout: 20000 });
  await expect(gk.locator('[data-gk-outdoor]')).toBeVisible();
  await expect(gk.locator('[data-gk-tip]')).toHaveCount(0);
  // the whole page: the minutes of today and the day number are written once
  const text = await page.locator('main').innerText();
  expect(count(text, /23 von 60/g)).toBe(1);
  expect(count(text, new RegExp(T('Day {n} of {total}', { n: 16, total: 41 }), 'g'))).toBe(1);
  expect(errors).toEqual([]);
});

test('Draussen: the card is whole where the line is not (Challenges page)', async ({ page, context }, info) => {
  await open(page, context, info);
  await page.goto('./#/flow/challenges');
  const card = page.locator('[data-outdoor-card]');
  await expect(card).toBeVisible({ timeout: 20000 });
  await expect(card.locator('[data-outdoor-now]')).toContainText(T('{min} of {goal} min today', { min: 23, goal: 60 }));
  await expect(card).toContainText(T('Day {n} of {total}', { n: 16, total: 41 }));
  await expect(card.locator('[data-outdoor-kurs]')).toContainText(T('{n} min are still missing today. Every day that counts helps.', { n: 37 }));
});

test('Velo-Pflege: the care points stand once, in Jetzt dran; Heute faellig and the tour card leave them out', async ({ page, context }, info) => {
  const errors = await open(page, context, info);
  const rows = page.locator('[data-row="care"]');
  await expect(rows.first()).toBeVisible();
  await expect(page.locator('[data-due-today] [data-due="care"]')).toHaveCount(0);
  const tour = page.locator('[data-meinetour]');
  await expect(tour).toBeVisible();
  await expect(tour).not.toContainText(T('{n} care point due', { n: 1 }));
  await expect(page.locator('[data-meinetour-hint]')).toHaveCount(0);
  const text = await page.locator('main').innerText();
  expect(count(text, /Pflegepunkt/g)).toBe(0);
  expect(errors).toEqual([]);
});

test('Velo-Pflege: without Jetzt dran on Heute the other places say it as before', async ({ page, context }, info) => {
  await open(page, context, info, WALL.filter((x) => x.id !== 'important'));
  await expect(page.locator('[data-row="care"]')).toHaveCount(0);
  await expect(page.locator('[data-due-today] [data-due="care"]')).toBeVisible();
  await expect(page.locator('[data-meinetour-hint]')).toContainText(T('{n} care point due', { n: 1 }));
});

test('Meilenstein: the next km milestone stands once, in its own tile; the balance leaves its piece out', async ({ page, context }, info) => {
  const errors = await open(page, context, info);
  await expect(page.locator('[data-section="nextms"]')).toBeVisible();
  await expect(page.locator('[data-section="balance"]')).toBeVisible();
  await expect(page.locator('[data-section="balance"] [data-pc="milestone"]')).toHaveCount(0);
  const text = await page.locator('main').innerText();
  expect(count(text, /311 km/g)).toBe(1);
  expect(errors).toEqual([]);
});

test('Meilenstein: without its own tile the balance keeps the piece', async ({ page, context }, info) => {
  await open(page, context, info, WALL.filter((x) => x.id !== 'nextms'));
  await expect(page.locator('[data-section="nextms"]')).toHaveCount(0);
  await expect(page.locator('[data-section="balance"] [data-pc="milestone"]')).toBeVisible();
});
