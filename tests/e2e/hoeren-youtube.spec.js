// Bereich: Kochen und Alltag
// «Video-Vorschläge» von YouTube (Noah 20.12.2026 «ja youtube schlüssel», «3a»; «Videos einfacher» «1a 2b 3a 4b 5a»): im Reiter Videos
// ein Suchfeld, eine lange Seite mit einem Abschnitt pro Thema («Für dich» zuerst, jeder fragt erst, wenn er in die Nähe kommt) und Karten
// mit Bild (direkt von YouTube, hier nachgebildet) und Länge, ☆ behält; an der Tour
// (Karte «Bereit für heute?») und bei der Velopflege eine zugeklappte Zeile mit drei Videos, die gleich dort spielen. Der eigene Server und
// YouTube werden nachgebildet (erfundene Videos), nichts geht ins Netz; ohne Schlüssel (503) bleibt alles verborgen.
import { test, expect } from './clock.js';
import { start } from './gesamttest/lib.js';
import { settle } from './settle.js';
import { openHome, homeFixture, trip, day as fday } from './home0460-fixture.js';
import { CARE_TERMS } from '../../src/lib/hoeren/ytthemen.js';

const cors = { 'access-control-allow-origin': '*' };
const vid = (n, title) => ({ id: `erfunden${String(n).padStart(3, '0')}`, title, channel: 'Erfundener Kanal', published: '2026-12-01', thumb: '', sec: 600 + n });
// a 1×1 picture for the thumbnails (i.ytimg.com, nachgebildet)
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkqPhfDwAEWgIX0x8E8wAAAABJRU5ErkJggg==', 'base64');

async function server(context, { off = false } = {}) {
  const asked = [];
  await context.route(/packgen-three\.vercel\.app\/api\/lake/, (route) => {
    const u = new URL(route.request().url()).searchParams;
    if (u.get('action') !== 'youtube') return route.fallback(); // the same server answers lakes and other things
    const q = u.get('q') ?? '';
    asked.push(q);
    if (off) return route.fulfill({ status: 503, headers: cors, json: { error: 'no_key' } });
    const more = [5, 6, 7, 8].map((n) => vid(n, `Weiteres erfundenes Video ${n}`));
    return route.fulfill({ headers: cors, json: { items: [vid(1, `Erstes Video zu ${q}`), vid(2, 'Zweites erfundenes Video'), vid(3, 'Drittes erfundenes Video'), vid(4, 'Viertes erfundenes Video'), ...more] } });
  });
  await context.route(/youtube-nocookie\.com/, (route) => route.fulfill({ contentType: 'text/html', body: '<!doctype html><body>Eingebettetes Video</body>' }));
  await context.route(/i\.ytimg\.com/, (route) => route.fulfill({ contentType: 'image/png', body: PNG }));
  await context.route(/itunes\.apple\.com/, (route) => route.fulfill({ headers: cors, json: { resultCount: 0, results: [] } }));
  return asked;
}

test('Reiter Videos: ein Abschnitt pro Thema, Wort aus der Adresse zuerst, Karten mit Bild und Laenge, Suche, Stern behaelt', async ({ browser }, info) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/Zurich', serviceWorkers: 'block', baseURL: info.project.use.baseURL, permissions: [] });
  const page = await context.newPage();
  await start(page, context, info, { lang: 'de' });
  const asked = await server(context);
  await settle(page);
  await page.goto('./#/hoeren?tab=videos&yt=Velo%20Kette%20reinigen%20%C3%B6len');
  const secs = page.locator('[data-videos-results] [data-videos-topic]');
  await expect(secs.first()).toHaveAttribute('data-videos-topic', 'asked');
  await expect(secs.first()).toContainText('Videos zu «Velo Kette reinigen ölen»');
  await expect(secs.nth(1)).toHaveAttribute('data-videos-topic', 'foryou');
  await expect(secs.nth(1).locator('h2')).toHaveText('Für dich');
  const cards = secs.first().locator('[data-yt-card]');
  await expect(cards).toHaveCount(3); // a phone shows three per topic
  expect(asked[0]).toBe('Velo Kette reinigen ölen');
  // the picture comes straight from YouTube (Noah «1a»); the length stands on it
  await expect(cards.first().locator('img')).toHaveAttribute('src', 'https://i.ytimg.com/vi/erfunden001/mqdefault.jpg');
  await expect(cards.first()).toContainText('10:01');
  // «More videos» shows the next ones of this topic
  await secs.first().locator('[data-videos-more]').click();
  await expect(cards).toHaveCount(6);
  // a section far down asks only when it comes near the screen
  expect(asked).not.toContain('Velo Pflege Tipps');
  await page.locator('[data-videos-topic="velopflege"]').scrollIntoViewIfNeeded();
  await expect.poll(() => asked).toContain('Velo Pflege Tipps');
  await expect(page.locator('[data-videos-topic="velopflege"] [data-yt-card]').first()).toContainText('Erstes Video zu Velo Pflege Tipps');
  // a tap plays it on top (embedded only now)
  await cards.first().locator('[data-yt-play]').click();
  await expect(page.locator('[data-video-stage="yt"] iframe')).toHaveAttribute('src', /youtube-nocookie\.com\/embed\/erfunden001/);
  await expect(page.locator('[data-video-full]')).toBeVisible();
  // no button under the video is cut (on the phone «Ganzer Bildschirm» was clipped at the left edge, live test 21.12.2026)
  const cut = await page.locator('[data-video-stage] .rowacts .btn').evaluateAll((bs) =>
    bs
      .filter((b) => {
        const r = b.getBoundingClientRect();
        const c = b.closest('[data-video-stage]').getBoundingClientRect();
        return b.scrollWidth > b.clientWidth + 1 || r.left < c.left - 1 || r.right > c.right + 1;
      })
      .map((b) => b.textContent.trim()),
  );
  expect(cut).toEqual([]);
  // the stage with a long title fits the screen (on the phone it pushed the page sideways)
  const vw = page.viewportSize().width;
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(vw);
  // ☆ keeps it under «My videos», without copying a link
  await cards.nth(1).locator('[data-yt-keep]').click();
  await expect(cards.nth(1).locator('[data-yt-keep]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-videos-mine] [data-video]')).toContainText('Zweites erfundenes Video');
  await expect(page.locator('a[data-key="favoriten"]')).toHaveText('Favoriten (1)');
  // the field searches YouTube in the app: its own section on top, ✕ closes it
  await page.locator('[data-videos-q]').fill('Gravel Kaffee');
  await page.locator('[data-videos-q]').press('Enter');
  const found = page.locator('[data-videos-topic="search"]');
  await expect(found.locator('[data-yt-card]').first()).toContainText('Erstes Video zu Gravel Kaffee');
  expect(asked).toContain('Gravel Kaffee');
  await found.locator('[data-videos-search-close]').click();
  await expect(found).toHaveCount(0);
  // after a new start the kept video is still there
  await page.reload();
  await expect(page.locator('[data-videos-mine] [data-video]')).toContainText('Zweites erfundenes Video');
  await context.close();
});

