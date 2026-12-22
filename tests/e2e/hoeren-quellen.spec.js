// Bereich: Kochen und Alltag
// «Hören» › Hörbücher mit mehr Quellen (Noah 21.12.2026, Paket E): Quelle waehlen (Hoerspiele der Sender, Kinder und Schlaf, Old Time Radio), vorleser.net als Link.
// Das Internet Archive und das Podcast-Verzeichnis werden nachgebildet (erfundene Sendungen), nichts geht ins Netz.
import { test, expect } from './clock.js';
import { start } from './gesamttest/lib.js';
import { settle } from './settle.js';

const cors = { 'access-control-allow-origin': '*' };
// host: the server of the show; the real directory names no maker, the address of the feed tells it
const ep = (id, title, host, day, min = 40) => ({
  wrapperType: 'podcastEpisode',
  trackId: id,
  collectionId: 700 + (id % 3),
  collectionName: `Hoerspiel ${host}`,
  feedUrl: `https://feeds.${host}/podcast.xml`,
  trackName: title,
  trackTimeMillis: min * 60000,
  releaseDate: `2026-11-${String(day).padStart(2, '0')}T05:00:00Z`,
  episodeUrl: `https://media.${host}/${id}.mp3`,
  description: 'Ein erfundenes Hoerspiel fuer den Test, lang genug, damit der Text angezeigt wird.',
});
// 30 plays of the invented station SRF, 2 of Deutschlandfunk, one of a stranger (must not show)
const SRF = Array.from({ length: 30 }, (_, i) => ep(1000 + i, `SRF Hoerspiel ${String(i + 1).padStart(2, '0')}`, 'srf.ch', (i % 28) + 1, i === 3 ? 20 : 45));
const DLF = [ep(2001, 'DLF Nachtstueck', 'dradio.de', 5, 55), ep(2002, 'DLF Kurzstueck', 'dradio.de', 6, 12)];
const STRANGER = [ep(3001, 'Fremde Folge', 'anchor.fm', 20)];
const KIDS = [ep(4001, 'Der erfundene Drache', 'letscast.fm', 3, 14), ep(4002, 'Schlaf gut, kleiner Bär', 'letscast.fm', 4, 10)];
const OTR = [
  { identifier: 'erfundener_otr_krimi', title: 'Der erfundene Detektiv', creator: 'Old Time Radio Researchers Group' },
  { identifier: 'erfundener_otr_western', title: 'Der erfundene Sheriff', creator: 'Old Time Radio Researchers Group' },
];
const otrFiles = (id) => ({
  metadata: { identifier: id, description: 'Erfundene Sendung. Eine Reihe aus dem goldenen Zeitalter des Radios.' },
  files: [
    { name: `${id}_49-06-10_ep001_Der_erste_Fall.mp3`, source: 'original', length: '1783.69', track: '01' },
    { name: `${id}_49-06-17_ep002_Der_zweite_Fall.mp3`, source: 'original', title: 'Der zweite Fall', length: '1767.96', track: '02' },
    { name: `${id}_small.mp3`, source: 'derivative', length: '1783.69' },
  ],
});

