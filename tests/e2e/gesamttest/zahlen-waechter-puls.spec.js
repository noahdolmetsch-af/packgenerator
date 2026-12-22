// Gesamttest: der Zahlen-Wächter, Teil 3: der Puls-Abfall einer Meditation (Noah «1b 2a 3a 4b 5a» 21.12.2026, Thread «Meditations-Puls speichern und auswerten»).
// Bereich: Ganze App
// Der mittlere Abfall (tiefster Puls unter dem Durchschnitt vor dem Start) steht in den Mustern und im Rückblick und muss dort dieselbe Zahl sein
// wie von Hand gezählt. Alles erfunden: fünf Sitzungen, Puls vor dem Start 72, tiefster 54 bis 58 → Abfälle 18, 17, 16, 15, 14, Mittel 16.
// Der Puls steht in der Sitzung selbst (`puls`), es gibt keinen Abruf bei der Uhr. Läuft nur im Nachtlauf (Ordner gesamttest).
import { test, expect } from '@playwright/test';
import { D0, TODAY, addDays, put } from '../aktiv-fixture.js';
import { ready } from '../settle.js';
import { pulsRow, pulsOfRow } from '../../../src/lib/flow/medpuls.js';
import { zahlenWaechter } from './zahlen-lib.js';

const KNOWN = {};
const { same } = zahlenWaechter(KNOWN);
const NOW = new Date(D0);

const curve = (low) => {
  const c = [];
  for (let m = 0.5; m < 28; m += 1) c.push([m, m < 10 ? 72 : m <= 25 ? Math.max(low, 72 - Math.round((m - 10) * 2)) : 62]);
  return { curve: c, stepS: 60, avg: 64, max: 74, n: c.length, tailS: 180, endMin: 25 };
};
const sessions = [0, 1, 2, 3, 4].map((i) => {
  const day = addDays(TODAY, -(i + 1));
  const at = `${day}T04:45:00.000Z`;
  const s = { id: `zw_puls_${i}`, actId: 'meditation', day, at, endAt: new Date(Date.parse(at) + 15 * 60_000).toISOString(), min: 15, sec: 900, target: 15, art: null, tplId: null, place: null, marks: [], bowl: null, sound: 'bowl' };
  return { ...s, puls: pulsOfRow(pulsRow(s, curve(54 + i), NOW)) };
});

const mittel = (txt) => Number((txt.match(/im Mittel ([\d.,]+) Schläge tiefer/) ?? [])[1]?.replace(',', '.'));

test('Zahlen-Waechter: der mittlere Puls-Abfall ist in den Mustern und im Rückblick gleich', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: NOW });
  await page.goto('./#/flow');
  await ready(page);
  await put(page, { flowLog: sessions.map((s) => ({ id: s.id, actId: 'meditation', day: s.day, at: s.at, n: 1, min: 15, via: 'timer' })), flowSessions: sessions });
  await page.goto('./#/flow/act/meditation/muster');
  await page.reload();
  await ready(page);
  const muster = page.locator('[data-med-puls-auswertung] [data-med-puls-uebersicht]');
  await expect(muster).toContainText('5 Sitzungen mit Puls', { timeout: 20_000 });
  const inMuster = mittel(await muster.innerText());
  await page.goto('./#/flow/act/meditation/rueckblick');
  await ready(page);
  const rueck = page.locator('[data-med-puls-zeitraum]');
  await expect(rueck).toContainText('5 Sitzungen mit Puls', { timeout: 20_000 });
  const inRueckblick = mittel(await rueck.innerText());
  same('puls-abfall-mittel', 'Mittlerer Puls-Abfall (Schläge) von fünf Sitzungen', { 'von Hand (18, 17, 16, 15, 14)': 16, 'Muster › Pulsdaten': inMuster, 'Rückblick › Zeile Puls': inRueckblick });
  expect(errors).toEqual([]);
});
