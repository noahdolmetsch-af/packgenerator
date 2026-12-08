// Bereich: Heute
// «Jeder Haken steht nur einmal» (Noah 05.12.2026 «1-5a», impeccable-Test of Heute, points 1a, 3a, 5a): what the block «Heute abhaken» shows has no own row with
// week circles, no choice in «Heute baden oder Sauna?» and no row in «Was mir gut tut»; the week circles show in the sheet of a long press. The card «Dein Gestern»
// shows only the numbers that have a value, a single line without any, and keeps every word inside its tile at 320 px. Fictional data only.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { READY } from '../../src/lib/home/tiles.js';
import { flowSeeded, wallRow } from './wall-fixture.js';
import { openHome, homeFixture } from './home0460-fixture.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
const WALL = [...READY, { id: 'suggest', size: 'l' }, { id: 'routine', size: 'long' }];

/** write rows into one store of the open app, then reload Heute */
async function put(page, store, rows) {
  await page.evaluate(
    ([store, rows]) =>
      new Promise((res, rej) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => rej(r.error);
        r.onsuccess = () => {
          const tx = r.result.transaction(store, 'readwrite');
          for (const row of rows) tx.objectStore(store).put(row);
          tx.oncomplete = () => {
            r.result.close();
            res();
          };
          tx.onerror = () => rej(tx.error);
        };
      }),
    [store, rows],
  );
}
async function open(page, context, info, rows = []) {
  const data = homeFixture();
  data.tables.settings.push(wallRow(WALL));
  await openHome(page, context, info, { data });
  await flowSeeded(page);
  if (rows.length) await put(page, 'settings', rows);
  await page.reload();
  const ab = page.locator('[data-section="abfragen"]');
  if (await ab.isVisible().catch(() => false)) await ab.locator('[data-ab-later]').click();
}
const names = (loc) => loc.locator('[data-act]:not([data-act="meditation"]) b').allTextContents();

test('every tick stands once: no own row, no choice, no list row where the block has it', async ({ page, context }, info) => {
  await open(page, context, info);
  const block = page.locator('[data-section="haken"]');
  await expect(block.locator('[data-act]').first()).toBeVisible();
  const grid = (await names(block)).map((s) => s.trim());
  expect(grid.length).toBeGreaterThan(1);
  const [a, b] = grid; // two activities of the block
  const id = await block.locator('[data-act]:not([data-act="meditation"])').first().getAttribute('data-act');
  await put(page, 'settings', [
    { key: 'homeHabits', value: [{ kind: 'act', id }, { kind: 'routine', id: 'r-keep' }] },
    { key: 'suggest.today', value: { options: ['Swim', a, 'Walk by the lake'], pick: 'Swim', ticks: {} } },
    { key: 'routine', value: { items: [{ id: 'r-same', name: b }, { id: 'r-keep', name: 'test_data_gtp_ Stretch the back' }], ticks: {}, felt: {} } },
  ]);
  await page.reload();
  await expect(block.locator('[data-act]').first()).toBeVisible();
  // 1) the own habit row of an activity of the block is gone, the one of a list item stays
  await expect(page.locator('[data-habit-card="routine:r-keep"]')).toBeVisible();
  await expect(page.locator(`[data-habit-card="act:${id}"]`)).toHaveCount(0);
  // 2) «Heute baden oder Sauna?» does not offer the activity of the block again, its other choices stay
  const sg = page.locator('[data-suggest]');
  await expect(sg.getByRole('button', { name: T('Swim'), exact: true })).toBeVisible();
  await expect(sg.getByRole('button', { name: a, exact: true })).toHaveCount(0);
  // 3) «Was mir gut tut» has no row with the name of an activity of the block, and counts only the rows that stay
  const rt = page.locator('[data-routine]');
  await expect(rt.locator('[data-item="r-keep"]')).toBeVisible();
  await expect(rt.locator('[data-item="r-same"]')).toHaveCount(0);
  await expect(rt.locator('[data-routine-count]')).toContainText('0 von 1');
});

test('the choice that is picked right now stays, because its tick and challenge belong to the tile', async ({ page, context }, info) => {
  await open(page, context, info);
  const block = page.locator('[data-section="haken"]');
  await expect(block.locator('[data-act]').first()).toBeVisible();
  const a = ((await names(block))[0] ?? '').trim();
  await put(page, 'settings', [{ key: 'suggest.today', value: { options: ['Swim', a], pick: a, ticks: {} } }]);
  await page.reload();
  await expect(page.locator('[data-suggest]').getByRole('button', { name: a, exact: true })).toBeVisible();
});

