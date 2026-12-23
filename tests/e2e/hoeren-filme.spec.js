// Bereich: Kochen und Alltag
// «Hören» › Videos, Teile unter der Bühne (Noah 21.12.2026 «c»): «YouTube · Freie Filme · Video-Podcasts». Freie Filme aus dem Internet Archive
// (Reiter-Zeile mit Auswahl, Suchfeld, Karten mit Bild, «Mehr Filme», spielt im Player des Archivs), Video-Podcasts als eigener Teil mit
// Suchfeld und «Mehr Videos», YouTube «Mehr Videos» fragt die nächste Seite. Archiv, Apple, YouTube und der eigene Server werden nachgebildet
// (erfundene Filme), nichts geht ins Netz.
import { test, expect } from './clock.js';
import { start } from './gesamttest/lib.js';
import { settle } from './settle.js';

const cors = { 'access-control-allow-origin': '*' };
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkqPhfDwAEWgIX0x8E8wAAAABJRU5ErkJggg==', 'base64');
const film = (id, title, extra = {}) => ({ identifier: id, title, year: 1925, runtime: '1:33.13', creator: 'Erfundener Regisseur', ...extra });
const CLASSICS = [film('erfunden_klassiker_1', 'Erfundener Klassiker Eins'), film('erfunden_klassiker_2', 'Erfundener Klassiker Zwei', { year: 1927, runtime: '06:10' })];
const SILENT = Array.from({ length: 30 }, (_, i) => film(`erfunden_stumm_${i}`, `Erfundener Stummfilm ${i}`, { year: 1920 + (i % 9), runtime: '0:50' }));
const ep = (id, title, type = 'video') => ({ wrapperType: 'podcastEpisode', kind: 'podcast-episode', trackId: id, collectionId: 900 + id, trackName: title, collectionName: 'Erfundene Videosendung', trackTimeMillis: 1200000, releaseDate: `2026-12-${String(10 + (id % 10)).padStart(2, '0')}T05:00:00Z`, episodeUrl: `https://media.example.test/${id}.mp4`, episodeContentType: type });
const vid = (n, title) => ({ id: `erfunden${String(n).padStart(3, '0')}`, title, channel: 'Erfundener Kanal', published: '2026-12-01', thumb: '', sec: 600 + n });

async function setup(browser, info, { width = 1440, height = 800 } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, timezoneId: 'Europe/Zurich', serviceWorkers: 'block', baseURL: info.project.use.baseURL, permissions: [] });
  const page = await context.newPage();
  await start(page, context, info, { lang: 'de' });
  const seen = { archive: [], apple: [], yt: [] };
  await context.route(/archive\.org\/advancedsearch\.php/, (route) => {
    const u = new URL(route.request().url()).searchParams;
    const q = u.get('q') ?? '';
    seen.archive.push({ q, page: Number(u.get('page')), rows: Number(u.get('rows')) });
    const all = /identifier:/.test(q) && !/collection:\(silent_films\)/.test(q) ? CLASSICS : /Chaplin/.test(q) ? SILENT.slice(0, 2) : /Nichtda/.test(q) ? [] : SILENT;
    const rows = Number(u.get('rows'));
    const page = Number(u.get('page'));
    return route.fulfill({ headers: cors, json: { response: { numFound: all.length, docs: all.slice((page - 1) * rows, page * rows) } } });
  });
  await context.route(/archive\.org\/services\/img/, (route) => route.fulfill({ contentType: 'image/png', body: PNG }));
  await context.route(/archive\.org\/embed/, (route) => route.fulfill({ contentType: 'text/html', body: '<!doctype html><body>Erfundener Archiv-Player</body>' }));
  await context.route(/itunes\.apple\.com\/search/, (route) => {
    const term = new URL(route.request().url()).searchParams.get('term') ?? '';
    seen.apple.push(term);
    const results = /Gravel/.test(term) ? [ep(21, 'Erfundenes Gravel-Video')] : Array.from({ length: 10 }, (_, i) => ep(i + 1, `Erfundenes Video zur Tour ${i + 1}`));
    return route.fulfill({ headers: cors, json: { resultCount: results.length, results } });
  });
  await context.route(/itunes\.apple\.com\/lookup/, (route) => route.fulfill({ headers: cors, json: { resultCount: 0, results: [] } }));
  await context.route(/media\.example\.test/, (route) => route.fulfill({ status: 200, contentType: 'video/mp4', headers: cors, body: '' }));
  await context.route(/packgen-three\.vercel\.app\/api\/lake/, (route) => {
    const u = new URL(route.request().url()).searchParams;
    if (u.get('action') !== 'youtube') return route.fallback();
    const token = u.get('page') ?? '';
    seen.yt.push(`${u.get('q')}|${token}`);
    const base = token ? 20 : 0;
    const items = Array.from({ length: 12 }, (_, i) => vid(base + i + 1, `Erfundenes Video ${base + i + 1}`));
    return route.fulfill({ headers: cors, json: { items, next: token ? '' : 'TOKEN_2' } });
  });
  await context.route(/youtube-nocookie\.com/, (route) => route.fulfill({ contentType: 'text/html', body: '<!doctype html><body>Erfundener Player</body>' }));
  await context.route(/i\.ytimg\.com/, (route) => route.fulfill({ contentType: 'image/png', body: PNG }));
  await settle(page);
  return { context, page, seen };
}

