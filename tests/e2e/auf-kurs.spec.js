// «Auf Kurs?» (Noah 29.11.2026 «1-5a», «2b»): the quiet line under a goal. Draussen (today can still be reached, the forecast),
// Bereich: Training, Woche und Challenge
// the hours goal of the week (what is missing until Sunday), the municipalities (a forecast from your own pace, no verdict).
// German, phone + desktop, fictional data only, the clock fixed (Wednesday 2 Dec 2026, Europe/Zurich). SHOTS=<folder> saves pictures.
import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { ready } from './settle.js';

const SHOTS = process.env.SHOTS ?? null;
const shot = async (page, info, name) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await page.evaluate(() => document.fonts.ready); // wait for the state, not for time
  await page.screenshot({ path: `${SHOTS}/${name}-${info.project.name === 'phone' ? 390 : 1440}.png` });
};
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
const walk = (i, day, min) => ['activities', { id: `test_data_ak_walk${i}`, day, kind: 'hike', type: 'Walk', name: 'Test walk', movingS: min * 60, km: 5, hm: 0, hist: null }];
const ride = (i, day, min) => ['activities', { id: `test_data_ak_ride${i}`, day, kind: 'bike', type: 'Ride', name: 'Test ride', movingS: min * 60, km: 30, hm: 200, hist: null }];
const outdoor = ['settings', { key: 'outdoor', value: { name: 'Outdoors', goalMin: 90, from: '2026-11-22', until: '2026-12-31', hand: {}, stopped: false, closed: false, no: null } }];
// 9 days reached, 1 missed (25 Nov), today (2 Dec) at 55 of 90
const OUT_ROWS = [outdoor, ...[['2026-11-22', 120], ['2026-11-23', 95], ['2026-11-24', 100], ['2026-11-25', 40], ['2026-11-26', 110], ['2026-11-27', 95], ['2026-11-28', 200], ['2026-11-29', 150], ['2026-11-30', 92], ['2026-12-01', 100], ['2026-12-02', 55]].map(([d, m], i) => walk(i, d, m))];

// the same days with the 25 Nov reached: the forecast reaches all 40 days (Noah «Weiter» 06.12.2026: «On course» only then)
const OUT_ALL = OUT_ROWS.map((r) => (r[1].id === 'test_data_ak_walk3' ? walk(3, '2026-11-25', 100) : r));

async function start(page, context, iso) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.setFixedTime(new Date(iso));
  await page.goto('./');
  await ready(page);
}

// On Aktiv the challenge card keeps its look back and the reminder behind one closed line (Noah «1-5a» 29.12.2026, Impeccable Aktiv F1): open it first
const openFold = async (page) => {
  await page.locator('[data-outdoor-card]').waitFor({ timeout: 20000 });
  await page.evaluate(() => document.querySelectorAll('[data-outdoor-fold]').forEach((d) => { d.open = true; }));
};

test('Draussen says on course when the forecast reaches all days, with the forecast, and a little behind when the rest no longer fits the day', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, '2026-12-02T17:00:00+01:00');
  await put(page, OUT_ALL);
  await page.goto('./#/flow');
  await page.reload();
  await ready(page);
  await openFold(page);
  const kz = page.locator('[data-outdoor-card] [data-outdoor-kurs]');
  await expect(kz).toBeVisible({ timeout: 20000 });
  await expect(kz).toHaveAttribute('data-kurs', 'ok');
  await expect(kz).toContainText('Auf Kurs');
  await expect(kz).toContainText('Heute fehlen noch 35 min.');
  await expect(kz).toContainText('etwa 40 von 40 Tagen'); // 10 of 10 decided days, carried over the 40 days
  await expect(kz).not.toContainText('verpasst');
  await shot(page, info, 'AK1-draussen');
  expect(errors).toEqual([]);
  // 23:40: 35 minutes no longer fit into the day
  await page.clock.setFixedTime(new Date('2026-12-02T23:40:00+01:00'));
  await page.reload();
  await ready(page);
  await openFold(page);
  await expect(page.locator('[data-outdoor-card] [data-outdoor-kurs]')).toHaveAttribute('data-kurs', 'behind', { timeout: 20000 });
  await expect(page.locator('[data-outdoor-card] [data-outdoor-kurs]')).toContainText('Etwas im Rückstand');
});

test('Draussen says a little behind, calmly, when the forecast falls short, even early in the day', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, '2026-12-02T10:00:00+01:00');
  await put(page, OUT_ROWS);
  await page.goto('./#/flow');
  await page.reload();
  await ready(page);
  await openFold(page);
  const kz = page.locator('[data-outdoor-card] [data-outdoor-kurs]');
  await expect(kz).toBeVisible({ timeout: 20000 });
  await expect(kz).toHaveAttribute('data-kurs', 'behind');
  await expect(kz).toContainText('Etwas im Rückstand');
  await expect(kz).not.toContainText('Auf Kurs');
  await expect(kz).toContainText('Heute fehlen noch 35 min. Jeder Tag, der zählt, hilft.');
  await expect(kz).toContainText('etwa 36 von 40 Tagen'); // 9 of 10 decided days, carried over the 40 days
  await shot(page, info, 'AK1b-draussen-dahinter');
  expect(errors).toEqual([]);
});

