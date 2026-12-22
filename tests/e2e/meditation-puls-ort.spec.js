// Bereich: Training, Woche und Challenge
// «Einordnung» und «Rekord» des ruhigen Tiefpunkts (Noah «2c» 21.12.2026): on the page of a session one line says where its quiet low point lies among
// your sessions, and one line names a record. German, phone + desktop, fictional data, the clock on Friday 9 October 2026.
import { test, expect } from '@playwright/test';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';
import { pulsRow, pulsOfRow } from '../../src/lib/flow/medpuls.js';

const NOW = new Date(D0);
const curve = (low) => {
  const c = [];
  for (let m = 0.25; m < 28; m += 0.5) c.push([m, m < 10 ? 72 : m <= 25 ? Math.max(low, 72 - Math.round((m - 10) * 2)) : 62]);
  return { curve: c, stepS: 30, avg: 64, max: 74, n: c.length, tailS: 180, endMin: 25 };
};
// twelve sessions, one a day, the newest the deepest (low 50), the others 58 … 62
const LOWS = [50, 58, 59, 60, 61, 62, 58, 59, 60, 61, 62, 58];
const SESS = LOWS.map((low, i) => {
  const day = addDays(TODAY, -(i + 1));
  const at = `${day}T04:45:00.000Z`;
  const s = { id: `fl-s-o${i}`, actId: 'meditation', day, at, endAt: new Date(Date.parse(at) + 15 * 60_000).toISOString(), min: 15, sec: 900, target: 15, art: i % 2 ? 'bodyscan' : 'omahhung', tplId: null, place: null, marks: [], bowl: null, sound: 'bowl' };
  return { ...s, puls: pulsOfRow(pulsRow(s, curve(low), NOW)) };
});

async function open(page, context, hash) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: NOW });
  await page.goto('./#/flow');
  await ready(page);
  await put(page, { flowLog: SESS.map((s) => ({ id: s.id, actId: 'meditation', day: s.day, at: s.at, n: 1, min: 15, via: 'timer' })), flowSessions: SESS });
  await page.goto(`./${hash}`);
  await page.reload();
  await ready(page);
  return errors;
}

test('the newest session: lowest fifth of the sessions and the quietest low point so far', async ({ page, context }) => {
  const errors = await open(page, context, '#/flow/act/meditation/s/fl-s-o0');
  await expect(page.locator('[data-med-puls-platz="deep"]')).toContainText('im tiefsten Fünftel deiner 12 Sitzungen');
  await expect(page.locator('[data-med-puls-rekord="best"]')).toContainText('Dein ruhigster Tiefpunkt bisher');
  expect(errors).toEqual([]);
});

test('an ordinary session: in the middle of the sessions and no record', async ({ page, context }) => {
  const errors = await open(page, context, '#/flow/act/meditation/s/fl-s-o3');
  await expect(page.locator('[data-med-puls-platz="mid"]')).toContainText('mitten in deinen 12 Sitzungen');
  await expect(page.locator('[data-med-puls-rekord]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('patterns: «Dein Tiefpunkt über die Zeit» shows the quiet low point per week with the minutes until calm', async ({ page, context }) => {
  const errors = await open(page, context, '#/flow/act/meditation/muster');
  const card = page.locator('[data-med-puls-verlauf]');
  await expect(card).toContainText('Dein Tiefpunkt über die Zeit');
  await expect(card.locator('[data-line="low"]')).toHaveCount(1);
  await expect(card.locator('[data-line="calm"]')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('«Zeit im Tief»: a number on the page of a session and a list by exercise in the patterns', async ({ page, context }) => {
  const errors = await open(page, context, '#/flow/act/meditation/s/fl-s-o3');
  await expect(page.locator('[data-med-puls-halt]')).toContainText('Zeit im Tief');
  await page.goto('./#/flow/act/meditation/muster');
  const card = page.locator('[data-med-puls-halt]');
  await expect(card).toContainText('Wo die Ruhe am längsten hält');
  await expect(card.locator('li')).toHaveCount(2);
  expect(errors).toEqual([]);
});
