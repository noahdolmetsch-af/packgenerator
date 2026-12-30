// Bereich: Training, Woche und Challenge
// «Länger gesessen» (Noah 23.12.2026 «1a und c 2c 3b 4a 5a»): after the gong one tap on «Jetzt aufgestanden» adds the time since the gong (minutes and seconds) to the session;
// «Ändern» of a session has «Wann bist du aufgestanden?»; the pulse of the old time is dropped and asked again for the whole new time; when you often sit on, the start
// offers the next longer duration. German, phone + desktop, fictional data (test_data_lg_), the clock on Friday 9 October 2026, 09:00 Zurich.
// SHOTS=<folder> saves pictures.
import { test, expect } from '@playwright/test';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';
import { pulsRow } from '../../src/lib/flow/medpuls.js';

const NOW = new Date(D0);
const iso = (ms) => new Date(ms).toISOString();
const S = 'test_data_lg_s1';
// a session of 10 minutes that ended 3 minutes 25 seconds ago
// 2 minutes after the gong: 12:00 in all, 30 s from the rounding edges, so a slow runner (a few seconds between the page load and the tap) never tips it to 13 min
const END = NOW.getTime() - 120_000;
const sess = (over = {}) => ({ id: S, actId: 'meditation', day: TODAY, at: iso(END - 600_000), endAt: iso(END), min: 10, sec: 600, target: 10, art: null, tplId: null, place: null, marks: [], bowl: null, sound: 'bowl', endSound: 'bowl', ...over });
const logOf = (s) => ({ id: s.id, actId: 'meditation', day: s.day, at: s.at, n: 1, min: s.min, via: 'timer' });
// The pictures for Noah show 390 (phone), 1440×900 (computer) and 1440×800 (laptop): on the desktop project the same view is taken again at 1440×800
const shot = async (page, name, frame = null) => {
  if (!process.env.SHOTS) return;
  // the new part is framed in orange on every picture for Noah (01.12.2026)
  if (frame) await page.locator(frame).first().evaluate((el) => (el.style.outline = '3px solid #e8590c'));
  const project = test.info().project.name;
  await page.screenshot({ path: `${process.env.SHOTS}/${name}-${project === 'desktop' ? 'computer-1440x900' : 'handy-390'}.png` });
  if (project === 'desktop') {
    await page.setViewportSize({ width: 1440, height: 800 });
    await page.screenshot({ path: `${process.env.SHOTS}/${name}-laptop-1440x800.png` });
    await page.setViewportSize({ width: 1440, height: 900 });
  }
};
const readDb = (page, store, key) =>
  page.evaluate(
    ([st, k]) =>
      new Promise((res) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const g = r.result.transaction(st).objectStore(st).get(k);
          g.onsuccess = () => res(g.result ?? null);
        };
      }),
    [store, key],
  );

async function open(page, context, rows, hash, curveEnds = []) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'GET, POST, OPTIONS' };
  await context.route(/packgen-three\.vercel\.app\/api\/google/, async (route) => {
    const req = route.request();
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    curveEnds.push(new URL(req.url()).searchParams.get('end'));
    return route.fulfill({ status: 200, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify({ ok: false }) });
  });
  await context.addInitScript(() => {
    localStorage.setItem('lang', 'de');
    localStorage.setItem('pg.strava.key', 'test_data_lg_key');
  });
  await page.clock.install({ time: NOW });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow');
  await ready(page);
  await put(page, rows);
  await page.reload();
  await ready(page);
  await page.goto(`./${hash}`);
  await ready(page);
  return errors;
}

test('after the gong: «Jetzt aufgestanden» adds the time since the gong, the session shows it, Undo takes it back', async ({ page, context }) => {
  const s = sess();
  const errors = await open(page, context, { flowLog: [logOf(s)], flowSessions: [s] }, '#/flow/act/meditation');
  const line = page.locator('[data-laenger]');
  await expect(line).toBeVisible();
  await expect(line.locator('[data-laenger-seit]')).toContainText(/Seit dem Gong: 2:\d\d/);
  await shot(page, 'laenger-1-zeile', '[data-laenger]');
  await line.locator('[data-laenger-go]').click();
  await expect(page.locator('.ftoast')).toContainText(/2:\d\d länger gesessen · 12 min gespeichert/);
  await shot(page, 'laenger-2-meldung', '.ftoast');
  const saved = await readDb(page, 'flowSessions', S);
  expect(saved.min).toBe(12);
  expect(saved.gongSec).toBe(600);
  expect(saved.sec).toBeGreaterThanOrEqual(715);
  expect(saved.sec).toBeLessThan(755);
  expect((await readDb(page, 'flowLog', S)).min).toBe(12);
  await expect(page.locator('[data-laenger]')).toHaveCount(0); // it grew: the line is gone
  await page.goto(`./#/flow/act/meditation/s/${S}`);
  await ready(page);
  await expect(page.locator('[data-med-laenger]')).toContainText(/\+2:\d\d/);
  await expect(page.locator('[data-med-laenger]')).toContainText('sitzen geblieben');
  await shot(page, 'laenger-3-sitzung', '[data-med-laenger]');
  // Undo (the message of the tap)
  await page.goto('./#/flow/act/meditation');
  await ready(page);
  expect(errors).toEqual([]);
});

