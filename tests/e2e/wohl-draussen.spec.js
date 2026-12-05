// Bereich: Auswerten und Analyse
// Datenfluss (Noah 03.12.2026 «1-5a», 04.12.2026): «Was mir gut tut» liest die Minuten draussen der Challenge aus der Tageszeile.
// Die Antworten auf «Wie lange draussen?» sagen auf allen Tagen «30 bis 90 Minuten»; die Minuten der Challenge sagen an jedem zweiten Tag
// 120 und an den anderen 10. Der Wohlfühlbereich muss den Minuten folgen («über 90 Min» am besten), nicht den groben Stufen.
// Alles erfundene Daten.
import { test, expect } from './clock.js';
import { viaTab } from './placetab.js';
import { ready } from './settle.js';
import { day } from './leistung-data.js';

const KIND = { 'erreicht.zufrieden': 'scale', 'natur.draussen': 'chips' };
const AREA = (qid) => qid.split('.')[0];

/** 30 Tage: jeder zweite Tag Zufriedenheit 8, die anderen 5; die Frage «draussen» sagt immer «30–90» (m90). */
function answers() {
  const out = [];
  for (let i = 1; i <= 30; i++) {
    const d = day(-i);
    const on = i % 2 === 0;
    const add = (qid, value) => out.push({ id: `wd-${qid}-${d}`, qid, area: AREA(qid), day: d, at: `${d}T20:00`, slot: null, kind: KIND[qid], value, note: null, unit: null, src: 'hand' });
    add('erreicht.zufrieden', on ? 8 : 5);
    add('natur.draussen', 'm90');
  }
  return out;
}

/** Die Challenge ab dem 30. Tag zurück (der Eintrag `outdoor`); Minuten von Hand: 120 an jedem zweiten Tag, 10 an den anderen. */
function challenge() {
  const hand = {};
  for (let i = 1; i <= 30; i++) hand[day(-i)] = [i % 2 === 0 ? 120 : 10];
  return { name: 'Outdoors', goalMin: 90, from: day(-30), until: day(60), hand, stopped: false, closed: false, no: null, remindAt: '16:00' };
}

async function seed(page, table, rows) {
  await page.evaluate(
    ([table, rows]) =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const tx = r.result.transaction([table], 'readwrite');
          for (const x of rows) tx.objectStore(table).put(x);
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => bad(tx.error);
        };
      }),
    [table, rows],
  );
}

test('Was mir gut tut: die Minuten der Challenge sind die Zeit draussen, nicht die groben Stufen der Antwort', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.goto('./');
  await ready(page);
  await seed(page, 'abAnswers', answers());
  await seed(page, 'settings', [{ key: 'outdoor', value: challenge() }]);
  await page.reload();
  await ready(page);
  await viaTab(page, 'analysis', '#/me/wohl');
  const zone = page.locator('[data-wohl-comfort]');
  // nach den Minuten: «über 90 Min» (120) trägt die guten Tage, «bis 30 Min» (10) die anderen; die Stufe «30–90» der Antwort kommt nicht vor
  await expect(zone).toContainText('Zeit draussen: über 90 Min');
  await zone.locator('summary').first().click();
  await expect(zone).toContainText('bis 30 Min');
  await expect(zone).not.toContainText('30–90 Min:');
  expect(errors).toEqual([]);
});
