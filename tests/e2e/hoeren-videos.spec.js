// Bereich: Kochen und Alltag
// «Hören» › Videos (Noah 19.12.2026 «2b»): YouTube-Link einfügen und eingebettet zeigen, Meine Videos mit Umbenennen und Rückgängig,
// Video-Podcasts zu den Themen und per Suchwort. Apples Verzeichnis und YouTube werden nachgebildet (erfundene Folgen), nichts geht ins Netz.
import { test, expect } from './clock.js';
import { start } from './gesamttest/lib.js';
import { settle } from './settle.js';

const cors = { 'access-control-allow-origin': '*' };
const ep = (id, title, type = 'video') => ({ wrapperType: 'podcastEpisode', kind: 'podcast-episode', trackId: id, collectionId: 900 + id, trackName: title, collectionName: 'Erfundene Videosendung', trackTimeMillis: 1200000, releaseDate: '2026-12-10T05:00:00Z', episodeUrl: `https://media.example.test/${id}.mp4`, episodeContentType: type });

test.describe('Hoeren Videos', () => {
  let page;
  let context;
  test.beforeEach(async ({ browser }, info) => {
    context = await browser.newContext({ viewport: { width: 1440, height: 800 }, timezoneId: 'Europe/Zurich', serviceWorkers: 'block', baseURL: info.project.use.baseURL, permissions: [] });
    page = await context.newPage();
    await start(page, context, info, { lang: 'de' });
    await context.route(/itunes\.apple\.com\/search/, (route) => {
      const term = new URL(route.request().url()).searchParams.get('term') ?? '';
      const results = term === 'Bikepacking' ? [ep(1, 'Erfundenes Video zur Tour'), ep(2, 'Nur Ton', 'audio')] : term === 'Gravel' ? [ep(3, 'Erfundenes Gravel-Video')] : [];
      return route.fulfill({ headers: cors, json: { resultCount: results.length, results } });
    });
    await context.route(/itunes\.apple\.com\/lookup/, (route) => route.fulfill({ headers: cors, json: { resultCount: 0, results: [] } }));
    await context.route(/youtube-nocookie\.com/, (route) => route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>yt</title><p>Erfundener Player</p>' }));
    await context.route(/media\.example\.test/, (route) => route.fulfill({ status: 200, contentType: 'video/mp4', headers: cors, body: '' }));
    await settle(page);
  });
  test.afterEach(async () => {
    await context.close();
  });

  test('YouTube-Link einfuegen: steht unter Meine Videos und spielt eingebettet, umbenennen, loeschen mit Rueckgaengig', async () => {
    await page.goto('./#/hoeren');
    await page.locator('a[data-key="videos"]').click();
    await expect(page).toHaveURL(/#\/hoeren\?tab=videos/);
    await expect(page.locator('[data-videos-mine]')).toHaveCount(0);
    // a @name cannot be shown: a calm hint, the button stays off
    await page.locator('[data-videos-q]').fill('https://www.youtube.com/@erfunden');
    await expect(page.locator('[data-videos-wrong]')).toBeVisible();
    await expect(page.locator('[data-videos-go]')).toBeDisabled();
    await page.locator('[data-videos-q]').fill('https://youtu.be/abcdefghijk');
    await page.locator('[data-videos-name]').fill('Erfundene Bergfahrt');
    await page.locator('[data-videos-go]').click();
    const row = page.locator('[data-videos-mine] [data-video]');
    await expect(row).toHaveCount(1);
    await expect(row).toContainText('Erfundene Bergfahrt');
    const frame = page.locator('[data-video-stage="yt"] iframe');
    await expect(frame).toHaveAttribute('src', /^https:\/\/www\.youtube-nocookie\.com\/embed\/abcdefghijk\?/);
    await page.locator('[data-video-close]').click();
    await expect(page.locator('[data-video-stage]')).toHaveCount(0);
    // rename
    await row.locator('button.dots').click();
    await page.locator('[data-menu="rename"]:visible').click();
    const dlg = page.locator('dialog[open]').last();
    await dlg.locator('input').fill('Mein Video');
    await dlg.getByRole('button', { name: 'Speichern' }).click();
    await expect(row).toContainText('Mein Video');
    // delete, then Undo
    await row.locator('button.dots').click();
    await page.locator('[data-menu="remove"]:visible').click();
    await expect(page.locator('[data-videos-mine]')).toHaveCount(0);
    await page.getByRole('button', { name: 'Rückgängig' }).first().click();
    await expect(page.locator('[data-videos-mine] [data-video]')).toContainText('Mein Video');
    await page.locator('[data-videos-mine] [data-video-play]').click();
    await expect(page.locator('[data-video-stage="yt"]')).toBeVisible();
  });

  test('Video-Podcasts zu den Themen und per Suchwort, nur Videos, spielen auf der Seite', async () => {
    await page.goto('./#/hoeren?tab=videos');
    const topic = page.locator('[data-videos-topic="rennen"] [data-video]');
    await expect(topic).toHaveCount(1);
    await expect(topic).toContainText('Erfundenes Video zur Tour');
    await topic.locator('[data-video-play]').click();
    await expect(page.locator('[data-video-stage="mp4"] video')).toHaveAttribute('src', 'https://media.example.test/1.mp4');
    await page.locator('[data-videos-q]').fill('Gravel');
    await page.locator('[data-videos-q]').press('Enter');
    await expect(page.locator('[data-videos-found] [data-video]')).toContainText('Erfundenes Gravel-Video');
    await expect(page.locator('[data-videos-yt] a[data-yt-search="rennen"]')).toHaveAttribute('href', /youtube\.com\/results\?search_query=Bikepacking/);
  });
});