test('Draussen: a reached day says so, without a number that is missing', async ({ page, context }) => {
  await start(page, context, '2026-12-02T17:00:00+01:00');
  await put(page, [...OUT_ROWS, walk(99, '2026-12-02', 60)]);
  await page.goto('./#/flow');
  await page.reload();
  await ready(page);
  await openFold(page);
  const kz = page.locator('[data-outdoor-card] [data-outdoor-kurs]');
  await expect(kz).toHaveAttribute('data-kurs', 'done', { timeout: 20000 });
  await expect(kz).toContainText('Heute ist geschafft.');
});

test('the hours goal of the week says what is missing until Sunday and what the plan still holds', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, '2026-12-02T17:00:00+01:00');
  await page.goto('./#/flow/wochenplan');
  await ready(page);
  await page.locator('[data-wochenplan] [data-empty] button').first().click(); // a weekly plan of 15 h
  await expect(page.locator('[data-wp-hvalue]')).toHaveText('15 h');
  await put(page, [ride(1, '2026-11-30', 100), ride(2, '2026-12-01', 75)]);
  await page.goto('./#/flow/training');
  await page.reload();
  await ready(page);
  const kz = page.locator('[data-week-kurs]');
  await expect(kz).toBeVisible({ timeout: 20000 });
  await expect(kz).toContainText(/Dir fehlen noch (\d+ h( \d\d)?|\d+ min) bis Sonntag\. Im Plan stehen noch (\d+ h( \d\d)?|\d+ min)\./);
  expect(['ok', 'behind']).toContain(await kz.getAttribute('data-kurs'));
  await shot(page, info, 'AK2-woche');
  expect(errors).toEqual([]);
});

test('Neuland: the municipalities show a forecast from your pace, without a date and without a verdict', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, '2026-12-02T12:00:00+01:00');
  // one long ride from Basel to Chur in the last year: many municipalities at once
  const line = Array.from({ length: 60 }, (_, i) => [47.55 - (0.7 * i) / 59, 7.59 + (1.94 * i) / 59]);
  await put(page, [['trips', { id: 'test_data_ak_trip', title: 'test_data_ak_ Basel Chur', domain: 'bikepacking', startDate: '2026-10-10', days: 1, status: 'done', entries: [], route: { name: 'test_data_ak_ Basel Chur', km: 200, line } }]]);
  await page.goto('./#/neuland');
  await page.reload();
  await ready(page);
  const card = page.locator('[data-gemeinden-ziel]');
  await expect(card).toBeVisible({ timeout: 30000 });
  const kz = card.locator('[data-gz-kurs]');
  await expect(kz).toBeVisible({ timeout: 30000 });
  await expect(kz).toHaveAttribute('data-kurs', 'plain'); // no verdict word
  await expect(kz).toContainText('Mit deinem Tempo von');
  await expect(kz).toContainText('in den letzten 12 Monaten');
  await expect(kz).not.toContainText('Auf Kurs');
  await expect(kz).not.toContainText('Etwas im Rückstand');
  await shot(page, info, 'AK3-neuland');
  expect(errors).toEqual([]);
});

