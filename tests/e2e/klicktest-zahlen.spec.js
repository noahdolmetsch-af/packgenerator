// Bereich: Auswerten und Analyse
// Klicktest Auswerten live (Noah 21.12.2026 «alle reparaturen und vorschläge»): A6 keine Lauf-Karte auf der Velo-Seite, A7 Einheit über 12 Stunden,
// A8 kein «Im Mittel» unter vier Wochen. Fiktive Daten; die Uhr steht auf Freitag 9. Oktober 2026, 09:00 (aktiv-fixture.js).
// SHOTS=<Ordner> speichert Bilder (Handy 390 / Computer 1440).
import { test, expect } from '@playwright/test';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { flowSeeded } from './wall-fixture.js';
import { ready } from './settle.js';

const SHOTS = process.env.SHOTS || '';
async function shot(page, info, name, loc) {
  if (!SHOTS) return;
  const w = info.project.name === 'phone' ? 390 : 1440;
  if (loc) await loc.evaluate((e) => e.style.setProperty('outline', '3px solid #e8590c', 'important'));
  await page.evaluate(() => window.scrollTo(0, 0));
  const vp = page.viewportSize();
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.setViewportSize({ width: vp.width, height: Math.max(vp.height, h) });
  await page.screenshot({ path: `${SHOTS}/${name}-${w}.png`, fullPage: true });
  await page.setViewportSize(vp);
}
async function start(page, context, hash) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  await page.goto(hash);
  await ready(page);
  await flowSeeded(page);
}

/** Fictional rides with a calm pulse: the pace card (min/km) must not show for them. */
function rides(kind, type) {
  const activities = [];
  const flowLog = [];
  ['2025-02-03', '2025-03-03', '2025-04-03', '2025-08-03', '2025-09-03', '2025-10-03', '2026-02-03', '2026-03-03', '2026-04-03'].forEach((day, i) => {
    const id = `fx-${kind}${i}`;
    activities.push({ id, day, time: '07:00', start: `${day}T05:00:00.000Z`, name: 'Fictional', type, kind, km: 30, hm: 200, movingS: 3600, hrAvg: 140 });
    flowLog.push({ id: `fl-strava-${id}`, actId: kind === 'bike' ? 'bike' : 'run', day, at: `${day}T05:00:00.000Z`, n: 1, min: 60, via: 'strava', stravaId: id });
  });
  return { activities, flowLog };
}

test('Velo-Seite: keine Lauf-Karte «Tempo bei ruhigem Puls», die Lauf-Seite hat sie', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, './#/auswerten/sportjahr/bike');
  await put(page, rides('bike', 'Ride'));
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-sv-pace]')).toHaveCount(0); // before the repair the rides at a calm pulse made a running card here (3 half years)
  await put(page, rides('run', 'Run'));
  await page.goto('./#/auswerten/sportjahr/run');
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-sv-pace] li').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('Haken und Rhythmus: eine Fahrt über mehrere Tage ist nie «Minuten an einem Tag»', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, './#/auswerten/sportjahr');
  const day = addDays(TODAY, -20);
  await put(page, { flowLog: [{ id: 'fx-lang', actId: 'bike', day, at: `${day}T05:00:00.000Z`, n: 1, min: 1786 }, { id: 'fx-kurz', actId: 'bike', day: addDays(day, 2), at: `${addDays(day, 2)}T05:00:00.000Z`, n: 1, min: 95 }] });
  await page.reload();
  await ready(page);
  await page.locator('[data-period-bar] [data-key="all"]').click();
  const best = page.locator('[data-best="minDay"]');
  await expect(best).toContainText('95 min');
  await expect(best).not.toContainText('1');
  const note = page.locator('[data-best-long]');
  await expect(note).toBeVisible();
  await expect(note).toContainText('über 12 Stunden');
  await shot(page, info, 'minuten-pro-tag', page.locator('[data-best-long]'));
  expect(errors).toEqual([]);
});

/** Fictional units of one sport (a run every 3rd day over 6 months, 2 of the 3 weekdays favoured) */
function laeufe() {
  const activities = [];
  const flowLog = [];
  for (let i = 0; i < 180; i += 3) {
    const day = addDays(TODAY, -i);
    const id = `fx-r${i}`;
    activities.push({ id, day, time: '07:00', start: `${day}T05:00:00.000Z`, name: 'Fictional', type: 'Run', kind: 'run', km: 8, hm: 40, movingS: 2700, hrAvg: 150 });
    flowLog.push({ id: `fl-strava-${id}`, actId: 'run', day, at: `${day}T05:00:00.000Z`, n: 1, min: 45, via: 'strava', stravaId: id });
  }
  return { activities, flowLog };
}

test('Sportart-Seite: öffnet auf dem Jahr, übernimmt den Zeitraum aus dem Sportjahr und zeigt den Rhythmus', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context, './#/auswerten/sportjahr/run');
  await put(page, laeufe());
  await page.reload();
  await ready(page);
  // nobody chose yet: the year, not a week (on a Monday a week is one day)
  await expect(page.locator('[data-sr-chart] h2')).toHaveText('Stunden pro Monat');
  const rh = page.locator('[data-sr-rhythm]');
  await expect(rh).toBeVisible();
  await expect(rh.locator('[data-rh-perweek]')).toHaveText(/^2[,.]\d$|^2$/);
  await expect(rh.locator('[data-rh-gap]')).toContainText('3 Tage');
  await expect(rh.locator('[data-rh-days] .wd-c')).toHaveCount(7);
  await shot(page, info, 'sportart-rhythmus', rh);
  // the period chosen in the Sports year comes along
  await page.evaluate(() => localStorage.setItem('pg.period.sportjahr', JSON.stringify({ mode: 'month' })));
  await page.reload();
  await ready(page);
  await expect(page.locator('[data-sr-chart] h2')).toHaveText('Stunden pro Tag');
  expect(errors).toEqual([]);
});