test('Reiter Videos: ohne Schluessel auf dem Server ein ruhiger Hinweis, ein Link spielt trotzdem', async ({ browser }, info) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 800 }, timezoneId: 'Europe/Zurich', serviceWorkers: 'block', baseURL: info.project.use.baseURL, permissions: [] });
  const page = await context.newPage();
  await start(page, context, info, { lang: 'de' });
  const asked = await server(context, { off: true });
  await settle(page);
  await page.goto('./#/hoeren?tab=videos');
  await expect.poll(() => asked.length).toBeGreaterThan(0);
  await expect(page.getByText('Die Video-Vorschläge sind auf dem Server noch nicht eingeschaltet.', { exact: false })).toBeVisible();
  await expect(page.locator('[data-videos-yt]')).toHaveCount(0);
  await expect(page.locator('[data-videos-topic]')).toHaveCount(0);
  await page.locator('[data-videos-q]').fill('https://youtu.be/abcdefghijk');
  await page.locator('[data-videos-go]').click();
  await expect(page.locator('[data-video-stage="yt"] iframe')).toHaveAttribute('src', /embed\/abcdefghijk/);
  await context.close();
});

test('Tour: zugeklappte Zeile Videos, fragt erst beim Oeffnen, spielt in der Karte', async ({ page, context }, info) => {
  const JURA = 'test_data_gtp_Jura-Wochenende';
  await context.addInitScript((id) => localStorage.setItem('pack.currentTrip', id), JURA);
  const d = homeFixture();
  d.tables.trips = [trip('Jura-Wochenende', fday(-1), { days: 3 }), ...d.tables.trips.filter((x) => !/TEST-Runde/.test(x.title))];
  await openHome(page, context, info, { data: d });
  const asked = await server(context);
  await page.goto('./#/ride');
  await expect(page.locator('#now-h')).toBeVisible({ timeout: 30_000 });
  const card = page.locator('[data-bereit]');
  await card.locator('summary').first().click();
  const line = card.locator('[data-yt-vorschlag="tour"]');
  await expect(line).toBeVisible();
  await expect(line).toContainText('Tipps fürs Bikepacking');
  expect(asked).toEqual([]);
  await line.locator('summary').click();
  await expect(line.locator('[data-yt-vorschlag-play]')).toHaveCount(3);
  expect(asked).toEqual(['Bikepacking Tipps']);
  await line.locator('[data-yt-vorschlag-play]').first().click();
  await expect(line.locator('[data-yt-vorschlag-stage] iframe')).toHaveAttribute('src', /erfunden001/);
  await expect(line.locator('[data-yt-vorschlag-more]')).toHaveAttribute('href', '#/hoeren?tab=videos&yt=Bikepacking%20Tipps');
});

test('Velopflege: unter Jetzt faellig eine Zeile Video so gehts, nur ein allgemeines Wort geht hinaus', async ({ page, context }, info) => {
  await start(page, context, info, { lang: 'de' });
  const asked = await server(context);
  await settle(page);
  await page.goto('./#/bikes?tab=care');
  const line = page.locator('section.vsec').filter({ has: page.locator('#due-h') }).locator('[data-yt-vorschlag="care"]');
  await expect(line).toBeVisible();
  await expect(line).toContainText('Video: so geht’s,');
  expect(asked).toEqual([]);
  await line.locator('summary').click();
  await expect(line.locator('[data-yt-vorschlag-play]')).toHaveCount(3);
  expect(Object.values(CARE_TERMS)).toContain(asked[0]);
  await line.locator('[data-yt-vorschlag-play]').nth(1).click();
  await expect(line.locator('[data-yt-vorschlag-stage] iframe')).toHaveAttribute('src', /erfunden002/);
});
