// Bereich: Kochen und Alltag
// «Hören» › Hörbücher (Noah 19.12.2026 «3a und weiter ausbauen»): Regale, Suche, Kapitel im Player, Weiterhören, Meine Hörbücher mit Rückgängig.
// Das Internet Archive wird nachgebildet (erfundene Bücher, eine stille Datei pro Kapitel), nichts geht ins Netz.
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
const SHORT = silence(2);
const LONG = silence(60);
const doc = (id, title, creator, runtime = '2:10:00') => ({ identifier: id, title, creator, runtime });
const SHELF_DE = [doc('erfundene_bergfahrt_librivox', 'Die erfundene Bergfahrt', 'Erna Beispiel'), doc('erfundenes_tagebuch_librivox', 'Ein erfundenes Tagebuch', 'Otto Muster', '45:00')];
const SHELF_EN = [doc('invented_voyage_librivox', 'An Invented Voyage', 'Jane Example')];
const FOUND = [doc('erfundene_reise_um_die_welt_librivox', 'Erfundene Reise um die Welt', 'Jules Beispiel', '7:20:52')];
const files = (id) => ({
  metadata: { identifier: id },
  files: [
    { name: `${id}_01_64kb.mp3`, title: 'Erstes Kapitel', length: '0:02', track: '1' },
    { name: `${id}_02_64kb.mp3`, title: 'Zweites Kapitel', length: '1:00', track: '2' },
    { name: `${id}_03_64kb.mp3`, title: 'Drittes Kapitel', length: '1:00', track: '3' },
  ],
});
const cors = { 'access-control-allow-origin': '*' };
// the chapter you are at, as the device keeps it (db.meta)
const keptChapter = (page, id) =>
  page.evaluate(
    (id) =>
      new Promise((ok) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const q = r.result.transaction('meta').objectStore('meta').get('hoeren.bookpos');
          q.onsuccess = () => (r.result.close(), ok(q.result?.value?.[id]?.ch ?? 0));
        };
      }),
    id,
  );

test.describe('Hoeren Hoerbuecher', () => {
  let page;
  let context;
  test.beforeEach(async ({ browser }, info) => {
    context = await browser.newContext({ viewport: { width: 1440, height: 800 }, timezoneId: 'Europe/Zurich', serviceWorkers: 'block', baseURL: info.project.use.baseURL, permissions: [] });
    page = await context.newPage();
    await start(page, context, info, { lang: 'de' });
    await context.route(/itunes\.apple\.com\/(search|lookup)/, (route) => route.fulfill({ headers: cors, json: { resultCount: 0, results: [] } }));
    await context.route(/archive\.org\/advancedsearch\.php/, (route) => {
      const q = new URL(route.request().url()).searchParams.get('q') ?? '';
      const docs = /title:/.test(q) ? FOUND : /language:eng/.test(q) ? SHELF_EN : SHELF_DE;
      return route.fulfill({ headers: cors, json: { response: { numFound: docs.length, docs } } });
    });
    await context.route(/archive\.org\/metadata\//, (route) => route.fulfill({ headers: cors, json: files(decodeURIComponent(new URL(route.request().url()).pathname.split('/').pop())) }));
    // the first chapter is short (it ends by itself), the others are long
    await context.route(/archive\.org\/download\//, (route) => route.fulfill({ status: 200, contentType: 'audio/wav', headers: cors, body: /_01_64kb/.test(route.request().url()) ? SHORT : LONG }));
    await settle(page);
  });
  test.afterEach(async () => {
    await context.close();
  });

  test('Reiter Hoerbuecher, Buch abspielen, Kapitel im Player, naechstes Kapitel folgt, Weiterhoeren', async () => {
    await page.goto('./#/hoeren');
    await page.locator('a[data-key="buecher"]').click();
    await expect(page).toHaveURL(/#\/hoeren\?tab=buecher/);
    await expect(page.locator('a[data-key="buecher"]')).toHaveAttribute('aria-current', 'page');
    const shelf = page.locator('[data-books-shelf="beliebt"] [data-book]');
    await expect(shelf).toHaveCount(2);
    const book = page.locator('[data-books-shelf="beliebt"] [data-book="erfundene_bergfahrt_librivox"]');
    await expect(book).toContainText('Erna Beispiel');
    await expect(book).toContainText('2 h 10 min');
    await book.locator('[data-book-play]').click();
    const card = page.locator('[data-podcast-player]');
    await expect(card).toContainText('Erstes Kapitel');
    await expect(card.locator('[data-podcast-chapter]')).toHaveText('Kapitel 1 von 3');
    // the first chapter ends by itself, the second follows
    await expect(card).toContainText('Zweites Kapitel', { timeout: 20_000 });
    await expect(card.locator('[data-podcast-chapter]')).toHaveText('Kapitel 2 von 3');
    await expect(page.locator('[data-books-going] [data-book="erfundene_bergfahrt_librivox"]')).toBeVisible();
    // the chapter list: each chapter plays on its own
    await book.locator('[data-book-chapters]').click();
    await book.locator('[data-book-list] [data-chapter="3"] [data-chapter-play]').click();
    await expect(card.locator('[data-podcast-chapter]')).toHaveText('Kapitel 3 von 3');
    await expect.poll(() => keptChapter(page, 'erfundene_bergfahrt_librivox')).toBe(3);
    // after a new start the row offers to go on at chapter 3
    await page.reload();
    await expect(page.locator('[data-books-going] [data-book-play]')).toContainText('Weiter bei Kapitel 3');
  });

  test('Hoerbuch suchen, Stern behaelt es unter Meine Hoerbuecher, loeschen mit Rueckgaengig', async () => {
    await page.goto('./#/hoeren?tab=buecher');
    await expect(page.locator('[data-books-mine]')).toHaveCount(0);
    await page.locator('[data-books-q]').fill('Reise um die Welt');
    await page.locator('[data-books-search]').click();
    const found = page.locator('[data-books-found] [data-book]');
    await expect(found).toHaveCount(1);
    await expect(found).toContainText('Erfundene Reise um die Welt');
    await expect(found).toContainText('7 h 21 min');
    await found.locator('[data-book-star]').click();
    const mine = page.locator('[data-books-mine] [data-book]');
    await expect(mine).toHaveCount(1);
    await expect(found.locator('[data-book-star]')).toHaveAttribute('aria-pressed', 'true');
    await mine.locator('button.dots').click();
    await page.locator('[data-menu="remove"]:visible').click();
    await expect(page.locator('[data-books-mine]')).toHaveCount(0);
    await page.getByRole('button', { name: 'Rückgängig' }).first().click();
    await expect(page.locator('[data-books-mine] [data-book]')).toContainText('Erfundene Reise um die Welt');
  });

  test('Archiv antwortet nicht: ruhiger Hinweis mit Nochmals', async () => {
    await context.unroute(/archive\.org\/advancedsearch\.php/);
    await context.route(/archive\.org/, (route) => route.abort());
    await page.goto('./#/hoeren?tab=buecher');
    await expect(page.getByText('Die Hörbücher liessen sich nicht laden.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Nochmals' })).toBeVisible();
  });
});
