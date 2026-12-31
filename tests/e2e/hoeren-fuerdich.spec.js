// Bereich: Kochen und Alltag
// «Hören» › Hörbücher › «Für dich» und das Tour-Regal nach dem Ort (Hörbuch-Idee 4, Noah 22.12.2026 «Eigenes Regal 'Für dich' oben»,
// «Auch dieselbe Stimme», «Daumen hoch und Gehört», «Ort zuerst, dann Art»): ein gehörtes Buch mit Daumen hoch bringt Bücher vom selben
// Autor, mit derselben Stimme und von derselben Art; ein Daumen runter nimmt das Regal weg; eine Tour mit Ort zeigt zuerst Bücher zum Ort.
// Das Internet Archive wird nachgebildet (erfundene Bücher und Namen), nichts geht ins Netz.
import { test, expect } from './clock.js';
import { start } from './gesamttest/lib.js';
import { settle } from './settle.js';

const doc = (id, title, creator, runtime = '2:10:00') => ({ identifier: id, title, creator, runtime });
const LIKED = doc('erfundene_bergfahrt_librivox', 'Die erfundene Bergfahrt', 'Erna Beispiel');
const SHELF = [LIKED, doc('erfundenes_tagebuch_librivox', 'Ein erfundenes Tagebuch', 'Otto Muster', '45:00')];
const BY_AUTHOR = [LIKED, doc('erfundene_talfahrt_librivox', 'Die erfundene Talfahrt', 'Erna Beispiel')];
const BY_VOICE = [doc('erfundene_seereise_librivox', 'Die erfundene Seereise', 'Hans Erfunden')];
const BY_KIND = [doc('erfundene_maerchenreise_librivox', 'Eine erfundene Märchenreise', 'Sara Fiktiv')];
const BY_PLACE = [doc('erfundenes_engadin_librivox', 'Erfundene Tage im Engadin', 'Lea Probe', '2:00:00')];
const cors = { 'access-control-allow-origin': '*' };
const asked = [];
let shelfDocs = []; // the books the kind shelves (and the kind part of a tour) get: none, unless a test needs them

