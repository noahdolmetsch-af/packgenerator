// Bereich: Auswerten und Analyse
// Datenfluss (Noah 03.12.2026 «1-5a», Schritt 2): die Zusammenhänge (Ich › Erkenntnisse) kennen die Minuten draussen der Challenge.
// An jedem zweiten Tag 120 Minuten draussen und Stimmung 8, an den anderen 10 Minuten und Stimmung 5: die Seite muss sagen, dass die Stimmung
// an Tagen mit langer Zeit draussen besser war. Ohne Challenge steht diese Zeile nicht da. Alles erfundene Daten.
import { test, expect } from './clock.js';
import { ready } from './settle.js';
import { day } from './leistung-data.js';

const stimmung = () => {
  const out = [];
  for (let i = 1; i <= 30; i++) {
    const d = day(-i);
    out.push({ id: `zd-mood-${d}`, qid: 'spass.stimmung', area: 'spass', day: d, at: `${d}T20:10`, slot: `${d}T20:00`, kind: 'scale', value: i % 2 === 0 ? 8 : 5, note: null, unit: null, src: 'hand' });
  }
  return out;
};
const challenge = () => {
  const hand = {};
  for (let i = 1; i <= 30; i++) hand[day(-i)] = [i % 2 === 0 ? 120 : 10];
  return { name: 'Outdoors', goalMin: 90, from: day(-30), until: day(60), hand, stopped: false, closed: false, no: null, remindAt: '16:00' };
};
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
async function open(page, context, withChallenge) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.goto('./');
  await ready(page);
  await seed(page, 'abAnswers', stimmung());
  if (withChallenge) await seed(page, 'settings', [{ key: 'outdoor', value: challenge() }]);
  await page.goto('./#/me/insights');
}

test('Zusammenhaenge: mit Challenge nennt die Seite die Minuten draussen und die Stimmung', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page, context, true);
  const ins = page.locator('[data-section="insights"] [data-insight="outdoor-mood"]');
  await expect(ins).toBeVisible();
  await expect(ins).toContainText('Min draussen');
  await expect(ins).toContainText('Stimmung');
  expect(errors).toEqual([]);
});

test('Zusammenhaenge: ohne Challenge gibt es keine Zeile zu den Minuten draussen', async ({ page, context }) => {
  await open(page, context, false);
  await expect(page.locator('[data-section="insights"]')).toBeVisible();
  await expect(page.locator('[data-insight="outdoor-mood"]')).toHaveCount(0);
});