test('Videos: drei Teile unter der Buehne, YouTube bleibt der erste, die Adresse oeffnet einen Teil', async ({ browser }, info) => {
  const { context, page, seen } = await setup(browser, info);
  await page.goto('./#/hoeren?tab=videos');
  const parts = page.locator('[data-videos-parts] button');
  await expect(parts).toHaveText(['YouTube', 'Freie Filme', 'Video-Podcasts']);
  await expect(page.locator('[data-videos-parts] [data-key="youtube"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-videos-q]')).toBeVisible();
  expect(seen.archive).toEqual([]); // the films ask nothing until their part is open
  await page.goto('./#/hoeren?tab=videos&src=filme');
  await expect(page.locator('[data-filme]')).toBeVisible();
  await expect(page.locator('[data-videos-parts] [data-key="filme"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-videos-q]')).toHaveCount(0);
  await context.close();
});

test('Freie Filme: Klassiker zuerst, Auswahl wechseln, Mehr Filme, Suche, spielt im Player des Archivs', async ({ browser }, info) => {
  const { context, page, seen } = await setup(browser, info);
  await page.goto('./#/hoeren?tab=videos');
  await page.locator('[data-videos-parts] [data-key="filme"]').click();
  const cards = page.locator('[data-filme-list] [data-film-card]');
  await expect(cards).toHaveCount(2);
  await expect(cards.first()).toContainText('Erfundener Klassiker Eins');
  await expect(cards.first()).toContainText('1925 · 1 h 33 min · Erfundener Regisseur');
  await expect(cards.nth(1)).toContainText('1927 · 6 min');
  await expect(cards.first().locator('img')).toHaveAttribute('src', 'https://archive.org/services/img/erfunden_klassiker_1');
  await expect(page.locator('[data-filme-more]')).toHaveCount(0); // the hand-picked list is whole at once
  expect(seen.archive[0].q).toContain('mediatype:movies');
  expect(seen.archive[0].q).toContain('-collection:nsfw');
  // another place: the silent films come in pages of twelve
  await page.locator('[data-filme] [data-key="stumm"]').click();
  await expect(cards).toHaveCount(12);
  await page.locator('[data-filme-more]').click();
  await expect(cards).toHaveCount(24);
  await page.locator('[data-filme-more]').click();
  await expect(cards).toHaveCount(30);
  await expect(page.locator('[data-filme-more]')).toHaveCount(0);
  // a word searches the chosen place only
  await page.locator('[data-filme-q]').fill('Chaplin');
  await page.locator('[data-filme-q]').press('Enter');
  await expect(cards).toHaveCount(2);
  await expect(page.locator('[data-filme-asked]')).toContainText('Chaplin');
  expect(seen.archive.at(-1).q).toContain('title:(Chaplin)');
  expect(seen.archive.at(-1).q).toContain('collection:(silent_films)');
  await page.locator('[data-filme-clear]').click();
  await expect(cards).toHaveCount(12);
  // nothing found: a calm sentence and the way back
  await page.locator('[data-filme-q]').fill('Nichtda');
  await page.locator('[data-filme-q]').press('Enter');
  await expect(page.getByText('Zu diesem Wort gibt es in dieser Auswahl keinen freien Film.')).toBeVisible();
  await page.getByRole('button', { name: 'Alle Filme zeigen' }).last().click();
  await expect(cards).toHaveCount(12);
  // a tap plays it on top, in the archive's own player; nothing is loaded before the tap
  await expect(page.locator('[data-video-stage]')).toHaveCount(0);
  await cards.first().locator('[data-film-play]').click();
  await expect(page.locator('[data-video-stage="ia"] iframe')).toHaveAttribute('src', 'https://archive.org/embed/erfunden_stumm_0');
  await expect(page.locator('[data-video-stage="ia"]')).toContainText('Erfundener Stummfilm 0');
  await expect(page.locator('[data-video-stage] a.btn')).toHaveAttribute('href', 'https://archive.org/details/erfunden_stumm_0');
  await expect(page.locator('[data-video-stage] a.btn')).toContainText('Internet Archive');
  await expect(page.locator('[data-video-full]')).toBeVisible();
  await expect(cards.first()).toHaveAttribute('class', /on/);
  await page.locator('[data-video-close]').click();
  await expect(page.locator('[data-video-stage]')).toHaveCount(0);
  await context.close();
});