async function routes(context) {
  await context.route(/itunes\.apple\.com\/lookup/, (route) => route.fulfill({ headers: cors, json: { resultCount: 0, results: [] } }));
  await context.route(/itunes\.apple\.com\/search/, (route) => {
    const term = new URL(route.request().url()).searchParams.get('term') ?? '';
    const results = /SRF/.test(term) ? [...SRF, ...STRANGER] : /Deutschlandfunk/.test(term) ? DLF : /Einschlaf|Gute Nacht/.test(term) ? KIDS.slice(1) : /Kinder/.test(term) ? KIDS : [];
    return route.fulfill({ headers: cors, json: { resultCount: results.length, results } });
  });
  await context.route(/archive\.org\/advancedsearch\.php/, (route) => {
    const q = new URL(route.request().url()).searchParams.get('q') ?? '';
    const docs = /oldtimeradio/.test(q) ? (/western/.test(q) ? OTR.slice(1) : OTR) : [];
    return route.fulfill({ headers: cors, json: { response: { numFound: docs.length, docs } } });
  });
  await context.route(/archive\.org\/metadata\//, (route) => route.fulfill({ headers: cors, json: otrFiles(decodeURIComponent(new URL(route.request().url()).pathname.split('/').pop())) }));
}

test.describe('Hoeren Quellen', () => {
  let page;
  let context;
  test.beforeEach(async ({ browser }, info) => {
    context = await browser.newContext({ viewport: { width: 1440, height: 800 }, timezoneId: 'Europe/Zurich', serviceWorkers: 'block', baseURL: info.project.use.baseURL, permissions: [] });
    page = await context.newPage();
    await start(page, context, info, { lang: 'de' });
    await routes(context);
    await settle(page);
  });
  test.afterEach(async () => {
    await context.close();
  });

  test('Hoerspiele der Sender: nur die Sender, neueste zuerst, Mehr laden, Sender waehlen, Laenge, Folge spielt', async () => {
    await page.goto('./#/hoeren?tab=buecher');
    const src = page.locator('[data-books-filter="src"]');
    await expect(src.getByRole('radio', { name: 'Hörbücher' })).toHaveAttribute('aria-checked', 'true');
    // the start is as before: the books' filters
    await expect(page.locator('[data-books-filter="lang"]')).toBeVisible();
    await src.getByRole('radio', { name: 'Hörspiele' }).click();
    // other rows: the station (instead of kind), the length; no language, no order
    await expect(page.locator('[data-books-filter="lang"]')).toHaveCount(0);
    await expect(page.locator('[data-books-filter="sort"]')).toHaveCount(0);
    await expect(page.locator('[data-books-filter="art"]').getByRole('radio', { name: 'SRF' })).toBeVisible();
    await expect(page.locator('[data-books-shelf]')).toHaveCount(0);
    const list = page.locator('[data-books-plays] [data-episode]');
    await expect(list).toHaveCount(24);
    await expect(page.locator('[data-books-all]')).toContainText('Neueste zuerst');
    await expect(page.locator('[data-books-plays]')).not.toContainText('Fremde Folge');
    await page.locator('[data-books-more]').click();
    await expect(list).toHaveCount(32); // 30 of SRF and 2 of Deutschlandfunk
    await expect(page.locator('[data-books-more]')).toHaveCount(0);
    // one station
    await page.locator('[data-books-filter="art"]').getByRole('radio', { name: 'Deutschlandfunk' }).click();
    await expect(list).toHaveCount(2);
    await expect(page.locator('[data-books-chip="art"]')).toContainText('Deutschlandfunk');
    // the length: only the long one
    await page.locator('[data-books-filter="len"]').getByRole('radio', { name: 'Unter 1 h' }).click();
    await expect(list).toHaveCount(2);
    await page.locator('[data-books-chip="art"]').click();
    await expect(page.locator('[data-books-chip="art"]')).toHaveCount(0);
    // an episode is played in the player of the page
    const first = list.first();
    await first.locator('[data-episode-play]').click();
    await expect(page.locator('[data-podcast-player]')).toContainText('Hoerspiel');
  });

  test('Kinder und Schlaf: Einschlafen waehlen, Suchwort', async () => {
    await page.goto('./#/hoeren?tab=buecher');
    await page.locator('[data-books-filter="src"]').getByRole('radio', { name: 'Kinder und Schlaf' }).click();
    const list = page.locator('[data-books-plays] [data-episode]');
    await expect(list).toHaveCount(2);
    await page.locator('[data-books-filter="art"]').getByRole('radio', { name: 'Zum Einschlafen' }).click();
    await expect(list).toHaveCount(1);
    await expect(list.first()).toContainText('Schlaf gut, kleiner Bär');
    await expect(page.locator('[data-books-note]')).toContainText('Podcast-Verzeichnis');
  });

  test('Old Time Radio: Sendungen aus dem Archiv, Kapitel nach den Dateien benannt, keine Sprach- und Laengenzeile', async () => {
    await page.goto('./#/hoeren?tab=buecher');
    await page.locator('[data-books-filter="src"]').getByRole('radio', { name: 'Old Time Radio' }).click();
    await expect(page.locator('[data-books-filter="lang"]')).toHaveCount(0);
    await expect(page.locator('[data-books-filter="len"]')).toHaveCount(0);
    await expect(page.locator('[data-books-shelf]')).toHaveCount(0);
    const rows = page.locator('[data-books-all] [data-books-list] [data-book]');
    await expect(rows).toHaveCount(2);
    await expect(page.locator('[data-books-all]')).toContainText('2 Radiosendungen');
    await rows.first().locator('[data-book-chapters]').click();
    const chapters = rows.first().locator('[data-book-list] [data-chapter]');
    await expect(chapters).toHaveCount(2); // the small copy is not a recording of its own
    await expect(chapters.nth(0)).toContainText('ep001 Der erste Fall');
    await expect(chapters.nth(1)).toContainText('Der zweite Fall');
    await page.locator('[data-books-filter="art"]').getByRole('radio', { name: 'Western' }).click();
    await expect(rows).toHaveCount(1);
    await expect(rows.first()).toContainText('Der erfundene Sheriff');
  });

  test('vorleser.net ist ein Link am Ende', async () => {
    await page.goto('./#/hoeren?tab=buecher');
    const link = page.locator('[data-books-link="vorleser"]');
    await expect(link).toHaveAttribute('href', 'https://www.vorleser.net/');
    await expect(link).toHaveAttribute('target', '_blank');
  });

  test('Verzeichnis antwortet nicht: ruhiger Hinweis mit Nochmals', async () => {
    await context.unroute(/itunes\.apple\.com\/search/);
    await context.route(/itunes\.apple\.com\/search/, (route) => route.abort());
    await page.goto('./#/hoeren?tab=buecher');
    await page.locator('[data-books-filter="src"]').getByRole('radio', { name: 'Hörspiele' }).click();
    await expect(page.getByText('Die Hörspiele konnten nicht geladen werden.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Nochmals' })).toBeVisible();
  });

  test('Handy: die Quelle steht ohne Aufklappen da, nichts laeuft ueber den Rand', async ({ browser }, info) => {
    const phoneCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/Zurich', serviceWorkers: 'block', baseURL: info.project.use.baseURL, permissions: [], isMobile: true, hasTouch: true });
    const p = await phoneCtx.newPage();
    await start(p, phoneCtx, info, { lang: 'de' });
    await routes(phoneCtx);
    await p.goto('./#/hoeren?tab=buecher');
    const src = p.locator('[data-books-filter="src"]');
    await expect(src.getByRole('radio', { name: 'Kinder und Schlaf' })).toBeVisible();
    await expect(p.locator('[data-books-filter="lang"]')).toBeHidden();
    await src.getByRole('radio', { name: 'Hörspiele' }).click();
    await expect(p.locator('[data-books-plays] [data-episode]').first()).toBeVisible();
    await expect(p.locator('[data-books-filters-open]')).toContainText('Alle Sender');
    expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await phoneCtx.close();
  });
});