test('Aufholplan: a week that is a little behind offers a plan, one tap writes it, Undo takes it all back', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, '2026-12-04T15:00:00+01:00'); // Friday
  await put(page, [
    ['settings', { key: 'training.goal', value: { name: '', hours: 6, base: 80, until: '' } }],
    ['settings', { key: 'training.plan', value: { sessions: [{ id: 'test_data_ak_miss', day: '2026-12-02', kind: 'bike', name: 'Test Runde', mins: 60, zone: 2 }] } }],
    ride(1, '2026-11-30', 100),
    ride(2, '2026-12-01', 75),
  ]);
  await page.goto('./#/flow/training');
  await page.reload();
  await ready(page);
  const kz = page.locator('[data-week-kurs]');
  await expect(kz).toHaveAttribute('data-kurs', 'behind', { timeout: 20000 });
  await expect(kz).toContainText('Etwas im Rückstand');
  await expect(page.locator('[data-catchup]')).toHaveCount(0); // only an offer: closed until asked
  await shot(page, info, 'AK4-aufhol-zu');
  await kz.getByRole('button', { name: 'Aufholplan ansehen' }).click();
  const card = page.locator('[data-catchup]');
  await expect(card).toBeVisible();
  await expect(card.locator('[data-catchup-move="test_data_ak_miss"]')).toContainText('Test Runde'); // the existing session moves
  await expect(card.locator('[data-catchup-add]').first()).toContainText('Lockere Einheit'); // and new light ones fill the rest
  await expect(card).not.toContainText('verpasst');
  await shot(page, info, 'AK5-aufhol-offen');
  const before = await page.evaluate(() => new Promise((ok) => { const r = indexedDB.open('pack-generator'); r.onsuccess = () => { const q = r.result.transaction('settings').objectStore('settings').get('training.plan'); q.onsuccess = () => (r.result.close(), ok(JSON.stringify(q.result?.value?.sessions?.length ?? 0))); }; }));
  await card.locator('[data-catchup-apply]').click();
  await expect(card).toHaveCount(0);
  const written = await page.evaluate(() => new Promise((ok) => { const r = indexedDB.open('pack-generator'); r.onsuccess = () => { const q = r.result.transaction('settings').objectStore('settings').get('training.plan'); q.onsuccess = () => (r.result.close(), ok(q.result?.value?.sessions ?? [])); }; }));
  expect(written.length).toBeGreaterThan(Number(before)); // new light sessions in the plan
  expect(written.find((s) => s.id === 'test_data_ak_miss').day >= '2026-12-04').toBe(true); // the missed one moved to today or later
  expect(written.filter((s) => s.id.startsWith('catchup-')).every((s) => s.zone === 2 && s.time)).toBe(true);
  await page.getByRole('button', { name: 'Rückgängig' }).click();
  await expect.poll(() => page.evaluate(() => new Promise((ok) => { const r = indexedDB.open('pack-generator'); r.onsuccess = () => { const q = r.result.transaction('settings').objectStore('settings').get('training.plan'); q.onsuccess = () => (r.result.close(), ok(q.result?.value?.sessions?.length ?? 0)); }; })), { timeout: 10000 }).toBe(Number(before));
  expect(errors).toEqual([]);
});

test('Ziel erreicht: the hours goal of the week and a challenge that is through say it quietly and offer the next goal', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, '2026-12-02T17:00:00+01:00');
  await put(page, [['settings', { key: 'training.goal', value: { name: '', hours: 2, base: 80, until: '' } }], ride(1, '2026-11-30', 100), ride(2, '2026-12-01', 75)]);
  await page.goto('./#/flow/training');
  await page.reload();
  await ready(page);
  const card = page.locator('[data-ziel-erreicht="week"]');
  await expect(card).toBeVisible({ timeout: 20000 });
  await expect(card).toContainText('Ziel erreicht');
  await expect(card).toHaveAttribute('data-kurs', 'done');
  await expect(page.locator('[data-catchup]')).toHaveCount(0);
  await shot(page, info, 'AK6-ziel-erreicht-woche');
  await card.getByRole('button', { name: 'Nächstes Ziel setzen' }).click();
  await expect(page.locator('[data-goal-hours]')).toBeVisible(); // the goal form opens
  // a challenge that ran 22 Nov to 1 Dec and is over, every day counted
  const days = Array.from({ length: 10 }, (_, i) => `2026-11-${22 + i}`.replace('2026-11-31', '2026-12-01').replace('2026-11-32', '2026-12-02')).slice(0, 10);
  await put(page, [['settings', { key: 'outdoor', value: { name: 'Outdoors', goalMin: 90, from: '2026-11-22', until: '2026-12-01', hand: {}, stopped: false, closed: false, no: null } }], ...days.slice(0, 10).map((d, i) => walk(50 + i, d, 120))]);
  await page.goto('./#/flow');
  await page.reload();
  await ready(page);
  // «Vorbei» is one line since 01.01.2027 (Noah «1a»): the word says «Ziel erreicht» when every day counted; the look back offers the next goal
  const ziel = page.locator('[data-outdoor-over-line]');
  await expect(ziel).toBeVisible({ timeout: 20000 });
  await expect(ziel).toContainText('Ziel erreicht');
  await expect(ziel).toContainText('Draussen'); // the stored name «Outdoors» is the app's own name: it shows in the language of the app (OutdoorCard, since the Zeitsprung repair)
  await expect(ziel).not.toContainText('verpasst');
  await shot(page, info, 'AK7-ziel-erreicht-draussen');
  await expect(ziel.getByRole('button', { name: 'Dein Draussen-Jahr' })).toBeVisible();
  // one day short: no verdict, the same quiet card
  await put(page, [['activities', { id: 'test_data_ak_walk52', day: '2026-11-24', kind: 'hike', type: 'Walk', name: 'Test walk', movingS: 600, km: 1, hm: 0, hist: null }]]);
  await page.reload();
  await ready(page);
  await expect(ziel).toContainText('vorbei', { timeout: 20000 });
  await expect(ziel).not.toContainText('Ziel erreicht');
  expect(errors).toEqual([]);
});