test.describe('Hoeren Fuer dich und Ort der Tour', () => {
  let page;
  let context;
  test.beforeEach(async ({ browser }, info) => {
    asked.length = 0;
    shelfDocs = [];
    context = await browser.newContext({ viewport: { width: 1440, height: 800 }, timezoneId: 'Europe/Zurich', serviceWorkers: 'block', baseURL: info.project.use.baseURL, permissions: [] });
    page = await context.newPage();
    await start(page, context, info, { lang: 'de' });
    await context.route(/itunes\.apple\.com\/(search|lookup)/, (route) => route.fulfill({ headers: cors, json: { resultCount: 0, results: [] } }));
    await context.route(/archive\.org\/advancedsearch\.php/, (route) => {
      const q = new URL(route.request().url()).searchParams.get('q') ?? '';
      asked.push(q);
      const docs = /creator:\("Erna Beispiel"\)/.test(q)
        ? BY_AUTHOR
        : /description:\("by Otto Muster"\)/.test(q)
          ? BY_VOICE
          : /title:\(Engadin/.test(q)
            ? BY_PLACE
            : /subject:\(märchen/.test(q)
              ? BY_KIND
              : /subject:/.test(q)
                ? shelfDocs // no shelf of a kind: the books stand in the list (impeccable 29.12.2026: nothing twice)
                : SHELF;
      return route.fulfill({ headers: cors, json: { response: { numFound: docs.length, docs } } });
    });
    // the liked book: read by an invented voice, a fairy tale by its keywords
    await context.route(/archive\.org\/metadata\//, (route) =>
      route.fulfill({
        headers: cors,
        json: {
          metadata: { identifier: LIKED.identifier, creator: 'Erna Beispiel', description: 'LibriVox recording of a test. Read in German by Otto Muster.', subject: 'librivox; Märchen' },
          files: [{ name: 'a_01_64kb.mp3', title: 'Eins', length: '10:00', track: '1' }],
        },
      }),
    );
    await settle(page);
  });
  test.afterEach(async () => {
    await context.close();
  });

  test('Gehoert mit Daumen hoch: Regal Fuer dich mit Autor, Stimme und Art, Daumen runter nimmt es weg', async () => {
    await page.goto('./#/hoeren?tab=buecher');
    await expect(page.locator('[data-books-foryou]')).toHaveCount(0);
    const row = page.locator(`[data-books-all] [data-book="${LIKED.identifier}"]`);
    await row.locator('[data-book-star]').click();
    const want = page.locator(`[data-books-shelf-list="want"] [data-book="${LIKED.identifier}"]`);
    await want.locator('button.dots').click();
    await page.locator('[data-menu="move"]:visible').click();
    await page.locator('[data-books-fach]').getByRole('radio', { name: /Gehört/ }).click();
    const done = page.locator(`[data-books-shelf-list="done"] [data-book="${LIKED.identifier}"]`);
    await done.locator('[data-book-thumb="up"]').click();
    const shelf = page.locator('[data-books-foryou]');
    await expect(shelf).toContainText('Für dich');
    await expect(shelf).toContainText('Ähnlich wie «Die erfundene Bergfahrt»');
    // author first, then the voice, then the kind; the liked book itself never
    const tiles = shelf.locator('[data-shelf-book]');
    await expect(tiles).toHaveCount(3);
    await expect(tiles.nth(0)).toHaveAttribute('data-shelf-book', 'erfundene_talfahrt_librivox');
    await expect(tiles.nth(0).locator('[data-shelf-note]')).toHaveText('Von Erna Beispiel');
    await expect(tiles.nth(1).locator('[data-shelf-note]')).toHaveText('Gelesen von Otto Muster');
    await expect(tiles.nth(2).locator('[data-shelf-note]')).toHaveText('Wie deine Märchen und Sagen');
    // the rail scrolls inside, the page does not get wider
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    // only names and kinds went out
    expect(asked.some((q) => q.includes('creator:("Erna Beispiel")'))).toBe(true);
    // a cover opens the book's window
    await tiles.nth(1).locator('button').click();
    await expect(page.locator('[data-book-info="erfundene_seereise_librivox"]')).toBeVisible();
    await page.locator('[data-book-info="erfundene_seereise_librivox"] .vd-x').click();
    // a thumb down: nothing left to learn from, the shelf goes
    await done.locator('[data-book-thumb="down"]').click();
    await expect(shelf).toHaveCount(0);
  });

  test('Tour mit Ort: zuerst Buecher zum Ort, dann zur Art der Tour', async () => {
    shelfDocs = SHELF;
    await page.evaluate(
      () =>
        new Promise((ok, no) => {
          const d = new Date(Date.now() + 2 * 864e5);
          const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
          const r = indexedDB.open('pack-generator');
          r.onerror = () => no(r.error);
          r.onsuccess = () => {
            const tx = r.result.transaction('trips', 'readwrite');
            tx.objectStore('trips').clear();
            tx.objectStore('trips').put({
              id: 'test_data_ortbuch',
              title: 'test_data_ Ort-Runde',
              domain: 'bikepacking',
              startDate: day,
              days: 1,
              hours: 2,
              status: 'planned',
              place: { name: 'Engadin', lat: 46.5, lon: 9.8 },
              entries: [],
              createdAt: new Date().toISOString(),
            });
            tx.oncomplete = () => (r.result.close(), ok(true));
            tx.onerror = () => no(tx.error);
          };
        }),
    );
    await page.goto('./#/hoeren?tab=buecher');
    const shelf = page.locator('[data-books-tour]');
    await expect(shelf).toContainText('zuerst Bücher zu «Engadin, Alpen, Schweiz», dann Abenteuer und Reisen');
    await expect(shelf.locator('[data-shelf-book]').first()).toHaveAttribute('data-shelf-book', 'erfundenes_engadin_librivox');
    await expect(shelf.locator('[data-shelf-book]').first()).toHaveAttribute('data-shelf-place', '');
    // then the books of the kind of the tour
    await expect(shelf.locator('[data-shelf-book]')).toHaveCount(3);
    await expect(shelf.locator('[data-shelf-book]').nth(1)).not.toHaveAttribute('data-shelf-place', '');
    expect(asked.some((q) => q.includes('title:(Engadin OR Alpen OR Schweiz) OR subject:(Engadin OR Alpen OR Schweiz)') && !q.includes('description'))).toBe(true);
  });
});