test('the week circles show in the sheet of a long press on a field', async ({ page, context }, info) => {
  await open(page, context, info);
  const tile = page.locator('[data-section="haken"] [data-act]:not([data-act="meditation"])').first();
  await expect(tile).toBeVisible();
  await tile.dispatchEvent('contextmenu');
  const wk = page.locator('[data-tick-week]');
  await expect(wk).toBeVisible();
  await expect(wk.locator('i')).toHaveCount(7);
});

const YDAY = '2026-10-08'; // the clock of the tests stands on Friday 9 October 2026
async function firstAct(page, ring) {
  return page.evaluate(
    (ring) =>
      new Promise((res, rej) => {
        const r = indexedDB.open('pack-generator');
        r.onerror = () => rej(r.error);
        r.onsuccess = () => {
          const q = r.result.transaction('flowActs').objectStore('flowActs').getAll();
          q.onsuccess = () => {
            r.result.close();
            res(q.result.find((a) => a.ring === ring && !a.paused)?.id ?? null);
          };
        };
      }),
    ring,
  );
}
const tickYday = (actId, min) => ({ id: `fl-test-${actId}-${min ?? 'x'}`, actId, day: YDAY, at: `${YDAY}T18:00:00.000Z`, n: 1, ...(min ? { min } : {}) });

const NIGHT = { date: '2026-10-09', sleep: { asleepMin: 299, deepMin: 45, start: '02:46' } }; // the night after yesterday: 4 h 59

test('Dein Gestern shows only the numbers with a value, the sleep of last night first, and says its length once', async ({ page, context }, info) => {
  await open(page, context, info);
  const act = await firstAct(page, 'move');
  expect(act).toBeTruthy();
  // one value (the sleep of last night, Noah 08.12.2026 «A»: it stands where the active minutes stood), nothing else measured
  await put(page, 'healthDays', [NIGHT]);
  await put(page, 'flowLog', [tickYday(act, 40)]);
  await page.reload();
  const card = page.locator('[data-section="yesterday-card"]');
  await expect(card).toBeVisible({ timeout: 15000 });
  await expect(card.locator('[data-gk-num]')).toHaveCount(1);
  await expect(card.locator('[data-gk-num="sleep"]')).toContainText('4 h 59');
  await expect(card.locator('[data-gk-num="sleep"]')).toContainText(T('Sleep last night|gk'));
  await expect(card.locator('[data-gk-num="active"]')).toHaveCount(0);
  await expect(card.getByRole('heading', { name: T('Your yesterday in one number') })).toBeVisible();
  await expect(card).not.toContainText(T('no value'));
  // the length of the night stands once: the line below says only what the tile does not
  expect(((await card.innerText()).match(/4 h 59/g) ?? []).length).toBe(1);
  await expect(card.locator('[data-gk-sleep]')).toContainText(T('deep sleep {m} min').replace('{m}', '45'));
  // two values: the sleep and the active zone minutes
  await put(page, 'healthDays', [{ date: YDAY, azm: 25 }]);
  await page.reload();
  await expect(card.locator('[data-gk-num]')).toHaveCount(2, { timeout: 15000 });
  await expect(card.getByRole('heading', { name: T('Your yesterday in two numbers') })).toBeVisible();
});

test('Dein Gestern without any value is the heading and what was done, not empty tiles', async ({ page, context }, info) => {
  await open(page, context, info);
  const act = await firstAct(page, 'rest');
  await put(page, 'flowLog', [tickYday(act, 30)]); // rest (sauna, stretching) is a thing done, but no number is measured
  await page.reload();
  const card = page.locator('[data-section="yesterday-card"]');
  await expect(card).toBeVisible({ timeout: 15000 });
  await expect(card.locator('[data-gk-nums]')).toHaveCount(0);
  await expect(card.locator('[data-gk-group="rest"]')).toBeVisible();
  await expect(card.locator('[data-gk-nothing]')).toHaveCount(0); // the line «nothing measured» would contradict the row of what was done
  await expect(card.getByRole('heading', { name: T('Your yesterday') })).toBeVisible();
});

test('Dein Gestern at 320 px keeps every word inside its tile', async ({ page, context }, info) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await open(page, context, info);
  const act = await firstAct(page, 'move');
  await put(page, 'flowLog', [tickYday(act, 40)]);
  await put(page, 'healthDays', [{ date: YDAY, azm: 25 }, NIGHT]);
  await page.reload();
  const card = page.locator('[data-section="yesterday-card"]');
  await expect(card.locator('[data-gk-num]')).toHaveCount(2, { timeout: 15000 });
  const over = await card.locator('[data-gk-num]').evaluateAll((lis) =>
    lis.flatMap((li) => {
      const r = li.getBoundingClientRect();
      return [...li.children].filter((c) => c.scrollWidth > c.clientWidth + 1 || c.getBoundingClientRect().right > r.right + 1).map((c) => c.textContent);
    }),
  );
  expect(over).toEqual([]);
});
