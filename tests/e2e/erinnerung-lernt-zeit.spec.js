// Bereich: Training, Woche und Challenge
// Lern-Paket Stufe 3 (Noah «3a» 05.12.2026): die Erinnerung der Draussen-Challenge lernt, wann du losgehst. Zehn Spaziergaenge um 17:30:
// die Karte «Draussen» bietet an, die Erinnerung auf 17:15 zu stellen («Verschieben» mit Rueckgaengig, «Nein, danke» bleibt weg).
// Ohne Spaziergaenge kein Angebot. home0460-Fixture: Freitag 9. Oktober 2026, 17:00 Zuerich; alles erfundene Daten.
import { test, expect } from './clock.js';
import { flowSeeded } from './wall-fixture.js';
import { openHome, homeFixture, day } from './home0460-fixture.js';

const rec = { key: 'outdoor', value: { name: 'Outdoors', goalMin: 90, from: day(-20), until: day(60), hand: {}, stopped: false, closed: false, no: null, remindAt: '16:00' } };
const walk = (n) => ({
  id: `test_data_zl_w${n}`, day: day(-n), time: '17:30', start: `${day(-n)}T15:30:00Z`, name: `test_data_zl_ Spaziergang ${n}`, type: 'Walk', kind: 'walk', km: 4, hm: 20, movingS: 3600, elapsedS: 3700, gearId: null,
  hrAvg: 100, hrMax: 120, commute: false, trainer: false, wAvg: null, wMax: null, wDevice: false, spdAvg: null, spdMax: null, cad: null, hist: {}, tempAvg: 8, wNorm: null, kj: null, effort: 10, line: null, workout: null, prs: 0, achv: 0, elevHigh: null, elevLow: null, kcal: 300,
});
async function open(page, context, info, count) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const data = homeFixture();
  data.tables.activities = Array.from({ length: count }, (_, i) => walk(i + 1));
  data.tables.settings = [...data.tables.settings, rec];
  await openHome(page, context, info, { hour: 17, data });
  await flowSeeded(page);
  await page.reload();
  // At 17:00 the evening window «Bereit für morgen?» can open a moment late and covers the card: wait for it, put it away with «Später»
  const eve = page.locator('dialog[data-window="eve"] [data-window-later]');
  if (await eve.waitFor({ timeout: 8000 }).then(() => true, () => false)) await eve.click();
  const ab = page.locator('[data-section="abfragen"]');
  if (await ab.isVisible().catch(() => false)) await ab.locator('[data-ab-later]').click();
  return errors;
}

test('Erinnerung lernt Zeit: Angebot 17:15, Verschieben setzt die Zeit, Rueckgaengig bringt 16:00 zurueck', async ({ page, context }, info) => {
  const errors = await open(page, context, info, 10);
  const offer = page.locator('[data-outdoor-learn="offer"]');
  await expect(offer).toBeVisible({ timeout: 20_000 });
  await expect(offer).toContainText('gegen 17:30');
  await expect(offer).toContainText('17:15');
  await offer.locator('[data-outdoor-learn-yes]').click();
  await expect(page.locator('[data-outdoor-learn="done"]')).toContainText('17:15');
  const stored = async () => page.evaluate(() => new Promise((ok) => { const r = indexedDB.open('pack-generator'); r.onsuccess = () => { const g = r.result.transaction('settings').objectStore('settings').get('outdoor'); g.onsuccess = () => (r.result.close(), ok(g.result?.value?.remindAt)); }; }));
  expect(await stored()).toBe('17:15');
  await page.locator('[data-outdoor-learn-undo]').click();
  expect(await stored()).toBe('16:00');
  expect(errors).toEqual([]);
});

test('Erinnerung lernt Zeit: Nein, danke bleibt weg, auch nach dem Neuladen', async ({ page, context }, info) => {
  const errors = await open(page, context, info, 10);
  const offer = page.locator('[data-outdoor-learn="offer"]');
  await expect(offer).toBeVisible({ timeout: 20_000 });
  await offer.locator('[data-outdoor-learn-no]').click();
  await expect(offer).toHaveCount(0);
  await page.reload();
  await expect(page.locator('[data-outdoor-card]')).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('[data-outdoor-learn]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Erinnerung lernt Zeit: mit zu wenigen Spaziergaengen kein Angebot', async ({ page, context }, info) => {
  const errors = await open(page, context, info, 4);
  await expect(page.locator('[data-outdoor-card]')).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('[data-outdoor-learn]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
