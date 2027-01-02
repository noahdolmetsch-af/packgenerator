// Alltagsweg 7 «Auswerten» (Noah «1-8» 26.11.2026, Plan «Tests auf den neuen App-Stand bringen», Schritt 2, docs/tests.md, Etage 1).
// Bereich: Ganze App
// Ein Weg, wie Noah nachschaut, wie die Woche war: Heute, über die Navigation zu Auswerten, die Antwort des Tages sehen, über die
// Reiter zu Woche und Verlauf, die Zahlen und Diagramme sehen, zurück auf Heute. Jede Seite sagt im Titel, wo man ist.
// Geprüft werden Aussagen («die Woche zeigt ihre Stunden und ihr Diagramm», «der Verlauf zeigt die Kurven»), nicht Lage und Wortlaut.
// Nur erfundene Daten; der Browser läuft in Europe/Zurich, die Uhr steht auf Freitag 9. Oktober 2026, 09:00.
import { test, expect } from '@playwright/test';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { ready } from './settle.js';
import { flowSeeded, putWall } from './wall-fixture.js';

const P = 'test_data_aw_';
const press = (loc, info) => (info.project.name === 'phone' ? loc.tap() : loc.click());

function rows() {
  const healthDays = [];
  for (let i = 0; i < 150; i++) {
    const date = addDays(TODAY, -i);
    healthDays.push({ date, azm: 20, restingHr: 50 + (i % 4), hrvMs: 70 + (i % 9), steps: 9000, sleep: { asleepMin: 400 + (i % 6) * 12, deepMin: 70, remMin: 90, lightMin: 230, awakeMin: 25, start: '23:05', end: '06:55', efficiency: 90 }, spo2: 95, breath: 14, kcal: 2300, kcalActive: 600, hrMax: 150, src: 'google', at: `${date}T08:00:00Z` });
  }
  const act = (id, day, kind, type, km, movingS) => ({
    id: `${P}${id}`, day, time: '07:10', start: `${day}T05:10:00Z`, name: `${P}${id}`, type, kind, km, hm: 300, movingS, elapsedS: movingS + 300, gearId: null,
    hrAvg: 140, hrMax: 165, commute: false, trainer: false, wAvg: null, wMax: null, wDevice: false, spdAvg: null, spdMax: null, cad: 84, hist: { 120: movingS / 2, 150: movingS / 2 },
    tempAvg: 8, wNorm: null, kj: null, effort: 70, line: null, workout: null, prs: 0, achv: 0, elevHigh: null, elevLow: null, kcal: Math.round(movingS / 6),
  });
  const activities = [act('a', addDays(TODAY, -1), 'bike', 'Ride', 40, 7200), act('b', addDays(TODAY, -3), 'bike', 'Ride', 25, 4500), act('c', addDays(TODAY, -9), 'bike', 'Ride', 60, 10800), act('d', addDays(TODAY, -2), 'run', 'Run', 8, 2700)];
  return { healthDays, activities, flowChecks: [{ day: TODAY, sleep: 8, energy: 9, mood: 7 }] };
}

const fits = async (page, where) => {
  const width = page.viewportSize().width;
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(sw, `${where}: Seite ${sw} px breit, Fenster ${width} px`).toBeLessThanOrEqual(width);
};

/** Ein sichtbarer Link zu einer Adresse (am Handy in der Leiste, am Computer in der Seitenleiste). */
const link = (page, hash) => page.locator(`a[href="${hash}"]:visible`).first();

test('Weg Auswerten: Heute, Auswerten, Woche, Verlauf, back to Heute', async ({ page, context }, info) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await context.addInitScript(() => { globalThis.__pgCardsOpen = true; }); // Auswerten › Woche: the cards after the first start as one line (01.12.2026); this spec looks at them
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto('./#/flow');
  await ready(page);
  await put(page, rows());
  await page.goto('./#/');
  await flowSeeded(page);
  await putWall(page);
  await page.reload();
  await ready(page);

  // 1. Von Heute über die Navigation zu Auswerten: der Titel sagt, wo man ist; die Antwort des Tages steht vorn.
  await press(link(page, '#/auswerten'), info);
  await expect(page.locator('h1').first()).toBeVisible();
  await expect(page.locator('[data-page="auswerten-heute"]')).toBeVisible();
  await expect(page.locator('[data-heute-answer]'), 'die Antwort des Tages steht vorn').toBeVisible();
  await fits(page, 'Auswerten');

  // 2. Reiter «Woche»: der Satz mit den Stunden, das Diagramm.
  await press(link(page, '#/auswerten/woche'), info);
  await expect(page.locator('[data-page="auswerten-woche"]')).toBeVisible();
  await expect(page.locator('[data-woche-report] [data-woche-hours]')).toContainText('h');
  await expect(page.locator('[data-woche-chart]')).toBeVisible();
  await fits(page, 'Woche');

  // 3. Reiter «Verlauf»: die Kurven (Ruhepuls, Herzratenvariabilität, Schlaf) und die Jahre zum Wechseln.
  await press(link(page, '#/auswerten/verlauf'), info);
  await expect(page.locator('[data-page="auswerten-verlauf"]')).toBeVisible();
  for (const k of ['hrv', 'rhr', 'sleep']) await expect(page.locator(`[data-verlauf-chart="${k}"]`)).toBeVisible();
  await page.locator('[data-verlauf-mehr] > summary').click(); // «Mehr Muster» (02.01.2027)
  await expect(page.locator('[data-verlauf-years] [data-year="all"]').first()).toBeVisible();
  await fits(page, 'Verlauf');

  // 4. Zurück auf Heute über die Navigation (der Weg zurück ist da, die Zurück-Taste des Browsers ist nicht nötig).
  await press(link(page, '#/'), info);
  await expect(page.locator('[data-section="flow"]')).toBeVisible();

  expect(errors, 'keine Fehler in der Browser-Konsole').toEqual([]);
});
