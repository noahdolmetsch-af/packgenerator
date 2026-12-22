// Bereich: Kochen und Alltag
// «Hören»: «Für die Fahrt» (die Karte «Bereit für heute?» füllt die Fahrzeit mit gemerkten Folgen) und «Offline hören» (… › Aufs Handy laden,
// Block «Auf dem Handy» mit Löschen und Rückgängig, ein Server ohne Erlaubnis sagt es), Noah 20.12.2026 «1a … 2a».
// Erfundene Folgen und eine stille Klangdatei, Apples Verzeichnis nachgebildet; nichts geht ins Netz.
import { test, expect } from './clock.js';
import { start } from './gesamttest/lib.js';
import { settle } from './settle.js';
import { openHome, homeFixture, trip, day as fday } from './home0460-fixture.js';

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
const WAV = silence(20);
async function sound(context) {
  // a server that allows the app to read the file (CORS), with pieces (206)
  await context.route(/audio\.example\.test/, (route) => {
    const h = { 'access-control-allow-origin': '*', 'accept-ranges': 'bytes' };
    const m = /bytes=(\d+)-(\d*)/.exec(route.request().headers().range ?? '');
    if (!m) return route.fulfill({ status: 200, contentType: 'audio/wav', headers: { ...h, 'content-length': String(WAV.length) }, body: WAV });
    const a = Number(m[1]);
    const b = m[2] ? Number(m[2]) : WAV.length - 1;
    return route.fulfill({ status: 206, contentType: 'audio/wav', headers: { ...h, 'content-range': `bytes ${a}-${b}/${WAV.length}` }, body: WAV.subarray(a, b + 1) });
  });
  // a server that does not allow it: the browser refuses the read (CORS) like a failed request (a fulfilled answer would skip that check)
  await context.route(/closed\.example\.test/, (route) => route.abort('failed'));
}

let ref = Date.now();
const day = (offset) => {
  const d = new Date(ref);
  d.setDate(d.getDate() - offset);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T08:00:00Z`;
};
const ep = (id, title, host) => ({ wrapperType: 'podcastEpisode', kind: 'podcast-episode', trackId: id, trackName: title, collectionId: 4001, collectionName: 'Klangsendung', trackTimeMillis: 40 * 60000, releaseDate: day(1), genres: [{ name: 'Sports' }], description: 'Eine erfundene Folge.', episodeUrl: `https://${host}/${id}.wav` });
const SEARCH = { Radtraining: [ep(9001, 'Klangfolge Eins', 'audio.example.test'), ep(9002, 'Klangfolge Zu', 'closed.example.test')] };

test.describe('Hoeren offline', () => {
  let page;
  let context;
  test.beforeEach(async ({ browser }, info) => {
    context = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/Zurich', serviceWorkers: 'block', baseURL: info.project.use.baseURL, permissions: [] });
    page = await context.newPage();
    await start(page, context, info, { lang: 'de' });
    await context.route(/itunes\.apple\.com\/search/, (route) => {
      const u = new URL(route.request().url()).searchParams;
      return route.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: { resultCount: 1, results: u.get('entity') === 'podcastEpisode' ? (SEARCH[u.get('term')] ?? []) : [] } });
    });
    await context.route(/itunes\.apple\.com\/lookup/, (route) => route.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: { resultCount: 0, results: [] } }));
    await sound(context);
    await settle(page);
    ref = await page.evaluate(() => Date.now());
  });
  test.afterEach(async () => {
    await context.close();
  });

  test('Aufs Handy laden, Block Auf dem Handy, Loeschen mit Rueckgaengig, Server ohne Erlaubnis', async () => {
    await page.goto('./#/hoeren');
    const row = page.locator('[data-episode="9001"]').first();
    await expect(row).toBeVisible();
    await expect(page.locator('[data-hoeren-offline]')).toHaveCount(0);
    // … › Aufs Handy laden
    await row.getByRole('button', { name: 'Mehr zu «Klangfolge Eins»' }).click();
    await page.getByRole('menuitem', { name: /Aufs Handy laden/ }).click();
    await expect(row.locator('[data-episode-kept]')).toContainText('auf dem Handy');
    const block = page.locator('[data-hoeren-offline]');
    await expect(block).toBeVisible();
    await expect(block.locator('[data-offline-item="9001"]')).toContainText('Klangfolge Eins');
    await expect(block).toContainText('spielt ohne Internet');
    // the file lies in the browser's storage
    expect(await page.evaluate(async () => !!(await (await caches.open('pg-hoeren-offline')).match('https://audio.example.test/9001.wav')))).toBe(true);
    // plays from there in the player
    await block.locator('[data-offline-play]').click();
    await expect(page.locator('[data-podcast-player]')).toContainText('Klangfolge Eins');
    await page.locator('[data-podcast-stop]').click();
    // how long heard ones stay
    await expect(block.locator('[data-offline-keep]')).toHaveValue('7');
    await block.locator('[data-offline-keep]').selectOption('30');
    await expect(block.locator('[data-offline-keep]')).toHaveValue('30');
    // … › Löschen, then Undo
    await block.getByRole('button', { name: /Mehr zu Klangfolge Eins/ }).click();
    await page.getByRole('menuitem', { name: /Löschen/ }).click();
    await expect(page.locator('[data-hoeren-offline]')).toHaveCount(0);
    await page.getByRole('button', { name: 'Rückgängig' }).first().click();
    await expect(page.locator('[data-hoeren-offline] [data-offline-item="9001"]')).toBeVisible();
    // a server without permission: the row says so, nothing is kept
    const closed = page.locator('[data-episode="9002"]').first();
    await closed.getByRole('button', { name: 'Mehr zu «Klangfolge Zu»' }).click();
    await page.getByRole('menuitem', { name: /Aufs Handy laden/ }).click();
    await expect(closed.locator('[data-episode-note]')).toContainText('erlaubt das Speichern nicht');
    await expect(page.locator('[data-hoeren-offline] [data-offline-item]')).toHaveCount(1);
  });
});

