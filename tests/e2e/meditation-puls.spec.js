// Bereich: Training, Woche und Challenge
// «Puls und Meditation» (Noah 13.12.2026): the pulse of the watch around a session made with the timer. One session shows four numbers and the whole course
// as a chart (lowest point marked, the readout follows the mouse); the patterns list every session with its lowest pulse, load the sessions that miss it and
// compare the resting pulse. German, phone + desktop, fictional data, the clock on Friday 9 October 2026 (Zurich is UTC+2 then).
import { test, expect } from '@playwright/test';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';
import { pulsRow } from '../../src/lib/flow/medpuls.js';

const KEY = 'test_data_uk_key';
const NOW = new Date(D0);

// one session per day at 06:45 Zurich (04:45 UTC), 15 minutes
const sess = (i) => {
  const day = addDays(TODAY, -(i + 1));
  const at = `${day}T04:45:00.000Z`;
  return { id: `fl-s-t${i}`, actId: 'meditation', day, at, endAt: new Date(Date.parse(at) + 15 * 60_000).toISOString(), min: 15, sec: 900, target: 15, art: null, tplId: null, place: null, marks: [], bowl: null, sound: 'bowl', endSound: 'bowl' };
};
// a curve as the server sends it: minute 0 = 10 minutes before the start, the session ends at minute 25, three more minutes after
const curve = (low = 56) => {
  const c = [];
  for (let m = 0.5; m < 28; m += 1) c.push([m, m < 10 ? 72 : m <= 25 ? Math.max(low, 72 - Math.round((m - 10) * 2)) : 62]);
  return { ok: true, curve: c, stepS: 60, avg: 64, max: 74, n: 400, tailS: 180, endMin: 25 };
};
const SESS = [0, 1, 2, 3, 4].map(sess);
const kept = (s, low) => pulsRow(s, { ...curve(low), curve: curve(low).curve }, NOW);
const rowsFor = (withPulse) => ({
  flowLog: SESS.map((s) => ({ id: s.id, actId: 'meditation', day: s.day, at: s.at, n: 1, min: 15, via: 'timer' })),
  flowSessions: SESS,
  meta: SESS.filter((_, i) => withPulse.includes(i)).map((s, i) => kept(s, 54 + i)),
  healthDays: Array.from({ length: 30 }, (_, i) => ({ date: addDays(TODAY, -i - 1), restingHr: i % 2 ? 61 : 58, src: 'test' })),
});

async function open(page, context, hash, { withPulse = [0, 1, 2, 3, 4], server = 'ok' } = {}) {
  const asked = [];
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'GET, POST, OPTIONS' };
  await context.route(/packgen-three\.vercel\.app\/api\/google/, async (route) => {
    const req = route.request();
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    const url = new URL(req.url());
    asked.push({ step: url.searchParams.get('step'), start: url.searchParams.get('start'), end: url.searchParams.get('end'), tail: url.searchParams.get('tail') });
    if (server === 'down') return route.abort();
    return route.fulfill({ status: 200, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify(curve(55)) });
  });
  await context.addInitScript((key) => {
    localStorage.setItem('lang', 'de');
    localStorage.setItem('pg.strava.key', key);
  }, KEY);
  await page.clock.install({ time: NOW });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow');
  await ready(page);
  await put(page, rowsFor(withPulse));
  // load the stored data first, then go to the page: a reload on top of a page that already asked the watch would count its unfinished ask too (slow network)
  await page.reload();
  await ready(page);
  await page.goto(`./${hash}`);
  await ready(page);
  return { asked, errors };
}

test('one session: four numbers, the whole course to point at, the lowest point marked, kept on the device', async ({ page, context }) => {
  const { asked, errors } = await open(page, context, `#/flow/act/meditation/s/${SESS[0].id}`);
  const card = page.locator('[data-med-puls]');
  await expect(card.locator('[data-med-puls-zahlen]')).toContainText('Vor dem Start');
  await expect(card.locator('[data-med-puls-tiefster]')).toContainText('54');
  await expect(card.locator('[data-med-puls-satz]')).toContainText('Schläge unter dem Durchschnitt');
  await expect(card.locator('[data-puls-tiefster]')).toBeVisible();
  await expect(card.locator('path.ln')).toBeVisible();
  const plot = card.locator('.plot');
  await plot.scrollIntoViewIfNeeded();
  const box = await plot.boundingBox();
  const touch = test.info().project.name === 'phone'; // a phone has no mouse: a tap picks the point
  const at = (f) => (touch ? plot.tap({ position: { x: box.width * f, y: box.height / 2 } }) : page.mouse.move(box.x + box.width * f, box.y + box.height / 2));
  await at(0.5);
  await expect(card.locator('[data-letzte-wert]')).toContainText('Puls');
  await at(0.05);
  await expect(card.locator('[data-letzte-wert]')).toContainText('min vor dem Start');
  expect(asked).toHaveLength(0); // the pulse of this session was kept: nobody is asked
  expect(errors).toEqual([]);
});

