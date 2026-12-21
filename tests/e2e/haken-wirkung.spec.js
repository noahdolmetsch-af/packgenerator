// Bereich: Auswerten und Analyse
// «Was bewirkt dieser Haken?» (Noah «2c» 21.12.2026): die Karte auf der Seite einer Sportart und die Gruppe unter Gut tut, auf Deutsch, bei 390 px und am Computer.
// Fiktive Yoga-Haken (jeder 3. Tag) und fiktive Körperwerte; die Uhr steht auf Freitag 9. Oktober 2026. SHOTS=<Ordner> speichert Bilder.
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

/** 150 days: a yoga tick every 3rd day; the morning after a tick sleeps 30 minutes longer and has a pulse 3 beats lower. */
function rows() {
  const flowLog = [];
  const healthDays = [];
  for (let i = 150; i >= 0; i--) {
    const day = addDays(TODAY, -i);
    const tick = i % 3 === 0;
    if (tick) flowLog.push({ id: `fx-yoga-${day}`, actId: 'yoga', day, at: `${day}T18:00:00+02:00`, min: 45, sub: 'studio' });
    const after = (i + 1) % 3 === 0; // the day before was a tick day
    healthDays.push({ date: day, restingHr: after ? 52 : 55, hrvMs: 60 + (i % 2), sleep: { asleepMin: after ? 450 : 420 }, steps: 8000, src: 'google', at: `${day}T07:00:00.000Z` });
  }
  return { flowLog, healthDays };
}

test('Haken-Wirkung: Karte auf der Sportart-Seite und Gruppe unter Gut tut; zu wenig Daten lassen sie weg', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  await page.goto('./#/me/wohl?offen=haken');
  await ready(page);
  await flowSeeded(page);
  // nothing yet: the group says what is missing, no card on the page of a sport
  await expect(page.locator('[data-hw-empty]')).toContainText('Noch nicht genug');
  await put(page, rows());
  await page.reload();
  await ready(page);
  const block = page.locator('[data-hw-sport="yoga"]');
  await expect(block).toBeVisible();
  const sleep = block.locator('[data-hw-line="sleep"]');
  await expect(sleep.locator('[data-hw-word]')).toHaveText('höher');
  await expect(sleep).toContainText('7 h 30');
  await expect(sleep).toContainText('gegen 7 h ohne Haken');
  await expect(block.locator('[data-hw-line="rhr"] [data-hw-word]')).toHaveText('tiefer');
  await expect(block.locator('[data-hw-line="hrv"] [data-hw-word]')).toHaveText('gleich');
  await expect(block).toContainText('Beobachtung, keine Ursache');
  await shot(page, info, 'wirkung-gut-tut');
  // the card on the page of the sport
  await page.goto('./#/auswerten/sportjahr/yoga');
  await ready(page);
  const card = page.locator('[data-rueckblick] [data-hw-sport="yoga"]');
  await expect(card).toBeVisible();
  await expect(card.locator('[data-hw-line="sleep"] [data-hw-word]')).toHaveText('höher');
  await shot(page, info, 'wirkung-sportart');
  // a sport with only a few ticks has no card
  await page.goto('./#/auswerten/sportjahr/pushups');
  await ready(page);
  await expect(page.locator('[data-hw-sport]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
