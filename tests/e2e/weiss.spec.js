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
