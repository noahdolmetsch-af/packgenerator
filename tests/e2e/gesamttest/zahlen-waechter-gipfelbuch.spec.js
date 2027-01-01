// Gesamttest: der Zahlen-Wächter, Teil 4: das Gipfelbuch (Noah «alles umsetzen» 01.01.2027, Impeccable-Test Gipfelbuch, Vorschlag 4).
// Bereich: Ganze App
// Dieselben Zahlen stehen an mehreren Orten des Gipfelbuchs und müssen dort gleich sein wie von Hand gezählt: die neuen Orte des Vorjahrs (Kachel,
// Album, Liste), die Temperatur eines Besuchs (Karte und Ortsseite: das Wetter des Ortes, nicht der Wert des Velocomputers) und die Orte ohne
// Position (Kopf und Zeile der Gipfel-Karte). Alles erfunden (Namen mit «zw»), Jahre relativ zu heute (nur Vorjahr und davor, so stimmt es
// auch im Januar). Läuft nur im Nachtlauf (Ordner gesamttest).
import { test, expect } from '@playwright/test';
import { ready } from '../settle.js';
import { day } from './lib.js';
import { zahlenWaechter } from './zahlen-lib.js';

const KNOWN = {};
const { same } = zahlenWaechter(KNOWN);

const Y = Number(day().slice(0, 4));
const P = Y - 1;
const Q = Y - 2;
const pl = (id, name, sport, ele, lat, lon) => ({ id, name, sport, ele, lat, lon, label: '', note: '', createdAt: '2020-01-01T10:00:00.000Z' });
// Von Hand gezählt: 4 Orte; im Vorjahr Besuche bei Alpha (hm 1000), Beta (hm 1200), Delta (hm 500) = 3 Besuche, 2700 Hm, höchster Punkt 2400 m (Beta);
// neu im Vorjahr (erster Besuch im Vorjahr): Beta und Delta = 2; ohne Position: Delta = 1; Temperatur Beta: Wetter des Ortes 4–12 °C, Gerät 15–30 °C.
const book = {
  places: [pl('zw_a', 'zw Alpha Pass', 'bike', 2100, 46.6, 8.3), pl('zw_b', 'zw Beta Pass', 'bike', 2400, 46.7, 8.4), pl('zw_c', 'zw Gamma Gipfel', 'hike', 2600, 46.8, 8.5), pl('zw_d', 'zw Delta Trail', 'xc', 1500, null, null)],
  visits: [
    { id: 'zwv_a1', placeId: 'zw_a', day: `${Q}-07-10`, ref: 'hand', hm: 900 },
    { id: 'zwv_a2', placeId: 'zw_a', day: `${P}-06-12`, ref: 'hand', hm: 1000 },
    { id: 'zwv_b1', placeId: 'zw_b', day: `${P}-05-02`, ref: 'act:zw_hotb', hm: 1200 },
    { id: 'zwv_c1', placeId: 'zw_c', day: `${Q}-08-01`, ref: 'hand', hm: 800 },
    { id: 'zwv_d1', placeId: 'zw_d', day: `${P}-07-03`, ref: 'hand', hm: 500 },
  ],
  dismissed: [],
};
const wx = { zwv_b1: { v: 2, tmin: 4, tmax: 12, mm: 0, code: 1, wind: 8 } };
const act = { id: 'zw_hotb', day: `${P}-05-02`, time: '08:00', start: `${P}-05-02T06:00:00Z`, name: 'zw Runde', type: 'Ride', kind: 'bike', km: 80, hm: 1200, movingS: 18000, elapsedS: 20000, gearId: null, tempMin: 15, tempAvg: 24, tempMax: 30, hrAvg: 130, hrMax: 160, line: null, photos: [] };

