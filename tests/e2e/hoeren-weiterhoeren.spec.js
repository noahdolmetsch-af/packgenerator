// Bereich: Kochen und Alltag
// «Hören»: weiterhören, wo ich war (Noah 20.12.2026 «nach einem Update genau dort weiterhören, wo ich zuletzt war (bsp. Winnetou III)»).
// Nach einem Neuladen (wie nach einem Update) steht das Zuletzt-Gespielte wieder im Player, angehalten an seiner Stelle; «Abspielen» macht dort weiter.
// Apples Verzeichnis, das Internet Archive und die Klangdateien werden nachgebildet (erfundene Folgen und Bücher, stille Dateien), nichts geht ins Netz.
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
const WAV = silence(90);
const cors = { 'access-control-allow-origin': '*', 'accept-ranges': 'bytes' };
// a sound file with range answers (206), so a jump holds
const sound = (route) => {
  const m = /bytes=(\d+)-(\d*)/.exec(route.request().headers().range ?? '');
  if (!m) return route.fulfill({ status: 200, contentType: 'audio/wav', headers: cors, body: WAV });
  const a = Number(m[1]);
  const b = m[2] ? Number(m[2]) : WAV.length - 1;
  return route.fulfill({ status: 206, contentType: 'audio/wav', headers: { ...cors, 'content-range': `bytes ${a}-${b}/${WAV.length}` }, body: WAV.subarray(a, b + 1) });
};
let ref = Date.now();
const day = (offset) => {
  const d = new Date(ref);
  d.setDate(d.getDate() - offset);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T08:00:00Z`;
};
const ep = (id, title) => ({ wrapperType: 'podcastEpisode', kind: 'podcast-episode', trackId: id, trackName: title, collectionId: 4001, collectionName: 'Klangsendung', trackTimeMillis: 40 * 60000, releaseDate: day(1), genres: [{ name: 'Sports' }], description: 'Eine erfundene Folge über Training und Erholung im Winter.', episodeUrl: `https://audio.example.test/${id}.wav` });
const doc = { identifier: 'erfundene_bergfahrt_librivox', title: 'Die erfundene Bergfahrt', creator: 'Erna Beispiel', runtime: '2:10:00' };
const files = (id) => ({ metadata: { identifier: id }, files: [1, 2, 3].map((n) => ({ name: `${id}_0${n}_64kb.mp3`, title: ['Erstes', 'Zweites', 'Drittes'][n - 1] + ' Kapitel', length: '1:30', track: String(n) })) });
const secs = (s) => s.split(':').reduce((a, x) => a * 60 + Number(x), 0);
const timeOf = async (page) => secs((await page.locator('[data-podcast-time]').textContent()) ?? '0:00');

test.describe('Hoeren Weiterhoeren nach Update', () => {
  let page;
  let context;
  test.beforeEach(async ({ browser }, info) => {
    context = await browser.newContext({ viewport: { width: 1440, height: 800 }, timezoneId: 'Europe/Zurich', serviceWorkers: 'block', baseURL: info.project.use.baseURL, permissions: [] });
    page = await context.newPage();
    await start(page, context, info, { lang: 'de' });
    await context.route(/itunes\.apple\.com\/(search|lookup)/, (route) => {
      const u = new URL(route.request().url()).searchParams;
      const results = u.get('entity') === 'podcastEpisode' && u.get('term') === 'Radtraining' ? [ep(9001, 'Klangfolge Eins')] : [];
      return route.fulfill({ headers: cors, json: { resultCount: results.length, results } });
    });
    await context.route(/archive\.org\/advancedsearch\.php/, (route) => route.fulfill({ headers: cors, json: { response: { numFound: 1, docs: /subject:/.test(new URL(route.request().url()).searchParams.get('q') ?? '') ? [] : [doc] } } })); // no shelf: the book stands in the list (impeccable 29.12.2026: nothing twice)
    await context.route(/archive\.org\/metadata\//, (route) => route.fulfill({ headers: cors, json: files(decodeURIComponent(new URL(route.request().url()).pathname.split('/').pop())) }));
    await context.route(/archive\.org\/download\//, sound);
    await context.route(/audio\.example\.test/, sound);
    await settle(page);
    ref = await page.evaluate(() => Date.now());
  });
  test.afterEach(async () => {
    await context.close();
  });

  test('Folge: nach Neuladen steht sie angehalten an ihrer Stelle, Abspielen macht dort weiter', async () => {
    await page.goto('./#/hoeren');
    await page.locator('[data-episode="9001"] [data-episode-play]').click();
    const card = page.locator('[data-podcast-player]');
    await expect(card).toContainText('Klangfolge Eins');
    await expect.poll(() => timeOf(page), { timeout: 8000 }).toBeGreaterThan(0);
    // 30 s vor, dann anhalten (die Datei dauert 90 s; die letzten 20 s zählen als gehört)
    await page.locator('[data-podcast-fwd]').click();
    await expect.poll(() => timeOf(page), { timeout: 8000 }).toBeGreaterThanOrEqual(30);
    await page.locator('[data-podcast-toggle]').click();
    await expect(page.locator('[data-podcast-toggle]')).toHaveAttribute('aria-label', 'Abspielen');
    // wie nach einem Update: die Seite lädt neu
    await page.reload();
    await expect(card).toContainText('Klangfolge Eins');
    await expect(card.locator('[data-podcast-restored]')).toContainText('Hier hast du zuletzt aufgehört');
    await expect(page.locator('[data-podcast-toggle]')).toHaveAttribute('aria-label', 'Abspielen');
    const at = await timeOf(page);
    expect(at).toBeGreaterThanOrEqual(25);
    // Abspielen macht genau dort weiter, nicht am Anfang
    await page.locator('[data-podcast-toggle]').click();
    await expect(page.locator('[data-podcast-toggle]')).toHaveAttribute('aria-label', 'Pause');
    await expect(card.locator('[data-podcast-restored]')).toHaveCount(0);
    await expect.poll(() => timeOf(page), { timeout: 8000 }).toBeGreaterThan(at);
    expect(await timeOf(page)).toBeGreaterThanOrEqual(25);
    // auf einer anderen Seite kommt nach einem Neuladen die kleine Leiste zurück; auf Heute steht dafür die Zeile «Weiterhören» (nicht beides)
    await page.locator('[data-podcast-toggle]').click();
    await page.goto('./#/');
    await page.reload();
    await settle(page);
    await expect(page.locator('[data-row="weiterhoeren"]')).toContainText('Klangfolge Eins');
    await expect(page.locator('[data-podcast-float]')).toHaveCount(0);
    await page.goto('./#/week');
    await settle(page);
    await expect(page.locator('[data-podcast-float]')).toContainText('Klangfolge Eins');
    // geschlossen: nach dem nächsten Start kommt nichts zurück
    await page.goto('./#/hoeren');
    await page.locator('[data-podcast-stop]').click();
    await expect(card).toHaveCount(0);
    await page.reload();
    await expect(page.locator('[data-episode="9001"]')).toBeVisible();
    await expect(card).toHaveCount(0);
  });

  test('Heute: Weiterhoeren zeigt die angefangene Folge mit Rest und macht mit einem Tipp dort weiter', async () => {
    await page.goto('./#/');
    const last = { at: Date.now() - 3600e3, t: 30, d: 90, e: { id: 'erfunden-1', title: 'Folge Zwoelf: Pausen', show: 'Rad und Weg', audio: 'https://audio.example.test/a.wav', min: 40 } };
    await page.evaluate((v) => localStorage.setItem('hoeren.last', JSON.stringify(v)), last);
    await page.reload();
    await settle(page);
    const row = page.locator('[data-row="weiterhoeren"]');
    await expect(row).toContainText('Weiterhören');
    await expect(row).toContainText('Folge Zwoelf: Pausen');
    await expect(row).toContainText('Rad und Weg · Noch 1 min');
    await expect(page.locator('[data-podcast-float]')).toHaveCount(0);
    await page.locator('[data-weiter-play]').click();
    await expect(page.locator('[data-weiter-play]')).toHaveAttribute('aria-label', 'Pause');
    await page.locator('[data-weiter-play]').click();
    // Heute nicht mehr: die Zeile geht, nach einem Neuladen bleibt sie weg
    await page.locator('[data-weiterhoeren-away]').click();
    await expect(row).toHaveCount(0);
    await page.reload();
    await settle(page);
    await expect(row).toHaveCount(0);
  });

  test('Heute: ein Sender und eine zu Ende gehoerte Folge zeigen keine Zeile', async () => {
    await page.goto('./#/');
    await page.evaluate(() => localStorage.setItem('hoeren.last', JSON.stringify({ at: Date.now(), e: { id: 'r', title: 'Radio Beispiel', show: 'Schweiz', audio: 'https://stream.example.test/a', live: true } })));
    await page.reload();
    await settle(page);
    await expect(page.locator('[data-row="weiterhoeren"]')).toHaveCount(0);
    await page.evaluate(() => localStorage.setItem('hoeren.last', JSON.stringify({ at: Date.now(), t: 2390, d: 2400, e: { id: 'f', title: 'Fertig', show: 'Rad und Weg', audio: 'https://audio.example.test/a.wav' } })));
    await page.reload();
    await settle(page);
    await expect(page.locator('[data-row="weiterhoeren"]')).toHaveCount(0);
  });

  test('Sender: nach Neuladen steht er ohne Stelle da, die Karte sagt Dein letzter Sender', async () => {
    await page.goto('./#/hoeren?tab=buecher');
    const last = { at: Date.now(), e: { id: 'radio-erfunden', title: 'Radio Beispiel', show: 'Schweiz', audio: 'https://stream.example.test/a', live: true, link: 'https://example.test/' } };
    await page.evaluate((v) => localStorage.setItem('hoeren.last', JSON.stringify(v)), last);
    await page.reload();
    const card = page.locator('[data-podcast-player]');
    await expect(card).toContainText('Radio Beispiel');
    await expect(card.locator('[data-podcast-restored]')).toContainText('Dein letzter Sender');
    await expect(card.locator('[data-podcast-restored]')).not.toContainText('zuletzt aufgehört');
  });

  test('Hoerbuch: das Kapitel kommt nach Neuladen zurueck, mit dem naechsten Kapitel', async () => {
    await page.goto('./#/hoeren?tab=buecher');
    const book = page.locator('[data-book="erfundene_bergfahrt_librivox"]').first();
    await book.locator('[data-book-chapters]').click();
    await book.locator('[data-book-list] [data-chapter="2"] [data-chapter-play]').click();
    const card = page.locator('[data-podcast-player]');
    await expect(card.locator('[data-podcast-chapter]')).toHaveText('Kapitel 2 von 3');
    await expect.poll(() => timeOf(page), { timeout: 8000 }).toBeGreaterThan(0);
    await page.locator('[data-podcast-fwd]').click();
    await expect.poll(() => timeOf(page), { timeout: 8000 }).toBeGreaterThanOrEqual(30);
    await page.locator('[data-podcast-toggle]').click();
    await page.reload();
    await expect(card.locator('[data-podcast-chapter]')).toHaveText('Kapitel 2 von 3');
    await expect(card).toContainText('Zweites Kapitel');
    await expect(card.locator('[data-podcast-restored]')).toBeVisible();
    expect(await timeOf(page)).toBeGreaterThanOrEqual(25);
    await expect(card.locator('[data-podcast-next]')).toContainText('Drittes Kapitel');
    await page.locator('[data-podcast-toggle]').click();
    await expect(page.locator('[data-podcast-toggle]')).toHaveAttribute('aria-label', 'Pause');
    await expect.poll(() => timeOf(page), { timeout: 8000 }).toBeGreaterThanOrEqual(26);
  });
});
