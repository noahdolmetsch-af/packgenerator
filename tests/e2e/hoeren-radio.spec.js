// Bereich: Kochen und Alltag
// «Hören» › Radio (Noah 19.12.2026 «1a … 5a»): Reiter, Sender live im Player, Suche im offenen Verzeichnis, Meine Sender mit Rückgängig.
// Das Senderverzeichnis und die Streams werden nachgebildet (erfundene Sender, eine stille Datei), nichts geht ins Netz.
import { test, expect } from './clock.js';
import { start } from './gesamttest/lib.js';
import { settle } from './settle.js';

function silence(seconds) {
  const rate = 8000;
  const n = rate * seconds;
  const b = Buffer.alloc(44 + n, 128);
  b.write('RIFF', 0);
  b.writeUInt32LE(36 + n, 4);
  b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(rate, 24);
  b.writeUInt32LE(rate, 28);
  b.writeUInt16LE(1, 32);
  b.writeUInt16LE(8, 34);
  b.write('data', 36);
  b.writeUInt32LE(n, 40);
  return b;
}
const WAV = silence(60);
const FOUND = [
  { stationuuid: 'aaaa-1111', name: 'Erfundenes Jazzradio', url_resolved: 'https://stream.example.test/jazz.wav', homepage: 'https://jazz.example.test', country: 'Switzerland', tags: 'jazz' },
  { stationuuid: 'bbbb-2222', name: 'Nur unsicheres Radio', url_resolved: 'http://stream.example.test/alt.wav', url: 'http://stream.example.test/alt.wav' },
];

test.describe('Hoeren Radio', () => {
  let page;
  let context;
  test.beforeEach(async ({ browser }, info) => {
    context = await browser.newContext({ viewport: { width: 1440, height: 800 }, timezoneId: 'Europe/Zurich', serviceWorkers: 'block', baseURL: info.project.use.baseURL, permissions: [] });
    page = await context.newPage();
    await start(page, context, info, { lang: 'de' });
    await context.route(/itunes\.apple\.com\/(search|lookup)/, (route) => route.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: { resultCount: 0, results: [] } }));
    await context.route(/api\.radio-browser\.info\/json\/stations\/search/, (route) => route.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: FOUND }));
    // every stream (the start list and the found station) plays the silent file
    await context.route(/stream\.srg-ssr\.ch|sslstream\.dlf\.de|stream\.example\.test/, (route) => route.fulfill({ status: 200, contentType: 'audio/wav', headers: { 'access-control-allow-origin': '*' }, body: WAV }));
    await settle(page);
  });
  test.afterEach(async () => {
    await context.close();
  });

  test('Reiter Radio, Sender live abspielen, ohne Leiste und Tempo, kleine Leiste zeigt Live', async () => {
    await page.goto('./#/hoeren');
    await page.locator('a[data-key="radio"]').click();
    await expect(page).toHaveURL(/#\/hoeren\?tab=radio/);
    await expect(page.locator('a[data-key="radio"]')).toHaveAttribute('aria-current', 'page');
    const srf3 = page.locator('[data-radio-start] [data-station="srf3"]');
    await expect(srf3).toContainText('Radio SRF 3');
    await srf3.locator('[data-station-play]').click();
    const card = page.locator('[data-podcast-player]');
    await expect(card).toContainText('Radio SRF 3');
    await expect(card.locator('[data-podcast-live]')).toBeVisible();
    await expect(card.locator('[data-podcast-seek]')).toHaveCount(0);
    await expect(card.locator('[data-podcast-rate]')).toHaveCount(0);
    await expect(card.locator('[data-podcast-back]')).toHaveCount(0);
    await expect(page.locator('[data-podcast-toggle]')).toHaveAttribute('aria-label', 'Pause');
    await expect(srf3).toHaveAttribute('data-on', '');
    // the podcasts tab keeps the player card
    await page.locator('a[data-key="podcasts"]').click();
    await expect(page.locator('[data-podcast-player]')).toContainText('Radio SRF 3');
    // another page: the pill says Live
    await page.goto('./#/');
    await expect(page.locator('[data-podcast-float]')).toContainText('Live');
    await page.locator('[data-podcast-float-toggle]').click();
    await expect(page.locator('[data-podcast-float-toggle]')).toHaveAttribute('aria-label', 'Abspielen');
  });

  test('Sender suchen, nur https-Sender, Stern behaelt ihn unter Meine Sender, umbenennen und loeschen mit Rueckgaengig', async () => {
    await page.goto('./#/hoeren?tab=radio');
    await expect(page.locator('[data-radio-mine]')).toHaveCount(0);
    await page.locator('[data-radio-q]').fill('Jazz');
    await page.locator('[data-radio-search]').click();
    const found = page.locator('[data-radio-found] [data-station]');
    await expect(found).toHaveCount(1);
    await expect(found).toContainText('Erfundenes Jazzradio');
    await found.locator('[data-station-star]').click();
    const mine = page.locator('[data-radio-mine] [data-station]');
    await expect(mine).toHaveCount(1);
    await expect(found.locator('[data-station-star]')).toHaveAttribute('aria-pressed', 'true');
    // rename
    await mine.locator('button.dots').click();
    await page.locator('[data-menu="rename"]:visible').click();
    const dlg = page.locator('dialog[open]').last();
    await dlg.locator('input').fill('Mein Jazz');
    await dlg.getByRole('button', { name: 'Speichern' }).click();
    await expect(mine).toContainText('Mein Jazz');
    // delete, then Undo
    await mine.locator('button.dots').click();
    await page.locator('[data-menu="remove"]:visible').click();
    await expect(page.locator('[data-radio-mine]')).toHaveCount(0);
    await page.getByRole('button', { name: 'Rückgängig' }).first().click();
    await expect(page.locator('[data-radio-mine] [data-station]')).toContainText('Mein Jazz');
    // it plays live from My stations
    await page.locator('[data-radio-mine] [data-station-play]').click();
    await expect(page.locator('[data-podcast-player]')).toContainText('Mein Jazz');
  });

  test('Verzeichnis antwortet nicht: ruhiger Hinweis, die Startliste bleibt', async () => {
    await context.unroute(/api\.radio-browser\.info\/json\/stations\/search/);
    await context.route(/api\.radio-browser\.info/, (route) => route.abort());
    await page.goto('./#/hoeren?tab=radio');
    await page.locator('[data-radio-q]').fill('Jazz');
    await page.locator('[data-radio-q]').press('Enter');
    await expect(page.locator('[data-radio-failed]')).toBeVisible();
    await expect(page.locator('[data-radio-start] [data-station]')).toHaveCount(11);
  });
});
