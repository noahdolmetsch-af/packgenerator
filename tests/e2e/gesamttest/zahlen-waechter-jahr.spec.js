// Gesamttest: der Zahlen-Wächter, Teil 4: «Mein Jahr 2026» (Noah «1-5a» 01.01.2027, Thread «Mein Jahr 2026 bauen»).
// Bereich: Ganze App
// Zwei Familien, dieselben erfundenen Daten, Erwartung von Hand gezählt:
//   - Velo-Kilometer des Jahres: «Mein Jahr» und das Jahresziel «Velo-km» in Aktiv › Ziele (Strava-Fahrten 2026: 160+110+95+320+340+1450+380+6+280+130+25+45 = 3341 km).
//   - Gipfelbuch des Jahres: der Block «Gipfelbuch 2026» in «Mein Jahr» und die Zahlenzeile der Gipfelbuch-Seite
//     (3 Orte, 2 neu, höchster Punkt 2940 m, 3950 Hm: 1000 + 1300 + 700 + 950).
// Die Uhr steht im Dezember 2026, damit beide Orte dasselbe Jahr zeigen. Läuft nur im Nachtlauf (Ordner gesamttest).
import { test, expect } from '@playwright/test';
import { put } from '../aktiv-fixture.js';
import { flowSeeded } from '../wall-fixture.js';
import { ready } from '../settle.js';
import { zahlenWaechter } from './zahlen-lib.js';

const KNOWN = {};
const { same } = zahlenWaechter(KNOWN);
const NOW = '2026-12-20T10:00:00+01:00';
const MONTHS = [160, 110, 95, 320, 340, 1450, 380, 6, 280, 130, 25, 45];
const digits = (s) => Number(String(s ?? '').replace(/\D/g, ''));

const activities = MONTHS.map((km, i) => {
  const day = `2026-${String(i + 1).padStart(2, '0')}-12`;
  return { id: `zw_jahr_${i}`, day, time: '09:00', start: `${day}T07:00:00.000Z`, name: `zw_jahr_${i}`, type: 'Ride', kind: 'bike', km, hm: km * 17, movingS: km * 200, hrAvg: 140 };
});

// das Gipfelbuch von Hand als Zeile (die App-Bausteine lassen sich in Node nicht laden): drei Orte, vier Besuche
const place = (id, name, sport, ele, lat) => ({ id, name, sport, ele, lat, lon: 8.4, label: '', note: '', createdAt: '2025-08-10T10:00:00.000Z' });
const visit = (id, placeId, day, hm) => ({ id, placeId, day, ref: 'hand', hm });
const book = {
  places: [place('zw_p1', 'Testpass Nord', 'bike', 2100, 46.5), place('zw_p2', 'Piz Fiktiv', 'ski', 2940, 46.6), place('zw_p3', 'Col Test', 'bike', 1800, 46.7)],
  visits: [visit('zw_v0', 'zw_p1', '2025-08-10', 900), visit('zw_v1', 'zw_p1', '2026-06-14', 1000), visit('zw_v2', 'zw_p2', '2026-08-02', 1300), visit('zw_v3', 'zw_p3', '2026-08-20', 700), visit('zw_v4', 'zw_p1', '2026-08-30', 950)],
  dismissed: [],
};
const GB_KEY = 'gipfelbuch';

test('Zahlen-Waechter: Mein Jahr zaehlt Velo-Kilometer und Gipfelbuch wie die Orte, an denen sie sonst stehen', async ({ page, context }) => {
  test.setTimeout(240_000);
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(NOW) });
  await page.goto('./#/flow/jahr');
  await ready(page);
  await flowSeeded(page);
  await put(page, { activities, settings: [{ key: 'yearGoals', value: { km: { on: true, of: 5000 } } }, { key: GB_KEY, value: book }] });
  await page.reload();
  await ready(page);

  // ---- Mein Jahr
  const hero = page.locator('[data-jahr-zahlen]');
  await expect(hero).toContainText('3’341');
  const heroKm = digits((await hero.innerText()).match(/([\d’'.]+)\s*km/)?.[1]);
  const gj = page.locator('[data-gipfeljahr]');
  await expect(gj).toBeVisible();
  const blockHm = digits(await gj.locator('[data-gj-hm] dd').innerText());
  const blockFresh = digits(await gj.locator('[data-gj-fresh] dd').innerText());
  const blockTop = digits(await gj.locator('[data-gj-top] dd .num').innerText());

  // ---- Aktiv › Ziele
  await page.goto('./#/flow/sports');
  await ready(page);
  const row = page.locator('[data-goal="km"]');
  await expect(row).toContainText(/3.341\s*km\s+von 5.000/, { timeout: 20_000 });
  const goalKm = digits((await row.innerText()).match(/([\d’'.]+)\s*km\s+von/)?.[1]);

  // ---- Gipfelbuch
  await page.goto('./#/flow/gipfelbuch');
  await ready(page);
  const tiles = page.locator('[data-core-line] > div');
  await expect(tiles).toHaveCount(3);
  const coreFresh = digits((await tiles.nth(0).locator('small').innerText()).match(/(\d+)\s*neu/)?.[1]);
  const coreTop = digits(await tiles.nth(1).locator('b').innerText());
  const coreHm = digits(await tiles.nth(2).locator('b').innerText());

  same('jahr-km', 'Velo-Kilometer 2026', { 'von Hand': 3341, 'Mein Jahr': heroKm, 'Aktiv › Ziele Velo-km': goalKm });
  same('jahr-gipfel-neu', 'Neue Orte 2026', { 'von Hand': 2, 'Block in Mein Jahr': blockFresh, 'Gipfelbuch': coreFresh });
  same('jahr-gipfel-hoechster', 'Höchster Punkt 2026 (m)', { 'von Hand': 2940, 'Block in Mein Jahr': blockTop, 'Gipfelbuch': coreTop });
  same('jahr-gipfel-hm', 'Höhenmeter im Gipfelbuch 2026', { 'von Hand': 3950, 'Block in Mein Jahr': blockHm, 'Gipfelbuch': coreHm });
});