const numOf = (s) => Number(String(s).replace(/[’'\u2019\s]/g, '').match(/-?\d+/)?.[0]);

test('Zahlen-Waechter: das Gipfelbuch zaehlt Orte, Temperatur und Orte ohne Position an jedem Ort gleich', async ({ page, context }) => {
  test.setTimeout(240_000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    localStorage.setItem('lang', 'de');
    localStorage.setItem('whatsnew.seen', '9.9.9');
    localStorage.removeItem('gb-view');
  });
  await page.goto('./#/flow');
  await ready(page);
  await page.evaluate(async ({ book, wx, act }) => {
    const db = await new Promise((res, rej) => { const r = indexedDB.open('pack-generator'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    await new Promise((res, rej) => {
      const tx = db.transaction(['settings', 'activities'], 'readwrite');
      tx.objectStore('settings').put({ key: 'gipfelbuch', value: book });
      tx.objectStore('settings').put({ key: 'gipfelbuch-wetter', value: wx });
      tx.objectStore('activities').put(act);
      tx.oncomplete = res;
      tx.onerror = () => rej(tx.error);
    });
    db.close();
  }, { book, wx, act });

  // ---- Album: Kacheln, Jahreszeile, Karte
  await page.goto('./#/flow/gipfelbuch');
  await page.reload();
  const core = page.locator('[data-core-line]');
  await expect(core).toBeVisible({ timeout: 20_000 });
  await expect(core).toContainText(String(P));
  const tile = await core.locator('b').allInnerTexts();
  const albumHead = await page.locator(`[data-gb-album-year="${P}"]`).innerText();
  const cardTemp = await page.locator('[data-gb-card="zw Beta Pass"] [data-gb-card-temp] .num').innerText();
  const tileText = (await core.innerText()).replace(/\s+/g, ' ');

  // ---- Liste
  await page.getByRole('button', { name: 'Liste', exact: true }).click();
  const listHead = await page.locator(`[data-gb-year="${P}"] summary small`).innerText();

  // ---- Ortsseite von Beta
  await page.goto('./#/flow/gipfelbuch/zw_b');
  const placeWx = await page.locator('[data-gp-wx]').first().innerText();

  // ---- Gipfel-Karte
  await page.goto('./#/flow/gipfelbuch/karte');
  await expect(page.locator('main .ph')).toContainText('ohne Position', { timeout: 20_000 });
  const mapHead = await page.locator('main .ph').innerText();
  const mapLinks = await page.locator('[data-gk-nopos] a').count();

  same('gipfelbuch-neue-orte', 'Neue Orte des Vorjahrs (erster Besuch im Vorjahr)', {
    'von Hand (Beta, Delta)': 2,
    'Kachel «Orte, n neu»': numOf(tileText.match(/(\d+) neu/)?.[1]),
    'Album «n neue Orte»': numOf(albumHead.match(/(\d+) neue?r? Orte?/)?.[1]),
    'Liste «n neu»': numOf(listHead.match(/(\d+) neu/)?.[1]),
  });
  same('gipfelbuch-orte', 'Orte im Buch', { 'von Hand': 4, 'Kachel': numOf(tile[0]) });
  same('gipfelbuch-hoechster', 'Höchster Punkt des Vorjahrs (m)', { 'von Hand (Beta)': 2400, 'Kachel': numOf(tile[1]) });
  same('gipfelbuch-hm', 'Geklettert im Vorjahr (Hm)', { 'von Hand (1000 + 1200 + 500)': 2700, 'Kachel': numOf(tile[2]) });
  same('gipfelbuch-besuche', 'Besuche im Vorjahr', { 'von Hand (Alpha, Beta, Delta)': 3, 'Liste «n Besuche»': numOf(listHead.match(/(\d+) Besuch/)?.[1]) });
  same('gipfelbuch-temperatur', 'Höchsttemperatur des Besuchs bei Beta (°C): Wetter des Ortes, nicht das Gerät (30)', {
    'von Hand (Wetter des Ortes)': 12,
    'Albumkarte': numOf(cardTemp),
    'Ortsseite': numOf(placeWx.match(/(\d+)\s*–\s*(\d+)\s*°C/)?.[2]),
  });
  same('gipfelbuch-ohne-position', 'Orte ohne Position', {
    'von Hand (Delta)': 1,
    'Kopf der Gipfel-Karte': numOf(mapHead.match(/(\d+) Orte? ohne Position/)?.[1]),
    'Zeile unter der Karte (Links)': mapLinks,
  });
  expect(errors).toEqual([]);
});
