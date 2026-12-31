// Bereich: Kochen und Alltag
// «Hören»: der Player und die Favoriten-Sendungen (Noah 19.12.2026). Apples Verzeichnis und die Klangdatei werden nachgebildet (erfundene Folgen, eine stille Datei), nichts geht ins Netz.
// Prüft: Abspielen in der App, Player-Karte (Pause, Springen, Tempo, Schlaf-Timer), die kleine Leiste auf anderen Seiten, Stern macht eine Sendung zum Favoriten, Block «Favoriten-Sendungen».
import { test, expect } from './clock.js';
import { start } from './gesamttest/lib.js';
import { settle } from './settle.js';

// eine stille WAV-Datei von 60 Sekunden (8 kHz, 8 Bit, mono)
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
let ref = Date.now();
const day = (offset) => {
  const d = new Date(ref);
  d.setDate(d.getDate() - offset);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T08:00:00Z`;
};
const TEXT = 'Eine erfundene Folge über Training und Erholung im Winter, mit ein paar Tipps für den Alltag.';
const ep = (id, title, show, showId, ago) => ({ wrapperType: 'podcastEpisode', kind: 'podcast-episode', trackId: id, trackName: title, collectionId: showId, collectionName: show, trackTimeMillis: 40 * 60000, releaseDate: day(ago), genres: [{ name: 'Sports' }], description: TEXT, episodeUrl: `http://audio.example.test/${id}.wav` });
const SEARCH = { Radtraining: [ep(9001, 'Klangfolge Eins', 'Klangsendung', 4001, 1), ep(9002, 'Klangfolge Zwei', 'Zweitsendung', 4002, 2)] };

test.describe('Hoeren Player und Favoriten-Sendungen', () => {
  let page;
  let context;
  test.beforeEach(async ({ browser }, info) => {
    context = await browser.newContext({ viewport: { width: 1440, height: 800 }, timezoneId: 'Europe/Zurich', serviceWorkers: 'block', baseURL: info.project.use.baseURL, permissions: [] });
    page = await context.newPage();
    await start(page, context, info, { lang: 'de' });
    await context.route(/itunes\.apple\.com\/search/, (route) => {
      const u = new URL(route.request().url()).searchParams;
      return route.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: { resultCount: 1, results: u.get('entity') === 'podcastEpisode' ? (SEARCH[u.get('term')] ?? []) : [] } });
    });
    // die Sendungen der Favoriten: die neuesten Folgen der Sendung
    await context.route(/itunes\.apple\.com\/lookup/, (route) => {
      const ids = (new URL(route.request().url()).searchParams.get('id') ?? '').split(',');
      const results = ids.flatMap((id) => [{ wrapperType: 'track', collectionId: Number(id), collectionName: id === '4001' ? 'Klangsendung' : 'Zweitsendung' }, ...(id === '4001' ? [ep(9101, 'Neueste Folge der Klangsendung', 'Klangsendung', 4001, 0)] : [])]);
      return route.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: { resultCount: results.length, results } });
    });
    await context.route(/audio\.example\.test/, (route) => {
      const h = { 'access-control-allow-origin': '*', 'accept-ranges': 'bytes' };
      const m = /bytes=(\d+)-(\d*)/.exec(route.request().headers().range ?? '');
      if (!m) return route.fulfill({ status: 200, contentType: 'audio/wav', headers: h, body: WAV });
      const a = Number(m[1]);
      const b = m[2] ? Number(m[2]) : WAV.length - 1;
      return route.fulfill({ status: 206, contentType: 'audio/wav', headers: { ...h, 'content-range': `bytes ${a}-${b}/${WAV.length}` }, body: WAV.subarray(a, b + 1) });
    });
    await settle(page);
    ref = await page.evaluate(() => Date.now());
  });
  test.afterEach(async () => {
    await context.close();
  });

  test('Abspielen in der App, Player-Karte und kleine Leiste auf anderen Seiten', async () => {
    await page.goto('./#/hoeren');
    const row = page.locator('[data-episode="9001"]');
    await expect(row).toBeVisible();
    await expect(page.locator('[data-podcast-player]')).toHaveCount(0);
    await row.locator('[data-episode-play]').click();
    const card = page.locator('[data-podcast-player]');
    await expect(card).toContainText('Klangfolge Eins');
    await expect(page.locator('[data-podcast-toggle]')).toHaveAttribute('aria-label', 'Pause');
    // die Zeit läuft
    await expect.poll(async () => page.locator('[data-podcast-time]').textContent(), { timeout: 8000 }).not.toBe('0:00');
    // Springen 30 s vor, Tempo wechselt, Pause
    await page.locator('[data-podcast-fwd]').click();
    await expect.poll(() => page.locator('[data-podcast-time]').textContent(), { timeout: 8000 }).toMatch(/^0:[3-5]\d$/);
    // the jump holds: the time keeps running from there (it did not fall back to the start)
    const at = await page.locator('[data-podcast-time]').textContent();
    await expect.poll(async () => (await page.locator('[data-podcast-time]').textContent()) !== at && /^0:[3-5]\d$/.test(await page.locator('[data-podcast-time]').textContent()), { timeout: 8000 }).toBe(true);
    await page.locator('[data-podcast-rate]').click();
    await expect(page.locator('[data-podcast-rate]')).toContainText('1,2×');
    await page.locator('[data-podcast-toggle]').click();
    await expect(page.locator('[data-podcast-toggle]')).toHaveAttribute('aria-label', 'Abspielen');
    // Schlaf-Timer
    await page.locator('[data-podcast-sleep]').selectOption({ label: 'Ende der Folge' });
    await expect(page.locator('[data-podcast-sleepnote]')).toContainText('Ende dieser Folge');
    // auf einer anderen Seite steht die kleine Leiste und lässt sich pausieren und wieder starten
    await page.goto('./#/week');
    await settle(page);
    const pill = page.locator('[data-podcast-float]');
    await expect(pill).toContainText('Klangfolge Eins');
    await pill.locator('[data-podcast-float-toggle]').click();
    await expect(pill.locator('[data-podcast-float-toggle]')).toHaveAttribute('aria-label', 'Pause');
    // ein Tipp auf den Namen führt zurück zu Hören; dort steht die Karte, die Leiste nicht
    await pill.locator('a.open').click();
    await expect(page.locator('[data-podcast-player]')).toBeVisible();
    await expect(page.locator('[data-podcast-float]')).toHaveCount(0);
    // schliessen
    await page.locator('[data-podcast-stop]').click();
    await expect(page.locator('[data-podcast-player]')).toHaveCount(0);
  });

  test('Stern macht eine Sendung zum Favoriten, mit Rueckgaengig, und der Block zeigt ihre neueste Folge', async () => {
    await page.goto('./#/hoeren');
    await expect(page.locator('[data-hoeren-favs]')).toHaveCount(0);
    await page.locator('[data-episode="9001"] [data-episode-fav]').click();
    await expect(page.locator('[data-episode="9001"] [data-episode-fav]')).toHaveAttribute('aria-pressed', 'true');
    // die Sendung wird nachgefragt; ihre neueste Folge steht im Block
    const favs = page.locator('[data-hoeren-favs]');
    await expect(favs).toContainText('Neueste Folge der Klangsendung');
    // wieder herausnehmen: der Block verschwindet
    await page.locator('[data-episode="9001"] [data-episode-fav]').first().click();
    await expect(page.locator('[data-hoeren-favs]')).toHaveCount(0);
  });
});
