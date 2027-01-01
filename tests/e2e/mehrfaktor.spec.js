// Bereich: Auswerten und Analyse
// «Mehrfaktor mit Verzögerung» (Noah «5c» 29.12.2026, docs/decisions/mehrfaktor.md): Ich › Zusammenhänge zeigt, was sich erst zwei Tage später zeigt
// (nach einem strengen Tag sinkt die Erholungsnote), und zwei Dinge zusammen (strenger Tag und kurze Nacht → Akku am Morgen danach), nur nach der
// strengen Prüfung. Phone 390 und Computer 1440, Deutsch, feste Uhr in Europa/Zürich, nur erfundene Daten. SHOTS=<Ordner> speichert Bilder.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { lastDays } from '../../src/lib/erkenntnisse.js';
import { ready } from './settle.js';
import { put } from './aktiv-fixture.js';

const T = (en, vars) => {
  const s = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};
const DAY = '2026-10-19';

function data() {
  const days = lastDays(DAY, 150);
  // a fixed sequence of numbers 0..1 (the same on every run)
  let seed = 31;
  const r = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
  const strain = days.map(() => 1 + Math.floor(r() * 5)); // 1..5, asked in the evening
  const sleepMin = days.map(() => 300 + Math.round(r() * 200)); // 5 h to 8 h 20, the night before the day
  const hard2 = (i) => i >= 2 && strain[i - 2] >= 4; // two days after a demanding day
  const healthDays = days.map((date, i) => ({
    date,
    sleep: { asleepMin: sleepMin[i] },
    restingHr: 52 + (i % 3) + (hard2(i) ? 3 : 0),
    hrvMs: 56 + (i % 5) - (hard2(i) ? 7 : 0),
    src: 'test',
  }));
  const last = days.length - 90;
  const abAnswers = [];
  days.forEach((day, i) => {
    if (i < last) return;
    abAnswers.push({ id: `test_data_strain_${i}`, qid: 'erholung.streng', area: 'erholung', day, at: `${day}T20:10`, slot: `${day}T20:00`, kind: 'scale', value: strain[i], note: null, unit: null, src: 'hand' });
    // the battery of the morning after: low only when a demanding day came on a short night
    const both = i > 0 && strain[i - 1] >= 4 && sleepMin[i - 1] < 360;
    abAnswers.push({ id: `test_data_akku_${i}`, qid: 'erholung.akku', area: 'erholung', day, at: `${day}T07:10`, slot: `${day}T07:00`, kind: 'scale', value: both ? 3 : 6 + (i % 3), note: null, unit: null, src: 'hand' });
  });
  return { healthDays, abAnswers };
}

test('Zusammenhaenge: zwei Tage spaeter und zwei Dinge zusammen, nur nach der strengen Pruefung', async ({ page, context }, info) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(`${DAY}T12:00:00+02:00`) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/me');
  await ready(page);
  await put(page, data());
  await page.goto('./#/me/insights');
  await expect(page.getByRole('heading', { level: 1, name: T('Insights') })).toBeVisible();
  const sec = page.locator('[data-section="insights"]');
  // two days later: the note after a demanding day, with the words «Zwei Tage nach»
  const late = sec.locator('[data-insight="strain-recov2"]');
  await expect(late).toBeVisible();
  await expect(late).toContainText('Zwei Tage nach');
  await expect(late).toContainText(T('your recovery note|insight'));
  // two things together: a demanding day and a short night against the battery of the next morning
  const both = sec.locator('[data-insight="hard-battery"]');
  await expect(both).toBeVisible();
  await expect(both).toContainText(T('a demanding day and a night under 6 hours'));
  await expect(both).toContainText('Am Tag nach');
  // the pairs that were not proven stay away
  await expect(sec.locator('[data-insight="rest-mood"]')).toHaveCount(0);
  await expect(sec.locator('[data-insight="strain-recov3"]')).toHaveCount(0);
  // the note about the check
  await expect(sec.locator('[data-guard-note]')).toContainText('mindestens 30 Tage');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  if (process.env.SHOTS) {
    // the new parts framed in orange
    await page.addStyleTag({ content: '[data-insight="strain-recov2"], [data-insight="hard-battery"], [data-guard-note] { outline: 3px solid #f97316 !important; outline-offset: 3px; }' });
    if (info.project.name === 'phone') {
      await page.screenshot({ path: `${process.env.SHOTS}/mehrfaktor-390.png`, fullPage: true });
    } else {
      for (const [w, h] of [[1440, 800], [1440, 900]]) {
        await page.setViewportSize({ width: w, height: h });
        await late.scrollIntoViewIfNeeded();
        await page.screenshot({ path: `${process.env.SHOTS}/mehrfaktor-${w}x${h}.png` });
      }
    }
  }
  expect(errors).toEqual([]);
});
