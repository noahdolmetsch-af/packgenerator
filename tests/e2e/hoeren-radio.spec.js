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
    const found = page.locator('[data-radio-list] [data-station]');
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

  test('Alle Sender: Schweiz vorgewaehlt, Filter Land Sprache Art, Mehr laden, Chips und Alle zeigen', async () => {
    const asked = [];
    const many = (n, from) => Array.from({ length: n }, (_, i) => ({ stationuuid: `s${from + i}`, name: `Erfundenes Radio ${from + i}`, url_resolved: `https://stream.example.test/${from + i}.wav`, country: 'Switzerland', tags: 'pop,rock' }));
    await context.unroute(/api\.radio-browser\.info\/json\/stations\/search/);
    await context.route(/api\.radio-browser\.info\/json\/stations\/search/, (route) => {
      const u = new URL(route.request().url());
      asked.push(Object.fromEntries(u.searchParams));
      const off = Number(u.searchParams.get('offset'));
      // 30 stations in all: a full first page, then a short one
      route.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: u.searchParams.get('tag') === 'kids' ? [] : many(Math.min(24, 30 - off), off) });
    });
    await page.goto('./#/hoeren?tab=radio');
    const list = page.locator('[data-radio-list] [data-station]');
    await expect(list).toHaveCount(24);
    expect(asked[0]).toMatchObject({ countrycode: 'CH', is_https: 'true', order: 'clickcount', offset: '0', limit: '24' });
    await expect(page.locator('[data-radio-all]')).toContainText('Alle Sender');
    await expect(page.locator('[data-radio-all]')).toContainText('Schweiz');
    // the start list stays above the big list
    await expect(page.locator('[data-radio-start] [data-station]')).toHaveCount(11);
    // Load more: the short second page ends the list
    await page.locator('[data-radio-more]').click();
    await expect(list).toHaveCount(30);
    await expect(page.locator('[data-radio-more]')).toHaveCount(0);
    expect(asked.at(-1)).toMatchObject({ offset: '24' });
    // a filter starts the list again and shows a chip
    await page.locator('[data-radio-filter="country"]').getByRole('radio', { name: 'Deutschland' }).click();
    await page.locator('[data-radio-filter="lang"]').getByRole('radio', { name: 'Deutsch', exact: true }).click();
    await page.locator('[data-radio-filter="art"]').getByRole('radio', { name: 'Jazz' }).click();
    await expect(page.locator('[data-radio-chip]')).toHaveCount(3);
    await expect.poll(() => asked.at(-1)).toMatchObject({ countrycode: 'DE', language: 'german', tag: 'jazz', offset: '0' });
    // a chip off, then Show all goes back to the start
    await page.locator('[data-radio-chip="art"]').click();
    await expect(page.locator('[data-radio-chip]')).toHaveCount(2);
    await page.locator('[data-radio-reset]').click();
    await expect(page.locator('[data-radio-chip]')).toHaveCount(0);
    await expect.poll(() => asked.at(-1)).toMatchObject({ countrycode: 'CH', offset: '0' });
    expect(asked.at(-1).language).toBeUndefined();
    // a kind without stations: calm explanation and a way back
    await page.locator('[data-radio-filter="art"]').getByRole('radio', { name: 'Für Kinder' }).click();
    await expect(page.locator('[data-radio-all]')).toContainText('Kein Sender mit diesen Filtern');
    await page.locator('[data-radio-all]').getByRole('button', { name: 'Alle zeigen' }).click();
    await expect(list).toHaveCount(24);
  });

  test('Ein Suchwort stellt die Liste direkt unter das Suchfeld, ein Sender daraus spielt live', async () => {
    await page.goto('./#/hoeren?tab=radio');
    await expect(page.locator('[data-radio-list] [data-station]')).toHaveCount(1);
    const before = await page.locator('[data-radio-start]').boundingBox();
    const catBefore = await page.locator('[data-radio-catalog]').boundingBox();
    expect(catBefore.y).toBeGreaterThan(before.y);
    await page.locator('[data-radio-q]').fill('Jazz');
    await page.locator('[data-radio-q]').press('Enter');
    await expect(page.locator('[data-radio-chip="q"]')).toContainText('Jazz');
    const catAfter = await page.locator('[data-radio-catalog]').boundingBox();
    const startAfter = await page.locator('[data-radio-start]').boundingBox();
    expect(catAfter.y).toBeLessThan(startAfter.y);
    await page.locator('[data-radio-list] [data-station-play]').click();
    await expect(page.locator('[data-podcast-player]')).toContainText('Erfundenes Jazzradio');
  });

  test('Sendungen nachhoeren: Sender waehlen, acht zuerst, alle zeigen, eine Sendung oeffnet ihr Fenster mit Folgen und Stern', async () => {
    const asked = [];
    await context.route(/itunes\.apple\.com\/lookup/, (route) => {
      const id = new URL(route.request().url()).searchParams.get('id');
      asked.push(id);
      const eps = Array.from({ length: 3 }, (_, i) => ({ wrapperType: 'podcastEpisode', kind: 'podcast-episode', trackId: 6000 + i, trackName: `Erfundene Folge ${i + 1}`, collectionId: 81345425, collectionName: 'Echo der Zeit', trackTimeMillis: 1800000, releaseDate: '2026-12-01T08:00:00Z', genres: [{ name: 'News' }], description: 'Eine erfundene Folge.' }));
      return route.fulfill({ json: { resultCount: 4, results: [{ wrapperType: 'track', collectionId: 81345425, collectionName: 'Echo der Zeit', artistName: 'Test' }, ...eps] } });
    });
    await page.goto('./#/hoeren?tab=radio');
    const box = page.locator('[data-radio-sendungen]');
    await expect(box).toContainText('Sendungen nachhören');
    const rows = box.locator('[data-radio-sendungen-list] [data-sendung-open]');
    await expect(rows).toHaveCount(8);
    // nothing is asked until a show opens
    expect(asked).toEqual([]);
    await box.locator('[data-radio-sendungen-all]').click();
    await expect(rows).toHaveCount(30);
    await expect(box.locator('[data-radio-sendungen-all]')).toHaveCount(0);
    // another broadcaster starts with its first shows again
    await box.locator('[data-radio-from]').getByRole('radio', { name: 'Deutschlandfunk Kultur' }).click();
    await expect(rows).toHaveCount(8);
    await expect(rows.first()).toContainText('Breitband');
    await box.locator('[data-radio-from]').getByRole('radio', { name: 'SRF' }).click();
    await box.locator('[data-radio-sendungen-all]').click();
    await box.locator('[data-sendung-open="81345425"]').click();
    const sheet = page.locator('[data-sendung="81345425"]');
    await expect(sheet.locator('[data-sendung-count]')).toContainText('3 Folgen');
    await expect(sheet.locator('[data-episode]')).toHaveCount(3);
    expect(asked).toEqual(['81345425']);
    await sheet.locator('[data-sendung-fav]').click();
    await expect(sheet.locator('[data-sendung-fav]')).toHaveAttribute('aria-pressed', 'true');
    await sheet.locator('.vd-x').click();
    await expect(sheet).toHaveCount(0);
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