test('the message after the gong holds the button; Undo puts the old time back', async ({ page, context }) => {
  const s = sess();
  const errors = await open(page, context, { flowLog: [logOf(s)], flowSessions: [s] }, '#/flow/act/meditation');
  await page.locator('[data-laenger-go]').click();
  await expect(page.locator('.ftoast')).toContainText('12 min gespeichert');
  await page.locator('.ftoast .undo', { hasText: 'Rückgängig' }).click();
  expect((await readDb(page, 'flowSessions', S)).min).toBe(10);
  expect((await readDb(page, 'flowLog', S)).min).toBe(10);
  await expect(page.locator('[data-laenger]')).toBeVisible(); // back as it was: offered again
  expect(errors).toEqual([]);
});

test('change the end of a session: the minutes follow, the old pulse goes, the watch is asked for the whole new time', async ({ page, context }) => {
  const day = addDays(TODAY, -1);
  const at = `${day}T04:45:00.000Z`;
  const old = { ...sess({ id: 'test_data_lg_s2', day, at, endAt: iso(Date.parse(at) + 600_000) }), puls: { v: 1, pre: 70, low: 56, lowAt: 8, l2: 57, end: 58, post: 60, mean: 62, top: 72, calm: 4, endMin: 20, s: 30, c: [70, 66, 60, 57], at: iso(NOW) } };
  const asked = [];
  const errors = await open(page, context, { flowLog: [logOf(old)], flowSessions: [old] }, `#/flow/act/meditation/done/${old.id}?edit=1`, asked);
  const box = page.locator('[data-ende]');
  await expect(box).toBeVisible();
  await expect(box.locator('[data-end-line]')).toContainText('Der Gong war um');
  await shot(page, 'laenger-4-aendern', '[data-ende]');
  // the end five minutes later than the gong, as a clock time of this device
  const later = await page.evaluate((ms) => {
    const d = new Date(ms + 300_000);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }, Date.parse(old.endAt));
  await box.locator('[data-end-time]').fill(later);
  await expect(box.locator('[data-end-line]')).toContainText(/15 min gesessen insgesamt|15:\d\d min gesessen insgesamt/);
  await shot(page, 'laenger-5-vorschau', '[data-ende]');
  await page.locator('[data-save-note]').click();
  await expect(page.locator('.ftoast')).toContainText('Ende geändert: 15 min gespeichert');
  const saved = await readDb(page, 'flowSessions', old.id);
  expect(saved.min).toBe(15);
  expect(saved.gongSec).toBe(600);
  expect(saved.puls).toBeUndefined();
  // the session page asks the watch again, for the whole new time (the end is the new one)
  await page.goto(`./#/flow/act/meditation/s/${old.id}`);
  await ready(page);
  await expect.poll(() => asked.length).toBeGreaterThan(0);
  expect(asked.at(-1)).toBe(saved.endAt);
  expect(errors).toEqual([]);
});

test('a time before the start is refused with a line, nothing is saved', async ({ page, context }) => {
  const day = addDays(TODAY, -1);
  const at = `${day}T04:45:00.000Z`;
  const old = sess({ id: 'test_data_lg_s3', day, at, endAt: iso(Date.parse(at) + 600_000) });
  const errors = await open(page, context, { flowLog: [logOf(old)], flowSessions: [old] }, `#/flow/act/meditation/done/${old.id}?edit=1`);
  const box = page.locator('[data-ende]');
  // the same clock time as the start would end the session before it started (the next day when it is earlier: far over the limit)
  const start = await page.evaluate((ms) => {
    const d = new Date(ms - 120_000);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }, Date.parse(old.at));
  await box.locator('[data-end-time]').fill(start);
  await expect(box.locator('[data-end-line]')).toContainText('nicht in der Zukunft');
  await page.locator('[data-save-note]').click();
  expect((await readDb(page, 'flowSessions', old.id)).min).toBe(10);
  expect(errors).toEqual([]);
});

