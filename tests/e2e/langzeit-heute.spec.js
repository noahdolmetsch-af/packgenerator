// Bereich: Heute
// «Vor einem Jahr und Langzeit» (Noah «alle Ideen 1-9» 29.12.2026, Idee 1, docs/decisions/langzeit.md): «Warum?» der Karte «Für heute» zeigt unter jedem Wert der Uhr,
// wie dieselben 4 Wochen vor einem Jahr waren. Die Uhr steht auf Freitag 9. Oktober 2026, 11:00 Zürich. Nur erfundene Daten (test_data_ru_). SHOTS=<Ordner> speichert Bilder.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { flowSeeded } from './wall-fixture.js';
import { openHome, homeFixture } from './home0460-fixture.js';
import { TODAY, addDays } from './aktiv-fixture.js';
import { settle } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
/** 420 days: HRV 46–49 and resting pulse 50–51 in the last year, a year ago HRV 58–61 and resting pulse 55–56; today a short night and a low HRV (a reason for the card). */
const health = () =>
  Array.from({ length: 420 }, (_, i) => {
    const low = i === 0;
    const old = i >= 364;
    return { date: addDays(TODAY, -i), src: 'google', at: `${addDays(TODAY, -i)}T08:00:00Z`, restingHr: (old ? 55 : 50) + (i % 2), hrvMs: low ? 26 : (old ? 58 : 46) + (i % 4), steps: 8000, sleep: { asleepMin: low ? 235 : 450 + (i % 3) * 5, deepMin: 70, remMin: 90, lightMin: 230, awakeMin: 25, start: '23:05', end: '06:55' } };
  });

test('Warum: unter jedem Wert steht, wie dieselben 4 Wochen vor einem Jahr waren', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const data = homeFixture();
  data.tables.activities = [];
  data.tables.healthDays = health();
  await openHome(page, context, info, { hour: 11, data });
  await flowSeeded(page);
  await page.reload();
  await settle(page);
  const ab = page.locator('[data-section="abfragen"]');
  if (await ab.isVisible().catch(() => false)) await ab.locator('[data-ab-later]').click();
  const card = page.locator('[data-say-day]');
  await expect(card).toHaveAttribute('data-kind', 'ruhe', { timeout: 20_000 });
  const why = card.locator('[data-fh-why]');
  await (info.project.name === 'phone' ? why.tap() : why.click());
  const dlg = page.locator('dialog[open][data-fuerheute-why]');
  await expect(dlg).toBeVisible();
  const years = dlg.locator('[data-fuerheute-rows] [data-fh-year]');
  await expect(years).toHaveCount(3);
  // HRV (the second row): the middle of a year ago 60, of the last 4 weeks 48
  await expect(years.nth(1)).toHaveText(T('A year ago {then} · now {now} (4 weeks each)').replace('{then}', '60').replace('{now}', '48'));
  if (process.env.SHOTS) {
    await dlg.locator('[data-fuerheute-rows]').evaluate((el) => (el.style.outline = '3px solid #e8590c'));
    await page.screenshot({ path: `${process.env.SHOTS}/warum-${info.project.name}.png` });
  }
  expect(errors).toEqual([]);
});
