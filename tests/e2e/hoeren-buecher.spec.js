// Bereich: Kochen und Alltag
// «Hören» › Hörbücher (Noah 19.12.2026 «3a und weiter ausbauen»; grosse Seite 21.12.2026 «1-5a»): Liste, Regale nach Art, Suche, Filter,
// Mehr laden, Kapitel im Player, Bücherregal (Am Hören / Will ich / Gehört, Daumen, still nach dem letzten Kapitel) mit Rückgängig.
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
// the shelves by kind show other books than the list below them: what stands on a shelf is not repeated in the list (impeccable 29.12.2026)
const SHELF_KIND = [doc('erfundene_felsroute_librivox', 'Die erfundene Felsroute', 'Erna Beispiel'), doc('erfundene_hafenstadt_librivox', 'Die erfundene Hafenstadt', 'Otto Muster', '45:00')];
const SHELF_EN = [doc('invented_voyage_librivox', 'An Invented Voyage', 'Jane Example')];
const FOUND = [doc('erfundene_reise_um_die_welt_librivox', 'Erfundene Reise um die Welt', 'Jules Beispiel', '7:20:52')];
const KRIMI = [doc('erfundener_krimi_librivox', 'Der erfundene Fall', 'Agatha Beispiel', '3:05:00')];
const KURZ = [doc('erfundene_kurzgeschichte_librivox', 'Eine erfundene Kurzgeschichte', 'Lea Probe', '0:05:00')];
const PAGE2 = [doc('erfundene_zweite_seite_librivox', 'Die erfundene zweite Seite', 'Otto Muster', '1:00:00')];
const files = (id) => ({
  metadata: { identifier: id, description: 'LibriVox recording. <b>Gelesen von Erna Beispiel.</b> Eine erfundene Geschichte.' },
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
  let kindDocs = SHELF_KIND; // the shelf «Abenteuer» (and the kind part of a tour shelf)
  let tourDocs = []; // the books of a tour shelf (only the test with a tour in two days has some)
  let page;
  let context;
  test.beforeEach(async ({ browser }, info) => {
    tourDocs = [];
    kindDocs = SHELF_KIND;
    context = await browser.newContext({ viewport: { width: 1440, height: 800 }, timezoneId: 'Europe/Zurich', serviceWorkers: 'block', baseURL: info.project.use.baseURL, permissions: [] });
    page = await context.newPage();
    await start(page, context, info, { lang: 'de' });
    await context.route(/itunes\.apple\.com\/(search|lookup)/, (route) => route.fulfill({ headers: cors, json: { resultCount: 0, results: [] } }));
    await context.route(/archive\.org\/advancedsearch\.php/, (route) => {
      const u = new URL(route.request().url());
      const q = u.searchParams.get('q') ?? '';
      if (/title:\(Reise/.test(q)) return route.fulfill({ headers: cors, json: { response: { numFound: 1, docs: FOUND } } });
      if (/title:\(Kurz/.test(q)) return route.fulfill({ headers: cors, json: { response: { numFound: 1, docs: KURZ } } });
      if (/krimi/.test(q)) return route.fulfill({ headers: cors, json: { response: { numFound: 1, docs: KRIMI } } });
      if (/language:eng/.test(q)) return route.fulfill({ headers: cors, json: { response: { numFound: 1, docs: SHELF_EN } } });
      // the list without a kind has two pages (24 rows each in the app; here 3 books in all)
      const list = !/subject:/.test(q);
      const kind = /abenteuer OR adventure/.test(q);
      const docs = list && u.searchParams.get('page') === '2' ? PAGE2 : list ? SHELF_DE : kind ? kindDocs : tourDocs;
      return route.fulfill({ headers: cors, json: { response: { numFound: list ? 30 : docs.length, docs } } });
    });
    await context.route(/archive\.org\/metadata\//, (route) => route.fulfill({ headers: cors, json: files(decodeURIComponent(new URL(route.request().url()).pathname.split('/').pop())) }));
    // the first chapter is short (it ends by itself), the others are long; every chapter of the short story is short
    await context.route(/archive\.org\/download\//, (route) => route.fulfill({ status: 200, contentType: 'audio/wav', headers: cors, body: /_01_64kb|kurzgeschichte/.test(route.request().url()) ? SHORT : LONG }));
    // no tour of the fixture: its shelf takes the books of the kind first, and nothing stands twice (impeccable 29.12.2026)
    await page.evaluate(
      () =>
        new Promise((ok, no) => {
          const r = indexedDB.open('pack-generator');
          r.onerror = () => no(r.error);
          r.onsuccess = () => {
            const tx = r.result.transaction('trips', 'readwrite');
            tx.objectStore('trips').clear();
            tx.oncomplete = () => (r.result.close(), ok(true));
            tx.onerror = () => no(tx.error);
          };
        }),
    );
    await settle(page, { sameTrips: false });
  });
  test.afterEach(async () => {
    await context.close();
  });

  test('Reiter Hoerbuecher, Buch abspielen, Kapitel im Player, naechstes Kapitel folgt, Weiterhoeren', async () => {
    await page.goto('./#/hoeren');
    await page.locator('a[data-key="buecher"]').click();
    await expect(page).toHaveURL(/#\/hoeren\?tab=buecher/);
    await expect(page.locator('a[data-key="buecher"]')).toHaveAttribute('aria-current', 'page');
    // the shelves by kind (covers) and the whole list below
    await expect(page.locator('[data-books-shelf="abenteuer"] [data-shelf-book]')).toHaveCount(2);
    const shelf = page.locator('[data-books-all] [data-books-list] [data-book]');
    await expect(shelf).toHaveCount(2);
    await expect(page.locator('[data-books-all]')).toContainText('30 Hörbücher auf Deutsch');
    const book = page.locator('[data-books-all] [data-book="erfundene_bergfahrt_librivox"]');
    await expect(book).toContainText('Erna Beispiel');
    await expect(book).toContainText('2 h 10 min');
    await book.locator('[data-book-play]').click();
    const card = page.locator('[data-podcast-player]');
    await expect(card).toContainText('Erstes Kapitel');
    await expect(card.locator('[data-podcast-chapter]')).toHaveText('Kapitel 1 von 3');
    // the first chapter ends by itself, the second follows
    await expect(card).toContainText('Zweites Kapitel', { timeout: 20_000 });
    await expect(card.locator('[data-podcast-chapter]')).toHaveText('Kapitel 2 von 3');
    await expect(page.locator('[data-books-shelf-list="going"] [data-book="erfundene_bergfahrt_librivox"]')).toBeVisible();
    // the chapter list: each chapter plays on its own
    await book.locator('[data-book-chapters]').click();
    await book.locator('[data-book-list] [data-chapter="3"] [data-chapter-play]').click();
    await expect(card.locator('[data-podcast-chapter]')).toHaveText('Kapitel 3 von 3');
    await expect.poll(() => keptChapter(page, 'erfundene_bergfahrt_librivox')).toBe(3);
    // after a new start the row offers to go on at chapter 3
    await page.reload();
    await expect(page.locator('[data-books-shelf-list="going"] [data-book-play]')).toContainText('Weiter bei Kapitel 3');
  });

  test('Hoerbuch suchen, Stern stellt es ins Regal unter Will ich, loeschen mit Rueckgaengig', async () => {
    await page.goto('./#/hoeren?tab=buecher');
    await expect(page.locator('[data-books-regal]')).toHaveCount(0);
    await page.locator('[data-books-q]').fill('Reise um die Welt');
    await page.locator('[data-books-search]').click();
    const found = page.locator('[data-books-all] [data-book]');
    await expect(found).toHaveCount(1);
    await expect(found).toContainText('Erfundene Reise um die Welt');
    await expect(found).toContainText('7 h 21 min');
    await expect(page.locator('[data-books-chip="q"]')).toContainText('Reise um die Welt');
    // while searching, the shelves stand aside
    await expect(page.locator('[data-books-shelf]')).toHaveCount(0);
    await found.locator('[data-book-star]').click();
    const mine = page.locator('[data-books-shelf-list="want"] [data-book]');
    await expect(mine).toHaveCount(1);
    await expect(page.locator('[data-books-fach]')).toContainText('Will ich 1');
    await expect(found.locator('[data-book-star]')).toHaveAttribute('aria-pressed', 'true');
    await mine.locator('button.dots').click();
    await page.locator('[data-menu="remove"]:visible').click();
    await expect(page.locator('[data-books-regal]')).toHaveCount(0);
    await page.getByRole('button', { name: 'Rückgängig' }).first().click();
    await expect(page.locator('[data-books-shelf-list="want"] [data-book]')).toContainText('Erfundene Reise um die Welt');
  });

  test('Filter Art und Laenge, Chip entfernt den Filter, Mehr laden, Regal oeffnet Buchfenster', async () => {
    await page.goto('./#/hoeren?tab=buecher');
    const all = page.locator('[data-books-all]');
    await expect(all.locator('[data-book]')).toHaveCount(2);
    // more of the list
    await page.locator('[data-books-more]').click();
    await expect(all.locator('[data-book]')).toHaveCount(3);
    await expect(all).toContainText('Die erfundene zweite Seite');
    // a kind (computer: the column left)
    await page.locator('[data-books-filter="art"]').getByRole('radio', { name: 'Krimis' }).click();
    await expect(all.locator('[data-book]')).toHaveCount(1);
    await expect(all).toContainText('Der erfundene Fall');
    await expect(page.locator('[data-books-shelf]')).toHaveCount(0);
    await page.locator('[data-books-chip="art"]').click();
    await expect(page.locator('[data-books-chip]')).toHaveCount(0);
    await expect(page.locator('[data-books-shelf="abenteuer"]')).toBeVisible();
    // a length: only the short book of the list fits
    await page.locator('[data-books-filter="len"]').getByRole('radio', { name: 'Unter 1 h' }).click();
    await expect(all.locator('[data-book]')).toHaveCount(1);
    await expect(all).toContainText('Ein erfundenes Tagebuch');
    await page.locator('[data-books-reset]').click();
    await expect(all.locator('[data-book]')).toHaveCount(2);
    // a cover on a shelf opens the book's window first (text and chapters); «Anhören» plays it
    await page.locator('[data-books-shelf="abenteuer"] [data-shelf-book="erfundene_felsroute_librivox"] button').click();
    const info = page.locator('[data-book-info="erfundene_felsroute_librivox"]');
    await expect(info).toBeVisible();
    await expect(info.locator('[data-book-about]')).toContainText('Gelesen von Erna Beispiel');
    await expect(info.locator('[data-book-info-list] [data-chapter]')).toHaveCount(3);
    await expect(page.locator('[data-podcast-player]')).toHaveCount(0);
    await info.locator('[data-book-info-play]').click();
    await expect(page.locator('[data-podcast-player]')).toContainText('Erstes Kapitel');
    await info.locator('[data-book-info-star]').click();
    await expect(info.locator('[data-book-info-star]')).toHaveAttribute('aria-pressed', 'true');
    await info.locator('.vd-x').click();
    await expect(info).toHaveCount(0);
    await expect(page.locator('[data-books-regal] [data-book="erfundene_felsroute_librivox"]')).toBeVisible();
    await expect(page.locator('[data-books-shelf="abenteuer"] [data-shelf-book="erfundene_felsroute_librivox"]')).toHaveAttribute('data-on', '');
  });

  test('Letztes Kapitel zu Ende: Buch still unter Gehoert, Jahreszeile, Daumen, zurueck zu Will ich', async () => {
    await page.goto('./#/hoeren?tab=buecher');
    await page.locator('[data-books-q]').fill('Kurzgeschichte');
    await page.locator('[data-books-search]').click();
    const found = page.locator('[data-books-all] [data-book="erfundene_kurzgeschichte_librivox"]');
    await expect(found).toBeVisible();
    // the last chapter plays to its end: no question, the book stands under «Gehört»
    await found.locator('[data-book-chapters]').click();
    await found.locator('[data-book-list] [data-chapter="3"] [data-chapter-play]').click();
    const regal = page.locator('[data-books-regal]');
    const done = regal.locator('[data-books-shelf-list="done"] [data-book="erfundene_kurzgeschichte_librivox"]');
    await expect(done).toBeVisible({ timeout: 20_000 });
    await expect(page.locator('dialog[open]')).toHaveCount(0);
    await expect(page.locator('[data-books-fach]')).toContainText('Gehört 1');
    await expect(page.locator('[data-books-fach]')).toContainText('Am Hören 0');
    await expect(regal).toContainText(/\d{4}: 1 Buch gehört/);
    // a thumb is all a heard book keeps; the same again takes it away
    const up = done.locator('[data-book-thumb="up"]');
    await up.click();
    await expect(up).toHaveAttribute('aria-pressed', 'true');
    await done.locator('[data-book-thumb="down"]').click();
    await expect(up).toHaveAttribute('aria-pressed', 'false');
    await expect(done.locator('[data-book-thumb="down"]')).toHaveAttribute('aria-pressed', 'true');
    // the menu moves it back to «Will ich»
    await done.locator('button.dots').click();
    await page.locator('[data-menu="move"]:visible').click();
    await expect(regal.locator('[data-books-shelf-list="done"]')).toHaveCount(0);
    await page.locator('[data-books-fach]').getByRole('radio', { name: /Will ich/ }).click();
    await expect(regal.locator('[data-books-shelf-list="want"] [data-book="erfundene_kurzgeschichte_librivox"]')).toBeVisible();
    // an empty compartment says why and what to do
    await page.locator('[data-books-fach]').getByRole('radio', { name: /Gehört/ }).click();
    await expect(regal).toContainText('Nach dem letzten Kapitel kommt ein Buch von selbst hierher.');
  });

  test('Handy: Filter hinter einer Zeile, Sprache Englisch', async ({ browser }, info) => {
    const phoneCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/Zurich', serviceWorkers: 'block', baseURL: info.project.use.baseURL, permissions: [], isMobile: true, hasTouch: true });
    const p = await phoneCtx.newPage();
    await start(p, phoneCtx, info, { lang: 'de' });
    await phoneCtx.route(/itunes\.apple\.com\/(search|lookup)/, (route) => route.fulfill({ headers: cors, json: { resultCount: 0, results: [] } }));
    await phoneCtx.route(/archive\.org\/advancedsearch\.php/, (route) => {
      const q = new URL(route.request().url()).searchParams.get('q') ?? '';
      const docs = /language:eng/.test(q) ? (/subject:/.test(q) ? [] : SHELF_EN) : /subject:/.test(q) ? [] : SHELF_DE; // nothing is on a shelf and in the list
      return route.fulfill({ headers: cors, json: { response: { numFound: docs.length, docs } } });
    });
    await p.goto('./#/hoeren?tab=buecher');
    const filters = p.locator('details[data-books-filters]');
    await expect(filters).toBeVisible();
    await expect(p.locator('[data-books-filter="lang"]')).toBeHidden();
    await p.locator('[data-books-filters-open]').click();
    await p.locator('[data-books-filter="lang"]').getByRole('radio', { name: 'Englisch' }).click();
    await expect(p.locator('[data-books-all] [data-book]')).toHaveCount(1);
    await expect(p.locator('[data-books-all]')).toContainText('An Invented Voyage');
    await expect(p.locator('[data-books-filters-open]')).toContainText('Englisch');
    expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await phoneCtx.close();
  });

  test('Archiv antwortet nicht: ruhiger Hinweis mit Nochmals', async () => {
    await context.unroute(/archive\.org\/advancedsearch\.php/);
    await context.route(/archive\.org/, (route) => route.abort());
    await page.goto('./#/hoeren?tab=buecher');
    await expect(page.getByText('Die Hörbücher liessen sich nicht laden.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Nochmals' })).toBeVisible();
  });

  test('Tour in zwei Tagen: Regal passt zur Tour oben, Fenster laedt die Kapitel fuer die Fahrt aufs Handy', async () => {
    // a planned tour in two days with 2 h riding (fictional)
    await page.evaluate(
      () =>
        new Promise((ok, no) => {
          const d = new Date(Date.now() + 2 * 864e5);
          const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
          const r = indexedDB.open('pack-generator');
          r.onerror = () => no(r.error);
          r.onsuccess = () => {
            const tx = r.result.transaction('trips', 'readwrite');
            tx.objectStore('trips').clear(); // only this tour, so it is the next one
            tx.objectStore('trips').put({ id: 'test_data_tourbuch', title: 'test_data_ Tourbuch-Runde', domain: 'bikepacking', startDate: day, days: 1, hours: 2, status: 'planned', entries: [], createdAt: new Date().toISOString() });
            tx.oncomplete = () => (r.result.close(), ok(true));
            tx.onerror = () => no(tx.error);
          };
        }),
    );
    tourDocs = SHELF_DE;
    kindDocs = [];
    await page.goto('./#/hoeren?tab=buecher');
    const shelf = page.locator('[data-books-tour]');
    await expect(shelf).toContainText('Passt zu deiner Tour am');
    // about as long as the ride first, the short one after it
    await expect(shelf.locator('[data-shelf-book]')).toHaveCount(2);
    await expect(shelf.locator('[data-shelf-book]').first()).toHaveAttribute('data-shelf-book', 'erfundene_bergfahrt_librivox');
    await expect(shelf.locator('[data-shelf-note]').first()).toHaveText('Etwa eine Fahrt');
    await expect(shelf.locator('[data-shelf-note]').nth(1)).toHaveText('Kürzer als die Fahrt');
    // the window: the chapters for the ride, kept on the phone
    await shelf.locator('[data-shelf-book] button').first().click();
    const dlg = page.locator('[data-book-info="erfundene_bergfahrt_librivox"]');
    const ride = dlg.locator('[data-book-ride]');
    await expect(ride.locator('[data-book-ride-line]')).toContainText('Für deine Tour am');
    await expect(ride.locator('[data-book-ride-line]')).toContainText('3 Kapitel');
    await ride.locator('[data-book-ride-keep]').click();
    await expect(ride.locator('[data-book-ride-line]')).toContainText('3 Kapitel sind auf dem Handy', { timeout: 20_000 });
    await expect(ride.locator('[data-book-ride-keep]')).toHaveCount(0);
    // filtered: the tour shelf goes, like the other shelves
    await dlg.locator('.vd-x').click();
    // «Alle zeigen» can be read: enough contrast against the page (impeccable 22.12.: it had the colour of the background)
    const contrast = await page.locator('[data-books-shelf-all="krimi"]').evaluate((el) => {
      const rgb = (s) => (s.match(/[\d.]+/g) || []).slice(0, 4).map(Number);
      let bg = el;
      while (bg && (rgb(getComputedStyle(bg).backgroundColor)[3] === 0 || getComputedStyle(bg).backgroundColor === 'transparent')) bg = bg.parentElement;
      const lum = ([r, g, b]) => [r, g, b].map((v) => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
      const a = lum(rgb(getComputedStyle(el).color));
      const b = lum(rgb(getComputedStyle(bg || document.body).backgroundColor));
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    });
    expect(contrast).toBeGreaterThanOrEqual(4.5);
    await page.locator('[data-books-shelf-all="krimi"]').click();
    await expect(page.locator('[data-books-tour]')).toHaveCount(0);
  });
});