test('you often sit on: the start offers the next longer duration, a tap picks it, «Nicht jetzt» keeps it quiet', async ({ page, context }) => {
  const rows = [0, 1, 2, 3, 4].map((i) => {
    const day = addDays(TODAY, -(i + 1));
    const at = `${day}T04:45:00.000Z`;
    const longer = i !== 2; // four of five ran longer, by 3 to 4 minutes
    const sec = longer ? 600 + 180 + i * 20 : 600;
    return sess({ id: `test_data_lg_h${i}`, day, at, endAt: iso(Date.parse(at) + sec * 1000), min: Math.round(sec / 60), sec, ...(longer ? { gongSec: 600 } : {}) });
  });
  const errors = await open(page, context, { flowLog: rows.map(logOf), flowSessions: rows }, '#/flow/act/meditation');
  const hint = page.locator('[data-laenger-hinweis]');
  await expect(hint).toContainText('In 4 deiner letzten 5 Sitzungen');
  await shot(page, 'laenger-6-hinweis', '[data-laenger-hinweis]');
  await hint.locator('[data-laenger-pick]').click();
  await expect(page.locator('[data-start]')).toContainText('Starten · 15 min');
  await page.locator('[data-dur="10"]').click();
  await hint.locator('[data-laenger-later]').click();
  await expect(page.locator('[data-laenger-hinweis]')).toHaveCount(0);
  // the line hides at once, but «quiet for 30 days» is written a moment later: a reload before that cuts the write off and the line is back
  await expect.poll(() => readDb(page, 'settings', 'flow.medLaenger').then((r) => !!r?.value?.until)).toBe(true);
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-laenger-hinweis]')).toHaveCount(0); // quiet for 30 days
  expect(errors).toEqual([]);
});

test('the real way: the timer ends, the message holds «Jetzt aufgestanden», a tap adds the seconds since the gong', async ({ page, context }) => {
  const day = addDays(TODAY, -1);
  const at = `${day}T04:45:00.000Z`;
  const prev = sess({ id: 'test_data_lg_prev', day, at, endAt: iso(Date.parse(at) + 600_000) });
  const errors = await open(page, context, { flowLog: [logOf(prev)], flowSessions: [prev] }, '#/flow/act/meditation');
  await page.locator('[data-start]').click();
  await expect(page.locator('dialog.sess[open]')).toBeVisible();
  await page.clock.fastForward(10 * 60_000 + 3_000);
  const toast = page.locator('.ftoast');
  await expect(toast).toContainText('Fertig · 10 min gespeichert');
  await expect(toast.locator('[data-toast-act]')).toContainText('Länger gesessen?');
  await shot(page, 'laenger-0-nach-dem-gong', '[data-toast-act]');
  await page.clock.fastForward(205_000);
  await toast.locator('[data-toast-act-run]').click();
  await expect(page.locator('.ftoast')).toContainText(/\d:\d\d länger gesessen · 1[34] min gespeichert/);
  await shot(page, 'laenger-2-meldung', '.ftoast');
  const list = await page.evaluate(
    () =>
      new Promise((res) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const g = r.result.transaction('flowSessions').objectStore('flowSessions').getAll();
          g.onsuccess = () => res(g.result);
        };
      }),
  );
  const mine = list.find((x) => x.id !== 'test_data_lg_prev');
  expect(mine.gongSec).toBe(600);
  expect(mine.sec - mine.gongSec).toBeGreaterThanOrEqual(200);
  expect(mine.sec - mine.gongSec).toBeLessThan(215);
  expect(errors).toEqual([]);
});

test('patterns: the pulse drop of the sessions you sat on is set against the others (from 3 in each group)', async ({ page, context }) => {
  const list = [0, 1, 2, 3, 4, 5].map((i) => {
    const day = addDays(TODAY, -(i + 1));
    const at = `${day}T04:45:00.000Z`;
    const longer = i < 3;
    const sec = longer ? 780 : 600;
    return sess({ id: `test_data_lg_m${i}`, day, at, endAt: iso(Date.parse(at) + sec * 1000), min: Math.round(sec / 60), sec, ...(longer ? { gongSec: 600 } : {}) });
  });
  // a curve as the server sends it: 72 before the start, falling to `low` during the session
  const curve = (low) => {
    const c = [];
    for (let m = 0.5; m < 28; m += 1) c.push([m, m < 10 ? 72 : m <= 25 ? Math.max(low, 72 - Math.round((m - 10) * 2)) : 62]);
    return { ok: true, curve: c, stepS: 60, avg: 64, max: 74, n: 400, tailS: 180, endMin: 25 };
  };
  const meta = list.map((x, i) => pulsRow(x, curve(i < 3 ? 52 + i : 60 + i), NOW));
  const errors = await open(page, context, { flowLog: list.map(logOf), flowSessions: list, meta, healthDays: [] }, '#/flow/act/meditation/muster');
  const card = page.locator('[data-med-puls-laenger]');
  await expect(card).toBeVisible();
  const bins = card.locator('xpath=following-sibling::ul[1]');
  await expect(bins).toContainText('Nach dem Gong sitzen geblieben');
  await expect(bins).toContainText('Wie geplant');
  await card.scrollIntoViewIfNeeded();
  await shot(page, 'laenger-7-muster', '[data-med-puls-guttut]');
  expect(errors).toEqual([]);
});
