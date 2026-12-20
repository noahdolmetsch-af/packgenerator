// Bereich: Heute
// «Meditation merkt, wann Ruhe guttut», Schritt 2 (Noah 19.12.2026 «1a 2a 3a 4b 5b»): the morning after a calm day with a meditation the card
// «Für heute» asks «Hat es geholfen?» once (4b); the answer goes into the record `ruhe`, Undo takes it back. The Rückblick of the meditation
// shows «Was dir hilft» per reason. The clock stands on Friday 9 October 2026, 09:00 Zürich. Fictional data only (test_data_ru_).
// SHOTS=<folder> saves pictures.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { flowSeeded } from './wall-fixture.js';
import { openHome, homeFixture } from './home0460-fixture.js';
import { TODAY, addDays } from './aktiv-fixture.js';
import { settle } from './settle.js';

const T = (en, vars) => {
  const s = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};
const Y = addDays(TODAY, -1);
const at = (day, hm) => new Date(`${day}T${hm}:00+02:00`).toISOString();
const TPL = { id: 'test_data_ru_tpl', actId: 'meditation', name: 'test_data_ru_ Stille 12', minutes: 12, art: null, bowl: { mode: 'none' } };
/** A session of the meditation on a day (its log row and its details). */
const session = (day, id, min, depth, tplId = TPL.id) => ({
  log: { id, actId: 'meditation', day, at: at(day, '07:00'), n: 1, min },
  s: { id, actId: 'meditation', day, at: at(day, '07:00'), min, target: min, depth, note: '', bowl: { mode: 'none' }, art: null, tplId },
});
/** 40 normal days: no reason for calm today. */
const health = () =>
  Array.from({ length: 40 }, (_, i) => ({ date: addDays(TODAY, -i), src: 'google', at: `${addDays(TODAY, -i)}T08:00:00Z`, restingHr: 50 + (i % 2), hrvMs: 46 + (i % 4), steps: 8000, sleep: { asleepMin: 450 + (i % 3) * 5, deepMin: 70, remMin: 90, lightMin: 230, awakeMin: 25, start: '23:05', end: '06:55' } }));

const readRec = (page) =>
  page.evaluate(
    () =>
      new Promise((res) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const g = r.result.transaction('settings').objectStore('settings').get('ruhe');
          g.onsuccess = () => res(g.result?.value ?? null);
        };
      }),
  );
