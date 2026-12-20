// Bereich: Kochen und Alltag
// «Video-Vorschläge» von YouTube (Noah 20.12.2026 «ja youtube schlüssel», «3a»): im Reiter Videos «Von YouTube für dich», an der Tour
// (Karte «Bereit für heute?») und bei der Velopflege eine zugeklappte Zeile mit drei Videos, die gleich dort spielen. Der eigene Server und
// YouTube werden nachgebildet (erfundene Videos), nichts geht ins Netz; ohne Schlüssel (503) bleibt alles verborgen.
import { test, expect } from './clock.js';
import { start } from './gesamttest/lib.js';
import { settle } from './settle.js';
import { openHome, homeFixture, trip, day as fday } from './home0460-fixture.js';
import { CARE_TERMS } from '../../src/lib/hoeren/ytthemen.js';

const cors = { 'access-control-allow-origin': '*' };
const vid = (n, title) => ({ id: `erfunden${String(n).padStart(3, '0')}`, title, channel: 'Erfundener Kanal', published: '2026-12-01', thumb: '' });

async function server(context, { off = false } = {}) {
  const asked = [];
  await context.route(/packgen-three\.vercel\.app\/api\/lake/, (route) => {
    const u = new URL(route.request().url()).searchParams;
    if (u.get('action') !== 'youtube') return route.fallback(); // the same server answers lakes and other things
    const q = u.get('q') ?? '';
    asked.push(q);
    if (off) return route.fulfill({ status: 503, headers: cors, json: { error: 'no_key' } });
    return route.fulfill({ headers: cors, json: { items: [vid(1, `Erstes Video zu ${q}`), vid(2, 'Zweites erfundenes Video'), vid(3, 'Drittes erfundenes Video'), vid(4, 'Viertes erfundenes Video')] } });
  });
  await context.route(/youtube-nocookie\.com/, (route) => route.fulfill({ contentType: 'text/html', body: '<!doctype html><body>Eingebettetes Video</body>' }));
  await context.route(/itunes\.apple\.com/, (route) => route.fulfill({ headers: cors, json: { resultCount: 0, results: [] } }));
  return asked;
}

test('Reiter Videos: Vorschlaege von YouTube, ein Wort aus der Adresse kommt zuerst, Stern behaelt', async ({ browser }, info) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/Zurich', serviceWorkers: 'block', baseURL: info.project.use.baseURL, permissions: [] });
  const page = await context.newPage();
  await start(page, context, info, { lang: 'de' });
  const asked = await server(context);
  await settle(page);
  await page.goto('./#/hoeren?tab=videos&yt=Velo%20Kette%20reinigen%20%C3%B6len');
  const box = page.locator('[data-videos-suggest]');
  await expect(box.locator('[data-suggest-topic="asked"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(box.locator('[data-videos-suggest-list] [data-video]')).toHaveCount(4);
  expect(asked[0]).toBe('Velo Kette reinigen ölen');
  // watch: the stage on top shows YouTube (embedded only now)
  await box.locator('[data-videos-suggest-list] [data-video-play]').first().click();
  await expect(page.locator('[data-video-stage="yt"] iframe')).toHaveAttribute('src', /youtube-nocookie\.com\/embed\/erfunden001/);
  // the star keeps it under «My videos»
  await box.locator('[data-video-keep]').first().click();
  await expect(box.locator('[data-video-keep]').first()).toHaveAttribute('aria-pressed', 'true');
  await context.close();
});

test('Reiter Videos: ohne Schluessel auf dem Server bleibt der Teil verborgen', async ({ browser }, info) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 800 }, timezoneId: 'Europe/Zurich', serviceWorkers: 'block', baseURL: info.project.use.baseURL, permissions: [] });
  const page = await context.newPage();
  await start(page, context, info, { lang: 'de' });
  const asked = await server(context, { off: true });
  await settle(page);
  await page.goto('./#/hoeren?tab=videos');
  await expect.poll(() => asked.length).toBeGreaterThan(0);
  await expect(page.locator('[data-videos-suggest]')).toHaveCount(0);
  await expect(page.locator('[data-videos-yt]')).toBeVisible();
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