test('Freie Filme am Handy: zwei Karten nebeneinander, nichts schiebt die Seite zur Seite', async ({ browser }, info) => {
  const { context, page } = await setup(browser, info, { width: 390, height: 844 });
  await page.goto('./#/hoeren?tab=videos&src=filme');
  await page.locator('[data-filme] [data-key="stumm"]').click();
  const cards = page.locator('[data-filme-list] [data-film-card]');
  await expect(cards).toHaveCount(12);
  const a = await cards.nth(0).boundingBox();
  const b = await cards.nth(1).boundingBox();
  expect(Math.abs(a.y - b.y)).toBeLessThan(2); // side by side
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  // the row of places fits: no button is cut at the edge
  const cut = await page.locator('[data-filme] .seg button').evaluateAll((bs) => bs.filter((b) => b.scrollWidth > b.clientWidth + 1 || b.getBoundingClientRect().right > innerWidth + 1).map((b) => b.textContent.trim()));
  expect(cut).toEqual([]);
  await context.close();
});

test('Meine Filme: Stern, Chip, Umbenennen, Loeschen mit Rueckgaengig, Favoriten, neue Sammlungen', async ({ browser }, info) => {
  const { context, page, seen } = await setup(browser, info);
  await page.goto('./#/hoeren?tab=videos&src=filme');
  const cards = page.locator('[data-filme-list] [data-film-card]');
  await expect(cards).toHaveCount(2);
  // the new collections are chips of the row; the last chip is «Meine Filme»
  await expect(page.locator('[data-filme] .seg button')).toHaveText(['Klassiker', 'Stummfilme', 'Lehrfilme', 'Trickfilme', 'Natur', 'Berge', 'Reisen', 'Dokumentarfilme', 'Alle', 'Meine Filme']);
  await page.locator('[data-filme] [data-key="natur"]').click();
  await expect(cards).toHaveCount(2);
  expect(seen.archive.at(-1).q).toContain('identifier:("ParkCons1938"');
  expect(seen.archive.at(-1).q).toContain('-collection:nsfw');
  await page.locator('[data-filme] [data-key="klassiker"]').click();
  await expect(cards).toHaveCount(2);
  // nothing kept yet: the chip explains how to keep a film
  await page.locator('[data-filme] [data-key="mine"]').click();
  await expect(page.getByText('Tippe ☆ bei einem Film: Er bleibt hier und im Reiter «Favoriten».')).toBeVisible();
  await page.getByRole('button', { name: 'Alle Filme zeigen' }).last().click();
  await expect(cards).toHaveCount(2);
  // a star keeps the first film; the star is pressed and the film has its menu
  const star = cards.first().locator('[data-film-star]');
  await expect(star).toHaveAttribute('aria-pressed', 'false');
  await star.click();
  await expect(star).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('ist jetzt unter Meine Filme').first()).toBeVisible();
  await expect(cards.first().locator('button.dots')).toHaveCount(1);
  await expect(cards.nth(1).locator('button.dots')).toHaveCount(0);
  // under «Meine Filme»: it stands there (no archive question needed), rename through the menu
  const asked = seen.archive.length;
  await page.locator('[data-filme] [data-key="mine"]').click();
  const mine = page.locator('[data-filme-mine] [data-film-card]');
  await expect(mine).toHaveCount(1);
  await expect(mine).toContainText('Erfundener Klassiker Eins');
  expect(seen.archive.length).toBe(asked);
  await mine.locator('button.dots').click();
  await page.locator('[data-menu="rename"]:visible').click();
  const dlg = page.locator('dialog[open]').last();
  await dlg.locator('input').fill('Mein Lieblingsfilm');
  await dlg.getByRole('button', { name: 'Speichern' }).click();
  await expect(mine).toContainText('Mein Lieblingsfilm');
  // the tab Favourites has the group «Filme»; «Ansehen» plays the film in the tab Videos
  await page.goto('./#/hoeren?tab=favoriten');
  const group = page.locator('[data-favs-group="films"]');
  await expect(group).toContainText('Mein Lieblingsfilm');
  await group.locator('[data-video-play]').click();
  await expect(page.locator('[data-video-stage="ia"] iframe')).toHaveAttribute('src', 'https://archive.org/embed/erfunden_klassiker_1');
  await expect(page.locator('[data-filme] [data-key="mine"]')).toHaveAttribute('aria-pressed', 'true');
  // delete through the menu, then Undo brings it back
  await page.locator('[data-video-close]').click();
  const kept = page.locator('[data-filme-mine] [data-film-card]');
  await kept.locator('button.dots').click();
  await page.locator('[data-menu="remove"]:visible').click();
  await expect(page.locator('[data-filme-mine]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Rückgängig' }).first().click();
  await expect(kept).toContainText('Mein Lieblingsfilm');
  // the star at a card takes it out again
  await page.locator('[data-filme] [data-key="klassiker"]').click();
  await expect(cards.first().locator('[data-film-star]')).toHaveAttribute('aria-pressed', 'true');
  await cards.first().locator('[data-film-star]').click();
  await expect(cards.first().locator('[data-film-star]')).toHaveAttribute('aria-pressed', 'false');
  await context.close();
});

