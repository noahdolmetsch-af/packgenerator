// Bereich: Auswerten und Analyse
// «Mein Fortschritt» (Noah «1a» 21.12.2026): Auswerten › Verlauf › Fortschritt, in German, at 390 px and on a computer. Fiktive Läufe in zwei Jahren;
// die Uhr steht auf Freitag 9. Oktober 2026 (aktiv-fixture.js). SHOTS=<Ordner> speichert Bilder.
import { test, expect } from '@playwright/test';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { flowSeeded } from './wall-fixture.js';
import { ready } from './settle.js';

const SHOTS = process.env.SHOTS || '';
async function shot(page, info, name) {
  if (!SHOTS) return;
  const w = info.project.name === 'phone' ? 390 : 1440;
  await page.evaluate(() => window.scrollTo(0, 0));
  const vp = page.viewportSize();
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.setViewportSize({ width: vp.width, height: Math.max(vp.height, h) });
  await page.screenshot({ path: `${SHOTS}/${name}-${w}.png`, fullPage: true });
  await page.setViewportSize(vp);
}

/** Runs: last year and until June every 3rd/2nd day 40 min at 6:00 per km, from July 45 min at 5:30 per km, a calm pulse. */
function rows() {
  const activities = [];
  const flowLog = [];
  const run = (day, id, km, sec) => {
    activities.push({ id, day, time: '07:00', start: `${day}T05:00:00.000Z`, name: 'Fictional run', type: 'Run', kind: 'run', km, hm: 40, movingS: sec, hrAvg: 140 });
    flowLog.push({ id: `fl-strava-${id}`, actId: 'run', day, at: `${day}T05:00:00.000Z`, n: 1, min: Math.round(sec / 60), via: 'strava', stravaId: id });
  };
  for (let i = 0; i < 280; i += 3) run(addDays('2025-01-01', i), `fx-a${i}`, 6.7, 2400);
  for (let i = 0; i < 280; i += 2) {
    const day = addDays('2026-01-01', i);
    if (day <= TODAY) run(day, `fx-b${i}`, day >= '2026-07-01' ? 8.2 : 6.7, day >= '2026-07-01' ? 2700 : 2400); // from July a little faster at the same pulse
  }
  return { activities, flowLog };
}

test('Mein Fortschritt: Zeilen mit Zahl, Wort und Basis; zu wenig Daten lassen eine Zeile weg', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/auswerten/fortschritt');
  await ready(page);
  await flowSeeded(page);
  // nothing yet: the page says so and leads to the data sources
  await expect(page.locator('[data-fortschritt]')).toContainText('Noch nicht genug zum Vergleichen');
  await put(page, rows());
  await page.reload();
  await ready(page);
  const hours = page.locator('[data-fortschritt-line="hours"]');
  await expect(hours).toBeVisible();
  await expect(hours.locator('[data-fortschritt-word]')).toHaveText('höher');
  await expect(hours).toContainText('gegen');
  const pace = page.locator('[data-fortschritt-line="pace"]');
  await expect(pace.locator('[data-fortschritt-word]')).toHaveText('schneller');
  await expect(pace).toContainText('min/km');
  // no body values were put in: those lines stay away
  await expect(page.locator('[data-fortschritt-line="rhr"]')).toHaveCount(0);
  await expect(page.locator('[data-fortschritt-line="vo2"]')).toHaveCount(0);
  // the page is a chip of Verlauf
  await expect(page.locator('[data-fortschritt-sportjahr]')).toBeVisible();
  await shot(page, info, 'fortschritt');
  expect(errors).toEqual([]);
});