test('Fuer die Fahrt: gemerkte Folgen fuellen die Fahrzeit, Alle abspielen, Aufs Handy laden', async ({ page, context }, info) => {
  const JURA = 'test_data_gtp_Jura-Wochenende';
  await context.addInitScript((id) => localStorage.setItem('pack.currentTrip', id), JURA);
  const d = homeFixture();
  d.tables.trips = [trip('Jura-Wochenende', fday(-1), { days: 3 }), ...d.tables.trips.filter((x) => !/TEST-Runde/.test(x.title))];
  await openHome(page, context, info, { data: d });
  await context.route(/itunes\.apple\.com/, (route) => route.fulfill({ json: { resultCount: 0, results: [] }, headers: { 'access-control-allow-origin': '*' } }));
  await sound(context);
  // «Hörbuch für die Tour» (Idee 1): the Internet Archive with one fictional book
  const acors = { 'access-control-allow-origin': '*' };
  await context.route(/archive\.org\/advancedsearch\.php/, (route) => route.fulfill({ headers: acors, json: { response: { numFound: 1, docs: [{ identifier: 'erfundene_tourfahrt_librivox', title: 'Die erfundene Tourfahrt', creator: 'Erna Beispiel', runtime: '3:00:00' }] } } }));
  await context.route(/archive\.org\/metadata\//, (route) => route.fulfill({ headers: acors, json: { metadata: { identifier: 'erfundene_tourfahrt_librivox' }, files: [1, 2].map((n) => ({ name: `t_0${n}_64kb.mp3`, title: `Kapitel ${n}`, length: '30:00', track: String(n) })) } }));
  const saved = (id, title, min) => [id, { s: 'saved', at: fday(0), e: { id, showId: '4001', show: 'Klangsendung', title, min, date: fday(-2), text: '', link: `https://podcasts.apple.com/podcast/id4001?i=${id}`, audio: `https://audio.example.test/${id}.wav` } }];
  await page.evaluate(
    async (marks) => {
      await new Promise((resolve, reject) => {
        const rq = indexedDB.open('pack-generator');
        rq.onerror = () => reject(rq.error);
        rq.onsuccess = () => {
          const tx = rq.result.transaction('settings', 'readwrite');
          tx.objectStore('settings').put({ key: 'hoeren', value: { marks } });
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => reject(tx.error);
        };
      });
    },
    Object.fromEntries([saved('9101', 'Fahrtfolge Eins', 45), saved('9102', 'Fahrtfolge Zwei', 50), saved('9103', 'Fahrtfolge Lang', 400)]),
  );
  await page.goto('./#/ride');
  await expect(page.locator('#now-h')).toBeVisible({ timeout: 30_000 });
  const card = page.locator('[data-bereit]');
  await card.locator(':scope > summary').click();
  const fdf = card.locator('[data-fuer-die-fahrt]');
  await expect(fdf).toBeVisible();
  await expect(fdf).toContainText('Für die Fahrt');
  // the long one does not fit the ride and stays out
  await expect(fdf.locator('[data-fdf-item]')).toHaveCount(2);
  await expect(fdf).not.toContainText('Fahrtfolge Lang');
  // play all: the first one starts in the player
  await fdf.locator('[data-fdf-play]').click();
  await expect(fdf.locator('[data-fdf-item].on')).toHaveCount(1);
  await expect(page.locator('[data-podcast-float]')).toBeVisible();
  // save to phone: everything is on the phone
  await fdf.locator('[data-fdf-keep]').click();
  await expect(fdf.locator('[data-fdf-kept]')).toContainText('Alles ist auf dem Handy');
  await expect(fdf.locator('[data-fdf-keep]')).toHaveCount(0);
  // no audiobook going on: the card offers one for the ride, with «Save for the tour»
  const tb = card.locator('[data-tour-buch]');
  await expect(tb).toContainText('Hörbuch für die Fahrt');
  await expect(tb).toContainText('Die erfundene Tourfahrt');
  await expect(tb.locator('[data-book-ride-line]')).toContainText('Für deine Tour heute');
  await expect(tb.locator('[data-book-ride-keep]')).toBeVisible();
  // at 320 px the button stays inside the card and the screen (impeccable 22.12.: it stood 30 px over the edge)
  await page.setViewportSize({ width: 320, height: 800 });
  await expect
    .poll(() => tb.evaluate((el) => {
      const b = el.querySelector('[data-book-ride-keep]').getBoundingClientRect();
      const c = el.closest('[data-bereit]').getBoundingClientRect();
      return b.right <= Math.min(c.right, document.documentElement.clientWidth) + 0.5;
    }))
    .toBe(true);
});
