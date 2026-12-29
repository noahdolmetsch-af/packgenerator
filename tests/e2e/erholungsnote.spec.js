// Bereich: Auswerten und Analyse
// «Erholungsnote aus der Uhr» (Noah «2c» 29.12.2026, docs/decisions/erholungsnote.md): Ich › Zusammenhänge vergleicht jeden Hebel mit der Note des nächsten
// Morgens. Phone 390 und Computer 1440, Deutsch, feste Uhr in Europa/Zürich, nur erfundene Daten: 150 Tage Uhr, Sauna jeden dritten Tag, die Nacht danach
// ist besser (Ruhepuls tiefer, HFV höher, länger Schlaf), und der Akku am Morgen folgt der Nacht. SHOTS=<Ordner> speichert Bilder der ganzen Seite.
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
  const after = (i) => i > 0 && (i - 1) % 3 === 1; // the night after a sauna day
  const healthDays = days.map((date, i) => ({
    date,
    sleep: { asleepMin: 410 + (i % 4) * 10 + (after(i) ? 40 : 0) },
    restingHr: 52 + (i % 3) - (after(i) ? 4 : 0),
    hrvMs: 52 + (i % 5) + (after(i) ? 10 : 0),
    src: 'test',
  }));
  const abAnswers = days.slice(-45).map((day, k) => {
    const i = days.length - 45 + k;
    return { id: `test_data_rec_ab_${i}`, qid: 'erholung.akku', area: 'erholung', day, at: `${day}T07:10`, slot: `${day}T07:00`, kind: 'scale', value: 4 + (i % 2) + (after(i) ? 3 : 0), note: null, unit: null, src: 'hand' };
  });
  const flowLog = days.filter((_, i) => i % 3 === 1).map((day) => ({ id: `test_sauna_${day}`, actId: 'sauna', day, at: `${day}T19:00:00+02:00`, min: 30 }));
  return { healthDays, abAnswers, flowLog };
}

test('Zusammenhänge: die Erholungsnote vergleicht Sauna mit dem nächsten Morgen und stimmt mit dem Akku überein', async ({ page, context }, info) => {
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
  // the lever: sauna against the note of the next morning
  const lev = sec.locator('[data-levers] [data-lever^="act-sauna"]');
  await expect(lev.first()).toBeVisible();
  // the sentence of the pair itself, with the German word
  const ins = sec.locator('[data-insight="act-sauna-recov-1"]');
  await expect(ins).toContainText(T('your recovery note|insight'));
  // the note against the felt battery of the same morning
  const fit = sec.locator('[data-insight="recov-battery"]');
  await expect(fit).toContainText(T('a recovery note above {v}', { v: '' }).trim());
  // how it is counted, with the latest note
  const how = sec.locator('[data-recov-note]');
  await expect(how).toContainText('Erholungsnote');
  await expect(how).toContainText('Letzte Note');
  // nothing wider than the screen
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  if (process.env.SHOTS) {
    const w = info.project.name === 'phone' ? 390 : 1440;
    await page.screenshot({ path: `${process.env.SHOTS}/erholungsnote-${w}.png`, fullPage: true });
  }
  expect(errors).toEqual([]);
});
