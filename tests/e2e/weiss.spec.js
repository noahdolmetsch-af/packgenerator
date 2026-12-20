// Bereich: Auswerten und Analyse
// Datenfluss (Noah 03.12.2026 «1-5a», Schritt 3): die Seite «Was die App über dich weiss» (Ich › Was die App weiss).
// 40 Tage Fitbit-Werte: «Dein üblicher Bereich» zeigt drei Zeilen mit Herkunft; «Stimmt nicht» nimmt eine Zeile heraus, sie steht danach unten
// und «Zurücknehmen» holt sie zurück; die Antwort bleibt nach dem Neuladen. Ohne Daten steht ein leerer Zustand. Alles erfundene Daten.
import { test, expect } from './clock.js';
import { ready } from './settle.js';
import { day } from './leistung-data.js';

const health = () => {
  const out = [];
  for (let i = 1; i <= 40; i++) {
    const d = day(-i);
    out.push({ date: d, hrvMs: 40 + (i % 10), restingHr: 50 + (i % 5), sleep: { asleepMin: 420 + (i % 4) * 10 } });
  }
  return out;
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
async function open(page, context, withHealth) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.goto('./');
  await ready(page);
  if (withHealth) await seed(page, 'healthDays', health());
  await page.goto('./#/me/weiss');
}

test('Weiss: ueblicher Bereich mit Herkunft, Stimmt nicht nimmt heraus, Zuruecknehmen holt zurueck, bleibt nach dem Neuladen', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page, context, true);
  const group = page.locator('[data-weiss-group="usual"]');
  await expect(group).toBeVisible();
  await expect(group.locator('li')).toHaveCount(3);
  await expect(group).toContainText('Aus 40 Tagen deiner Fitbit-Uhr');
  await group.locator('li').first().locator('[data-weiss-no]').click();
  await expect(group.locator('li')).toHaveCount(2);
  await expect(page.locator('[data-weiss-back]')).toHaveCount(1);
  await page.reload();
  await expect(page.locator('[data-weiss-group="usual"] li')).toHaveCount(2);
  await page.locator('[data-weiss-back]').click();
  await expect(page.locator('[data-weiss-group="usual"] li')).toHaveCount(3);
  expect(errors).toEqual([]);
});

test('Weiss: ohne Daten steht ein leerer Zustand mit dem naechsten Schritt', async ({ page, context }) => {
  await open(page, context, false);
  await expect(page.locator('[data-weiss]')).toContainText('noch nicht genug');
  await expect(page.locator('[data-weiss] a[href="#/me/abfragen"]')).toBeVisible();
});

// Lern-Paket Stufe 1: «Stimmt nicht» bei einem Hebel nimmt ihn auch aus «Deine stärksten Hebel» (die Zeile der Kachel «Heutecheck» liest dieselbe Auswahl, leversOf, im Unit-Test)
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

test('Weiss: ein abgelehnter Hebel fehlt auch in Zusammenhaenge, Zuruecknehmen bringt ihn zurueck', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page, context, false);
  await page.goto('./');
  await seed(page, 'abAnswers', stimmung());
  await seed(page, 'settings', [{ key: 'outdoor', value: challenge() }]);
  await page.goto('./#/me/insights');
  await expect(page.locator('[data-levers] [data-lever]')).toHaveCount(1);
  await expect(page.locator('[data-levers-hidden]')).toHaveCount(0);
  await page.goto('./#/me/weiss');
  const line = page.locator('[data-weiss-line="lever.outdoor"]');
  await expect(line).toBeVisible();
  await line.locator('[data-weiss-no]').click();
  await page.goto('./#/me/insights');
  await expect(page.locator('[data-levers] [data-lever]')).toHaveCount(0);
  await expect(page.locator('[data-levers-hidden]')).toBeVisible();
  await page.goto('./#/me/weiss');
  await page.locator('[data-weiss-wrong] [data-weiss-back]').click();
  await page.goto('./#/me/insights');
  await expect(page.locator('[data-levers] [data-lever]')).toHaveCount(1);
  expect(errors).toEqual([]);
});

// Noah «1-5a» 19.12.2026 (Frage 1a): «Und die Freude?» nach dem Training; ab 5 Antworten je Sportart und zwei Sportarten steht eine Zeile
test('Weiss: die Freude nach dem Training nennt die Sportarten mit der meisten Freude', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page, context, false);
  const rows = [];
  for (let i = 1; i <= 5; i++) {
    rows.push({ id: `91${i}`, name: `Beispielrunde ${i}`, type: 'Ride', kind: 'bike', day: day(-i), time: '17:00', km: 30, movingS: 3600, hist: null, feelWord: 'good', joy: 3 });
    rows.push({ id: `92${i}`, name: `Beispiellauf ${i}`, type: 'Run', kind: 'run', day: day(-i), time: '07:00', km: 8, movingS: 2700, hist: null, feelWord: 'hard', joy: 1 });
  }
  await seed(page, 'activities', rows);
  await page.reload();
  await ready(page);
  const group = page.locator('[data-weiss-group="freude"]');
  await expect(group).toBeVisible();
  await expect(group).toContainText('Was dir am meisten Freude macht');
  await expect(group).toContainText('Am meisten Freude machen dir');
  await expect(group).toContainText('(3 von 3)');
  await expect(group).toContainText('(1 von 3)');
  expect(errors).toEqual([]);
});