const put = (page, rows) =>
  page.evaluate(async (rows) => {
    const db = await new Promise((res, rej) => {
      const r = indexedDB.open('pack-generator');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    await new Promise((res, rej) => {
      const tx = db.transaction(Object.keys(rows), 'readwrite');
      for (const [t, list] of Object.entries(rows)) for (const x of list) tx.objectStore(t).put(x);
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
    db.close();
  }, rows);

async function open(page, context, info, { days, sessions = [] }) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const data = homeFixture();
  data.tables.activities = [];
  data.tables.healthDays = health();
  data.tables.settings = [...data.tables.settings, { key: 'ruhe', value: { days } }];
  await openHome(page, context, info, { hour: 9, data });
  await flowSeeded(page);
  await put(page, { flowTemplates: [TPL], flowLog: sessions.map((x) => x.log), flowSessions: sessions.map((x) => x.s) });
  await page.reload();
  await settle(page);
  const ab = page.locator('[data-section="abfragen"]');
  if (await ab.isVisible().catch(() => false)) await ab.locator('[data-ab-later]').click();
  return errors;
}
const press = (loc, info) => (info.project.name === 'phone' ? loc.tap() : loc.click());
const shot = async (page, info, name, sel) => {
  if (!process.env.SHOTS) return;
  await page.locator(sel).first().evaluate((el) => (el.style.outline = '3px solid #e8590c'));
  await page.locator(sel).first().evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await page.screenshot({ path: `${process.env.SHOTS}/${name}-${info.project.name}.png` });
};

test('Hat es geholfen: the morning after a calm day with a meditation, Yes notes it once, Undo takes it back', async ({ page, context }, info) => {
  const errors = await open(page, context, info, { days: [{ day: Y, kind: 'night', ex: TPL.id }], sessions: [session(Y, 'test_data_ru_y', 12, 4)] });
  const q = page.locator(`[data-ruhe-frage="${Y}"]`);
  await expect(q).toBeVisible({ timeout: 20_000 });
  await expect(q).toContainText(T('Yesterday: «{name}», {min} min of calm. Did it help?', { name: TPL.name, min: 12 }));
  await shot(page, info, 'frage', '[data-fuer-heute]');
  await press(q.locator('[data-ruhe-helped="yes"]'), info);
  await expect(q).toHaveCount(0);
  await expect.poll(async () => (await readRec(page))?.days?.[0]?.helped).toBe('yes');
  // Undo brings the question back
  await press(page.locator('button.undo').first(), info);
  await expect.poll(async () => (await readRec(page))?.days?.[0]?.helped ?? null).toBeNull();
  await expect(page.locator(`[data-ruhe-frage="${Y}"]`)).toBeVisible();
  // the answer stays over a reload
  await press(page.locator(`[data-ruhe-frage="${Y}"] [data-ruhe-helped="no"]`), info);
  await expect.poll(async () => (await readRec(page))?.days?.[0]?.helped).toBe('no');
  await page.reload();
  await settle(page);
  await expect(page.locator('[data-fuer-heute]').first()).toBeAttached();
  await expect(page.locator('[data-ruhe-frage]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Hat es geholfen: a guided exercise of Hoeren yesterday is named by its name', async ({ page, context }, info) => {
  const g = session(Y, 'test_data_ru_g', 5, null, null);
  g.s = { ...g.s, art: 'guided', guided: 'ruhig', depth: null };
  const errors = await open(page, context, info, { days: [{ day: Y, kind: 'night', ex: 'guided:ruhig' }], sessions: [g] });
  const q = page.locator(`[data-ruhe-frage="${Y}"]`);
  await expect(q).toBeVisible({ timeout: 20_000 });
  await expect(q).toContainText(T('Yesterday: «{name}», {min} min of calm. Did it help?', { name: T('Calm breathing'), min: 5 }));
  await press(q.locator('[data-ruhe-helped="yes"]'), info);
  await expect.poll(async () => (await readRec(page))?.days?.[0]?.helped).toBe('yes');
  expect(errors).toEqual([]);
});

test('Hat es geholfen: no meditation on the calm day, no question', async ({ page, context }, info) => {
  const errors = await open(page, context, info, { days: [{ day: Y, kind: 'night', ex: TPL.id }] });
  await expect(page.locator('[data-fuer-heute]').first()).toBeAttached({ timeout: 20_000 });
  await expect(page.locator('[data-ruhe-frage]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Was dir hilft: the Rueckblick names per reason the exercise of the calm days, with depth and answers', async ({ page, context }, info) => {
  const d1 = addDays(TODAY, -5);
  const d2 = addDays(TODAY, -3);
  const errors = await open(page, context, info, {
    days: [
      { day: d1, kind: 'night', ex: TPL.id, helped: 'yes' },
      { day: d2, kind: 'night', ex: TPL.id, helped: 'yes' },
    ],
    sessions: [session(d1, 'test_data_ru_1', 12, 4), session(d2, 'test_data_ru_2', 12, 5)],
  });
  await page.goto('./#/flow/act/meditation/rueckblick');
  await settle(page);
  const row = page.locator('[data-help-ruhe="night"]');
  await expect(row).toBeVisible({ timeout: 20_000 });
  await expect(row).toContainText(T('After a short night'));
  await expect(row).toContainText(T('«{name}» · {n}×', { name: TPL.name, n: 2 }));
  await expect(row).toContainText(T('Depth {d}', { d: '4.5' }));
  await expect(row).toContainText(T('helped {y} of {n}', { y: 2, n: 2 }));
  await shot(page, info, 'hilft', '[data-help-ruhe="night"]');
  expect(errors).toEqual([]);
});