test('Video-Podcasts: eigener Teil mit Suchfeld, vier zuerst und Mehr Videos', async ({ browser }, info) => {
  const { context, page, seen } = await setup(browser, info);
  await page.goto('./#/hoeren?tab=videos');
  expect(seen.apple).toEqual([]);
  await page.locator('[data-videos-parts] [data-key="pods"]').click();
  const first = page.locator('[data-videos-pods] [data-videos-list]').first();
  await expect(first.locator('[data-video]')).toHaveCount(4);
  await page.locator('[data-videos-pods-more]').first().click();
  await expect(first.locator('[data-video]')).toHaveCount(8);
  await page.locator('[data-videos-pods-more]').first().click();
  await expect(first.locator('[data-video]')).toHaveCount(10);
  // a word of your own
  await page.locator('[data-pods-q]').fill('Gravel');
  await page.locator('[data-pods-q]').press('Enter');
  const found = page.locator('[data-pods-found] [data-video]');
  await expect(found).toHaveCount(1);
  await expect(found).toContainText('Erfundenes Gravel-Video');
  expect(seen.apple).toContain('Gravel');
  await found.locator('[data-video-play]').click();
  await expect(page.locator('[data-video-stage="mp4"] video')).toHaveAttribute('src', 'https://media.example.test/21.mp4');
  await page.locator('[data-pods-search-close]').click();
  await expect(page.locator('[data-pods-found]')).toHaveCount(0);
  await context.close();
});

test('YouTube: Mehr Videos zeigt erst die gefragten, dann fragt es die naechste Seite', async ({ browser }, info) => {
  const { context, page, seen } = await setup(browser, info);
  await page.goto('./#/hoeren?tab=videos&yt=Velo%20Kette%20reinigen');
  const sec = page.locator('[data-videos-topic="asked"]');
  const cards = sec.locator('[data-yt-card]');
  const step = page.viewportSize().width < 720 ? 3 : 4; // a phone shows three first, a computer four
  await expect(cards).toHaveCount(step);
  const more = sec.locator('[data-videos-more]');
  // «More videos» first shows the ones that were asked already (12 on the first page) ...
  for (let n = step * 2; n <= 12; n += step) {
    await more.click();
    await expect(cards).toHaveCount(n);
  }
  expect(seen.yt.filter((x) => x.startsWith('Velo Kette reinigen|')).length).toBe(1); // still the first page only
  // ... and when all twelve are shown, the next tap asks YouTube for the next page, with the token
  await more.click();
  await expect.poll(() => seen.yt).toContain('Velo Kette reinigen|TOKEN_2');
  await expect(cards).toHaveCount(12 + step);
  await expect(cards.nth(12)).toContainText('Erfundenes Video 21');
  // the last page has no next: it goes on until they are all shown, then the button is gone
  while (await more.count()) await more.click();
  await expect(cards).toHaveCount(24);
  await expect(more).toHaveCount(0);
  await context.close();
});