test('one session without a kept pulse: the server is asked once for 10 minutes before to 3 minutes after, and the answer is kept', async ({ page, context }) => {
  const { asked, errors } = await open(page, context, `#/flow/act/meditation/s/${SESS[2].id}`, { withPulse: [] });
  await expect(page.locator('[data-med-puls] [data-med-puls-zahlen]')).toContainText('55');
  expect(asked).toHaveLength(1);
  expect(asked[0]).toMatchObject({ step: 'hr-curve', start: `${SESS[2].day}T04:35:00.000Z`, end: `${SESS[2].day}T05:00:00.000Z`, tail: '180' });
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-med-puls] [data-med-puls-zahlen]')).toContainText('55');
  expect(asked).toHaveLength(1);
  expect(errors).toEqual([]);
});

test('one session: without a connection the card says so and offers «Nochmals»', async ({ page, context }) => {
  await open(page, context, `#/flow/act/meditation/s/${SESS[2].id}`, { withPulse: [], server: 'down' });
  await expect(page.locator('[data-med-puls-fehler]')).toContainText('Gerade keine Verbindung');
  await expect(page.locator('[data-med-puls-again]')).toBeVisible();
});

test('patterns: the sessions without pulse are added on their own (21.12.2026), every session with its pulse, the resting pulse is compared', async ({ page, context }) => {
  const { asked, errors } = await open(page, context, '#/flow/act/meditation/muster', { withPulse: [0, 1, 2] });
  const box = page.locator('[data-med-puls-auswertung]');
  await expect(box.locator('[data-med-puls-uebersicht]')).toContainText('5 Sitzungen mit Puls');
  await expect(box.locator('[data-med-puls-fehlt]')).toHaveCount(0);
  await expect(box.locator('[data-med-puls-wann]')).toBeVisible();
  await expect(box.locator('[data-ruhe-gleich]')).toContainText('Ø');
  expect(asked).toHaveLength(2);
  await box.getByRole('button', { name: 'Als Tabelle' }).click();
  await expect(box.locator('table tbody tr')).toHaveCount(5);
  expect(errors).toEqual([]);
});

test('patterns: when the watch cannot be reached the sessions without pulse wait, and one tap asks again', async ({ page, context }) => {
  const { errors } = await open(page, context, '#/flow/act/meditation/muster', { withPulse: [0, 1, 2], server: 'down' });
  const box = page.locator('[data-med-puls-auswertung]');
  await expect(box.locator('[data-med-puls-uebersicht]')).toContainText('3 Sitzungen mit Puls');
  await expect(box.locator('[data-med-puls-fehlt]')).toContainText('2 Sitzungen');
  expect(errors).toEqual([]);
});

test('the log: the pulse stands behind each session («Puls 72 → 54»), the order can follow it, the menu of a row deletes with Undo', async ({ page, context }) => {
  const { errors } = await open(page, context, '#/flow/act/meditation/log?view=list', { withPulse: [0, 1, 2], server: 'down' });
  const rows = page.locator('[data-session]');
  await expect(rows).toHaveCount(5);
  await expect(rows.first()).toContainText('Puls 72 → 54');
  await page.locator('[data-sort]').selectOption('low');
  await expect(rows.first()).toContainText('Puls 72 → 54');
  await expect(rows.last()).not.toContainText('Puls 72');
  // the menu of the first row: «Löschen» is gone at once, «Rückgängig» brings it back
  await page.getByRole('button', { name: /Mehr zu/ }).first().click();
  await page.getByRole('menuitem', { name: /Löschen/ }).click();
  await expect(rows).toHaveCount(4);
  await page.getByRole('button', { name: 'Rückgängig' }).click();
  await expect(rows).toHaveCount(5);
  expect(errors).toEqual([]);
});

test('the end screen: «Diese Sitzung löschen» removes the session at once, with Undo', async ({ page, context }) => {
  const { errors } = await open(page, context, `#/flow/act/meditation/done/${SESS[0].id}`);
  await page.locator('[data-delete-session]').click();
  await expect(page.getByText('Sitzung gelöscht')).toBeVisible();
  await page.goto('./#/flow/act/meditation/log?view=list');
  await expect(page.locator('[data-session]')).toHaveCount(4);
  expect(errors).toEqual([]);
});
