// Bereich: Auswerten und Analyse
// «Ziel anpassen?» (Noah «3c» 21.12.2026): der ruhige Satz unter «Erholung und Rituale» im Sportjahr, auf Deutsch, bei 390 px und am Computer.
// Fiktiv: Meditation mit dem Standardziel 1 am Tag, aber nur alle 14 Tage ein Haken; Sauna mit Ziel 2 pro Woche und Haken fast jede Woche. Die Uhr steht auf Freitag 9. Oktober 2026.
import { test, expect } from '@playwright/test';
import { D0, TODAY, addDays, put } from './aktiv-fixture.js';
import { flowSeeded } from './wall-fixture.js';
import { ready } from './settle.js';

const SHOTS = process.env.SHOTS || '';

function rows() {
  const flowLog = [];
  for (let i = 150; i >= 0; i--) {
    const day = addDays(TODAY, -i);
    if (i % 14 === 0) flowLog.push({ id: `fx-med-${day}`, actId: 'meditation', day, at: `${day}T07:00:00+02:00`, min: 20 });
  }
  return { flowLog };
}

test('Ziel anpassen: Satz nur, wo Ziel und Wirklichkeit weit auseinanderliegen; der Link öffnet den Editor', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    localStorage.setItem('lang', 'de');
    localStorage.setItem('pg.period.sportjahr', JSON.stringify({ mode: 'year' }));
  });
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/auswerten/sportjahr');
  await ready(page);
  await flowSeeded(page);
  await put(page, rows());
  await page.reload();
  await ready(page);
  const row = page.locator('[data-rituale="period"] [data-ritual="meditation"]');
  await expect(row).toBeVisible();
  const hint = row.locator('[data-ziel-hinweis="low"]');
  await expect(hint).toContainText('Passt das Ziel noch?');
  await expect(hint).toContainText('Das Ziel sind 7 pro Woche');
  if (SHOTS) {
    const w = info.project.name === 'phone' ? 390 : 1440;
    await page.locator('[data-rituale="period"]').screenshot({ path: `${SHOTS}/ziel-anpassen-${w}.png` });
  }
  await hint.locator('[data-ziel-anpassen]').click();
  await expect(page).toHaveURL(/#\/flow\/edit\/meditation/);
  expect(errors).toEqual([]);
});
