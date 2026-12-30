// Bereich: Auswerten und Analyse
// «Tür: Was die App über dich weiss» (Noah «1a 2c 3c 4b 5c» 29.12.2026, Idee 3): auf Auswerten › Stand steht unter der Antwort des Tages
// eine Karte mit bis zu fünf gelernten Zeilen und dem Weg zur ganzen Seite. Ohne Daten steht ein leerer Zustand mit dem nächsten Schritt,
// mit nur Uhrwerten ein ruhiger Satz, mit Antworten und Aktivität eine Zeile mit «Neu diese Woche». Alles erfundene Daten.
import { test, expect } from './clock.js';
import { ready } from './settle.js';
import { day } from './leistung-data.js';

const health = () => {
  const out = [];
  for (let i = 1; i <= 40; i++) out.push({ date: day(-i), hrvMs: 40 + (i % 10), restingHr: 50 + (i % 5), sleep: { asleepMin: 420 + (i % 4) * 10 } });
  return out;
};
const stimmung = (n = 30) => {
  const out = [];
  for (let i = 1; i <= n; i++) {
    const d = day(-i);
    out.push({ id: `zd-mood-${d}`, qid: 'spass.stimmung', area: 'spass', day: d, at: `${d}T20:10`, slot: `${d}T20:00`, kind: 'scale', value: i % 2 === 0 ? 8 : 5, note: null, unit: null, src: 'hand' });
  }
  return out;
};
const challenge = (n = 30) => {
  const hand = {};
  for (let i = 1; i <= n; i++) hand[day(-i)] = [i % 2 === 0 ? 120 : 10];
  return { name: 'Outdoors', goalMin: 90, from: day(-n), until: day(60), hand, stopped: false, closed: false, no: null, remindAt: '16:00' };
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
async function open(page, context) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    if (!localStorage.getItem('lang')) localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.goto('./');
  await ready(page);
}

test('Tuer: ohne Daten sagt die Karte, warum, und fuehrt zu Wi gahts', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page, context);
  await seed(page, 'healthDays', health().slice(0, 3));
  await page.goto('./#/auswerten');
  const door = page.locator('[data-weiss-door]');
  await expect(door).toBeVisible();
  await expect(door.locator('[data-weiss-door-leer]')).toContainText('noch nicht genug');
  await expect(door.locator('[data-weiss-door-alle]')).toHaveAttribute('href', '#/me/abfragen');
  expect(errors).toEqual([]);
});

test('Tuer: nur Uhrwerte geben einen ruhigen Satz und den Weg zu allen Zeilen', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page, context);
  await seed(page, 'healthDays', health());
  await page.goto('./#/auswerten');
  const door = page.locator('[data-weiss-door]');
  await expect(door.locator('[data-weiss-door-leer]')).toContainText('Dein Normal');
  await expect(door.locator('[data-weiss-door-alle]')).toContainText('Alle 3 Zeilen');
  await door.locator('[data-weiss-door-alle]').click();
  await expect(page.locator('[data-weiss-group="usual"] li')).toHaveCount(3);
  expect(errors).toEqual([]);
});

// 16 Tage Antworten: heute reichen sie fuer den Hebel (ab 14 Tagen), vor einer Woche waren es erst 9, also ist er neu
test('Tuer: ein neuer Hebel steht in der Tuer mit Neu diese Woche und fehlt nach Stimmt nicht', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page, context);
  await seed(page, 'healthDays', health());
  await seed(page, 'abAnswers', stimmung(16));
  await seed(page, 'settings', [{ key: 'outdoor', value: challenge(16) }]);
  await page.goto('./#/auswerten');
  const line = page.locator('[data-weiss-door] [data-weiss-door-line="lever.outdoor"]');
  await expect(line).toBeVisible();
  await expect(line.locator('[data-weiss-door-neu]')).toHaveText('Neu diese Woche');
  await page.goto('./#/me/weiss');
  await expect(page.locator('[data-weiss-line="lever.outdoor"] [data-weiss-neu]')).toBeVisible();
  await page.locator('[data-weiss-line="lever.outdoor"] [data-weiss-no]').click();
  await page.goto('./#/auswerten');
  await expect(page.locator('[data-weiss-door-line="lever.outdoor"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

// 30 Tage Antworten: der Hebel stand schon vor einer Woche da, er ist nicht neu
test('Tuer: ein Hebel, der schon vor einer Woche da war, traegt kein Neu', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page, context);
  await seed(page, 'healthDays', health());
  await seed(page, 'abAnswers', stimmung(30));
  await seed(page, 'settings', [{ key: 'outdoor', value: challenge(30) }]);
  await page.goto('./#/auswerten');
  await expect(page.locator('[data-weiss-door] [data-weiss-door-line="lever.outdoor"]')).toBeVisible();
  await expect(page.locator('[data-weiss-door-neu]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

// «Lern-Journal» (Noah «5c» 29.12.2026, Idee 9): 70 Tage Antworten: der Hebel zeigte sich schon vor 30 Tagen, vor 60 noch nicht
// (zu wenig Tage), also «seit mindestens einem Monat»; «Teste es 14 Tage» startet den Test, der danach laeuft
test('Journal: ein Hebel sagt, wie lange er haelt, und der Test startet', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page, context);
  await seed(page, 'healthDays', health());
  await seed(page, 'abAnswers', stimmung(70));
  await seed(page, 'settings', [{ key: 'outdoor', value: challenge(70) }]);
  await page.goto('./#/me/weiss');
  const line = page.locator('[data-weiss-line="lever.outdoor"]');
  await expect(line).toBeVisible();
  await expect(line.locator('[data-weiss-hold]')).toHaveAttribute('data-weiss-hold', '30');
  await expect(line.locator('[data-weiss-hold]')).toContainText('mindestens einem Monat');
  await line.locator('[data-try-start]').click();
  await expect(line.locator('[data-try-running]')).toBeVisible();
  await page.reload();
  await expect(page.locator('[data-weiss-line="lever.outdoor"] [data-try-running]')).toBeVisible();
  expect(errors).toEqual([]);
});
