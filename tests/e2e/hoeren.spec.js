// Bereich: Kochen und Alltag
// «Hören» (Noah 05.12.2026): die Seite #/hoeren und die Zeile «Heute hören». Apples Verzeichnis wird nachgebildet (erfundene Folgen), nichts geht ins Netz.
// Prüft: Folgen je Thema, Filter (Golf fliegt raus), «Mehr laden», Merken mit Rückgängig, Themen-Fenster (Suchwörter ändern, Thema vorschlagen), die Zeile auf Heute.
import { test, expect } from './clock.js';
import { start } from './gesamttest/lib.js';
import { settle } from './settle.js';

let ref = Date.now(); // der Tag der Seite (die Test-Uhr steht nicht auf dem echten Tag)
const day = (offset) => {
  const d = new Date(ref);
  d.setDate(d.getDate() - offset);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T08:00:00Z`;
};
const ep = (id, title, show, min, ago, genre, desc) => ({ wrapperType: 'podcastEpisode', kind: 'podcast-episode', trackId: id, trackName: title, collectionId: 500 + (id % 7), collectionName: show, trackTimeMillis: min * 60000, releaseDate: day(ago), genres: [{ name: genre }], description: desc });
const TEXT = 'Eine erfundene Folge über Training und Erholung im Winter, mit ein paar Tipps für den Alltag.';
const base = (n) => Array.from({ length: n }, (_, i) => ep(9000 + i, `Testfolge Rad ${i + 1}`, `Testsendung ${i}`, 30 + i, i + 1, 'Sports', TEXT));
const rowsOf = () => ({
  Bikepacking: base(2),
  'Ultracycling Rennen': [],
  Radtraining: base(5),
  'cycling training': [],
  'Erholung Regeneration': [ep(8001, 'Golf und Erholung im Winter, für dich und für alle', 'Golfsendung', 40, 1, 'Sports', TEXT), ep(8002, 'Ruhe finden nach dem langen Tag, mit dir und der Natur', 'Ruhesendung', 25, 2, 'Mental Health', TEXT)],
  'Schlaf Entspannung': [],
});
const rowsFor = (term, limit) => {
  const rows = rowsOf()[term] ?? [];
  const more = term === 'Radtraining' && limit >= 100 ? Array.from({ length: 4 }, (_, i) => ep(9100 + i, `Zusatzfolge Rad ${i + 1}`, `Zusatzsendung ${i}`, 35, 10 + i, 'Sports', TEXT)) : [];
  return { resultCount: rows.length + more.length, results: [...rows, ...more] };
};

test.describe('Hoeren Seite und Heute-Zeile', () => {
  let page;
  let context;
  // eine eigene Umgebung am Computer (1440×800); die Folgen tragen Daten relativ zum Tag der Seite
  test.beforeEach(async ({ browser }, info) => {
    context = await browser.newContext({ viewport: { width: 1440, height: 800 }, timezoneId: 'Europe/Zurich', serviceWorkers: 'block', baseURL: info.project.use.baseURL });
    page = await context.newPage();
    await start(page, context, info, { lang: 'de' });
    await context.route(/itunes\.apple\.com\/search/, (route) => {
      const u = new URL(route.request().url()).searchParams;
      return route.fulfill({ json: u.get('entity') === 'podcastEpisode' ? rowsFor(u.get('term'), Number(u.get('limit'))) : { resultCount: 1, results: [{ collectionId: 777, collectionName: 'Erfundene Sendung', artistName: 'Test' }] } });
    });
    await context.route(/itunes\.apple\.com\/lookup/, (route) => route.fulfill({ json: { resultCount: 0, results: [] } }));
    await settle(page);
    ref = await page.evaluate(() => Date.now());
  });
  test.afterEach(async () => {
    await context.close();
  });

  test('Folgen je Thema, Filter, Mehr laden und Merken mit Rueckgaengig', async () => {
    await page.goto('./#/hoeren');
    const rad = page.locator('[data-shelf="training"]');
    await expect(rad.locator('[data-episode]')).toHaveCount(3);
    await expect(rad.locator('[data-episode]').first()).toContainText('Testfolge Rad 1');
    // der Filter: die Folge mit «Golf» im Titel erscheint im Thema Erholung nicht
    const erholung = page.locator('[data-shelf="erholung"]');
    await expect(erholung).toContainText('Ruhe finden nach dem langen Tag');
    await expect(erholung).not.toContainText('Golf und Erholung');
    // Mehr laden (Noah 21.12.2026): darunter mehr Folgen, wenn sie aufgebraucht sind, die tiefere Suche; am Ende sagt eine Zeile, dass alle da sind
    await rad.locator('[data-hoeren-more]').click();
    await expect(rad.locator('[data-episode]')).toHaveCount(8);
    await expect(rad.locator('[data-episode]').first()).toContainText('Testfolge Rad 1');
    await expect(rad).toContainText('Zusatzfolge Rad 1');
    await rad.locator('[data-hoeren-more]').click();
    await expect(rad.locator('[data-episode]')).toHaveCount(9);
    await expect(rad.locator('[data-hoeren-more]')).toHaveCount(0);
    await expect(rad.locator('[data-hoeren-all]')).toBeVisible();
    // Merken: oben unter «Für später gemerkt», mit Rückgängig
    await rad.locator('[data-episode] button[aria-haspopup]').first().click();
    await page.getByRole('menuitem', { name: /Für später merken/ }).first().click();
    await expect(page.locator('[data-hoeren-list]').first().locator('[data-episode]')).toHaveCount(1);
  });

  test('Suche ueber alle Podcasts, Fenster einer Sendung mit allen Folgen und Mehr laden', async () => {
    // the show 777 has 25 episodes in the directory (fictional)
    await context.route(/itunes\.apple\.com\/lookup/, (route) => {
      const id = new URL(route.request().url()).searchParams.get('id');
      if (id !== '777') return route.fulfill({ json: { resultCount: 0, results: [] } });
      const eps = Array.from({ length: 25 }, (_, i) => ({ ...ep(7000 + i, `Sendungsfolge ${i + 1}`, 'Erfundene Sendung', 30, i + 1, 'Sports', TEXT), collectionId: 777 }));
      return route.fulfill({ json: { resultCount: 26, results: [{ wrapperType: 'track', collectionId: 777, collectionName: 'Erfundene Sendung', artistName: 'Test' }, ...eps] } });
    });
    await page.goto('./#/hoeren');
    await page.locator('[data-pod-q]').fill('Radtraining');
    await page.locator('[data-pod-go]').click();
    const res = page.locator('[data-pod-results]');
    await expect(res).toContainText('Treffer für «Radtraining»');
    await expect(res.locator('[data-episode]')).toHaveCount(5);
    // a show opens its window with all its episodes, 20 at a time
    await res.locator('[data-pod-show="777"]').click();
    const sheet = page.locator('[data-sendung="777"]');
    await expect(sheet.locator('[data-sendung-count]')).toContainText('25 Folgen');
    await expect(sheet.locator('[data-episode]')).toHaveCount(20);
    await sheet.locator('[data-sendung-more]').click();
    await expect(sheet.locator('[data-episode]')).toHaveCount(25);
    await expect(sheet.locator('[data-sendung-more]')).toHaveCount(0);
    await sheet.locator('[data-sendung-fav]').click();
    await expect(sheet.locator('[data-sendung-fav]')).toHaveAttribute('aria-pressed', 'true');
    await sheet.locator('.vd-x').click();
    await expect(sheet).toHaveCount(0);
    await page.locator('[data-pod-clear]').click();
    await expect(res).toHaveCount(0);
    // from an episode of a topic: … › All episodes of the show
    const rad = page.locator('[data-shelf="training"]');
    await rad.locator('[data-episode] button[aria-haspopup]').first().click();
    await page.getByRole('menuitem', { name: /Alle Folgen der Sendung/ }).click();
    await expect(page.locator('[data-sendung] [data-sendung-empty]')).toBeVisible();
  });

  test('Aeltere Folgen aus dem Feed und Sendungen von fyyd im Fenster', async () => {
    // Apple lists 3 episodes of the show 778; its own feed (through our server) has 2 more, one of them double
    const LOOK = /itunes\.apple\.com\/lookup/;
    const SERVER = /packgen-three\.vercel\.app\/api\/lake\?action=(feed|fyyd)/;
    const FIND = /itunes\.apple\.com\/search/;
    const look = (route) => {
      const id = new URL(route.request().url()).searchParams.get('id');
      if (id !== '778') return route.fulfill({ json: { resultCount: 0, results: [] } });
      const eps = Array.from({ length: 3 }, (_, i) => ({ ...ep(7800 + i, `Neue Folge ${i + 1}`, 'Feed-Sendung', 30, i + 1, 'Sports', TEXT), collectionId: 778 }));
      return route.fulfill({ json: { resultCount: 4, results: [{ wrapperType: 'track', collectionId: 778, collectionName: 'Feed-Sendung', artistName: 'Test', feedUrl: 'https://feeds.example.test/778' }, ...eps] } });
    };
    const asked = [];
    const server = (route) => {
      const q = new URL(route.request().url()).searchParams;
      asked.push(q.toString());
      if (q.get('action') === 'feed') {
        return route.fulfill({ json: { id: '778', name: 'Feed-Sendung', eps: [
          { id: 'fdup', title: 'Neue Folge 1', date: '2026-01-01', min: 30, audio: 'https://audio.example.test/x.mp3', text: '' },
          { id: 'f1', title: 'Alte Folge A', date: '2019-05-01', min: 40, audio: 'https://audio.example.test/a.mp3', text: '' },
          { id: 'f2', title: 'Alte Folge B', date: '2018-05-01', min: 41, audio: 'https://audio.example.test/b.mp3', text: '' },
        ] } });
      }
      if (q.get('q')) return route.fulfill({ json: { shows: [{ id: '12', name: 'Velo-Gespraeche', maker: 'Erfunden', art: '', lang: 'de', n: 3, url: '' }] } });
      const page0 = q.get('page') === '0';
      return route.fulfill({ json: { id: '12', name: 'Velo-Gespraeche', maker: 'Erfunden', art: '', n: 3, url: '', next: page0 ? 1 : null, eps: page0
        ? [{ id: 'y1', title: 'fyyd Folge 1', date: '2025-02-01', min: 20, audio: 'https://audio.example.test/y1.mp3', text: '' }, { id: 'y2', title: 'fyyd Folge 2', date: '2025-01-01', min: 20, audio: 'https://audio.example.test/y2.mp3', text: '' }]
        : [{ id: 'y3', title: 'fyyd Folge 3', date: '2024-01-01', min: 20, audio: 'https://audio.example.test/y3.mp3', text: '' }] } });
    };
    const find = (route) => {
      const entity = new URL(route.request().url()).searchParams.get('entity');
      if (entity === 'podcast') return route.fulfill({ json: { resultCount: 1, results: [{ wrapperType: 'track', collectionId: 778, collectionName: 'Feed-Sendung', artistName: 'Test' }] } });
      return route.fulfill({ json: { resultCount: 0, results: [] } });
    };
    await page.route(LOOK, look);
    await page.route(SERVER, server);
    await page.route(FIND, find);
    await page.goto('./#/hoeren');
    await page.locator('[data-pod-q]').fill('Velo');
    await page.locator('[data-pod-go]').click();
    const res = page.locator('[data-pod-results]');
    // Apple's show first, then the one only fyyd knows
    await expect(res.locator('[data-pod-show]')).toHaveCount(2);
    await expect(res.locator('[data-pod-show="fy12"]')).toContainText('fyyd');
    await res.locator('[data-pod-show="778"]').click();
    const sheet = page.locator('[data-sendung="778"]');
    await expect(sheet.locator('[data-episode]')).toHaveCount(3);
    await sheet.locator('[data-sendung-older]').click();
    await expect(sheet.locator('[data-episode]')).toHaveCount(5);
    await expect(sheet.locator('[data-episode]').last()).toContainText('Alte Folge B');
    await expect(sheet.locator('[data-sendung-end]')).toBeVisible();
    await expect(sheet.locator('[data-sendung-older]')).toHaveCount(0);
    expect(asked).toContain('action=feed&id=778');
    await sheet.locator('.vd-x').click();
    // a show of fyyd: page by page, no favourite star (favourites are asked at Apple)
    await res.locator('[data-pod-show="fy12"]').click();
    const fy = page.locator('[data-sendung="fy12"]');
    await expect(fy.locator('[data-episode]')).toHaveCount(2);
    await expect(fy.locator('[data-sendung-fav]')).toHaveCount(0);
    await expect(fy.locator('[data-episode-fav]')).toHaveCount(0);
    await fy.locator('[data-sendung-older]').click();
    await expect(fy.locator('[data-episode]')).toHaveCount(3);
    await expect(fy.locator('[data-sendung-end]')).toBeVisible();
    await fy.locator('.vd-x').click();
    await page.locator('[data-pod-clear]').click();
    await page.unroute(LOOK, look);
    await page.unroute(SERVER, server);
    await page.unroute(FIND, find);
  });

  test('Themen-Fenster: Suchwoerter aendern, Thema vorschlagen, Heute-Zeile abwaehlen', async () => {
    await page.goto('./#/hoeren');
    await page.locator('[data-hoeren-manage]').click();
    const sheet = page.locator('[data-themen-sheet]');
    await expect(sheet.locator('[data-themen-suggested] li')).toHaveCount(5);
    await sheet.locator('[data-themen-suggested] li').first().getByRole('button', { name: /Hinzufügen/ }).click();
    await expect(sheet.locator('button.row', { hasText: 'Laufen' })).toBeVisible();
    await sheet.locator('button.row', { hasText: 'Training' }).first().click();
    await sheet.locator('[data-themen-terms]').fill('Radtraining, Zwift');
    await sheet.locator('[data-themen-terms]').blur();
    await sheet.getByText('Alle Themen').click();
    await expect(sheet.locator('button.row', { hasText: 'Radtraining, Zwift' })).toBeVisible();
    await sheet.locator('[data-hoeren-off] input').uncheck();
    await sheet.getByRole('button', { name: /Fertig/ }).click();
    await page.goto('./#/');
    await settle(page);
    await expect(page.locator('[data-hoeren-heute]')).toHaveCount(0);
  });

  test('Heute-Zeile: ein Vorschlag, Andere, Heute nicht', async () => {
    await page.goto('./#/hoeren');
    await expect(page.locator('[data-shelf="training"] [data-episode]').first()).toBeVisible(); // die Antwort liegt jetzt im Speicher
    await page.goto('./#/');
    await settle(page);
    const zeile = page.locator('[data-hoeren-heute]');
    await expect(zeile).toBeVisible({ timeout: 20_000 });
    const erste = await zeile.locator('a.row b').innerText();
    await zeile.locator('[data-hoeren-other-one]').click();
    await expect(zeile.locator('a.row b')).not.toHaveText(erste);
    await zeile.locator('[data-hoeren-hide]').click();
    await expect(zeile).toHaveCount(0);
  });
});
