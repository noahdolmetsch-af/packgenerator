// Bereich: Kochen und Alltag
// «Hören» › Als Nächstes (Noah 20.12.2026 «4a»: eine Liste für Folgen, Kapitel, Videos und Übungen). Eine Folge und eine Übung kommen in die
// Liste, die Liste lässt sich ordnen, der Player nimmt den Ersten, eine Übung wartet auf «Starten». Apples Verzeichnis und die Klangdateien
// werden nachgebildet (erfundene Folgen, stille Dateien), nichts geht ins Netz.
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

// the kinds of the stored list «Als Nächstes» (db.settings «hoeren.queue»), in order
const storedKinds = (page) =>
  page.evaluate(
    () =>
      new Promise((ok) => {
        const q = indexedDB.open('pack-generator');
        q.onerror = () => ok(null);
        q.onsuccess = () => {
          const r = q.result.transaction('settings').objectStore('settings').get('hoeren.queue');
          r.onsuccess = () => ok((r.result?.value ?? []).map((x) => x.kind));
          r.onerror = () => ok(null);
        };
      }),
  );

test.describe('Hoeren Als Naechstes', () => {
  let page;
  let context;
  test.beforeEach(async ({ browser }, info) => {
    context = await browser.newContext({ viewport: { width: 1440, height: 800 }, timezoneId: 'Europe/Zurich', serviceWorkers: 'block', baseURL: info.project.use.baseURL, permissions: [] });
    page = await context.newPage();
    await start(page, context, info, { lang: 'de' });
    await context.route(/itunes\.apple\.com\/(search|lookup)/, (route) => {
      const u = new URL(route.request().url()).searchParams;
      const results = u.get('entity') === 'podcastEpisode' && u.get('term') === 'Radtraining' ? [ep(9001, 'Klangfolge Eins'), ep(9002, 'Klangfolge Zwei')] : [];
      return route.fulfill({ headers: cors, json: { resultCount: results.length, results } });
    });
    await context.route(/audio\.example\.test/, sound);
    await settle(page);
    ref = await page.evaluate(() => Date.now());
  });
  test.afterEach(async () => {
    await context.close();
  });

  test('Folge und Uebung in die Liste, ordnen, der Player nimmt die erste, eine Uebung wartet auf Starten', async () => {
    await page.goto('./#/hoeren?tab=uebungen');
    const list = page.locator('[data-als-naechstes]');
    await expect(list).toHaveCount(0);
    // a guided exercise: the small button on its row
    await page.locator('[data-uebung="box"] [data-next-add]').click();
    await expect(list.locator('[data-next-row]')).toHaveCount(1);
    await expect(page.locator('[data-uebung="box"] [data-next-add]')).toHaveAttribute('aria-pressed', 'true');
    // an episode: ⋯ › Als Nächstes
    await page.goto('./#/hoeren');
    await page.locator('[data-episode="9002"] button.dots').click();
    await page.getByRole('menuitem', { name: /Als Nächstes/ }).click();
    await expect(page.getByText('«Klangfolge Zwei» kommt als Nächstes.')).toBeVisible();
    const rows = list.locator('[data-next-row]');
    await expect(rows).toHaveCount(2);
    await expect(rows.first()).toHaveAttribute('data-next-row', 'exercise');
    // ⋯ › Ganz nach oben puts the episode first
    await rows.nth(1).locator('button.dots').click();
    await page.getByRole('menuitem', { name: /Ganz nach oben/ }).click();
    await expect(rows.first()).toHaveAttribute('data-next-row', 'ep');
    // the new order is written to the device before the new start (the card changes first, the write follows a moment later)
    await expect.poll(() => storedKinds(page)).toEqual(['ep', 'exercise']);
    // the list stays after a new start
    await page.reload();
    await expect(rows).toHaveCount(2);
    // the player: what comes next is the first of the list
    await page.locator('[data-episode="9001"] [data-episode-play]').click();
    const next = page.locator('[data-podcast-next]');
    await expect(next).toContainText('Klangfolge Zwei');
    await next.getByRole('button', { name: 'Jetzt abspielen' }).click();
    await expect(page.locator('[data-podcast-player]')).toContainText('Klangfolge Zwei');
    // what starts leaves the list; the exercise waits for a tap
    await expect(rows).toHaveCount(1);
    await expect(next).toContainText('Als Nächstes · Übung');
    await next.getByRole('button', { name: 'Start', exact: true }).click();
    await expect(page).toHaveURL(/tab=uebungen&play=box/);
    await expect(list).toHaveCount(0);
  });

  test('Liste leeren mit Rueckgaengig', async () => {
    await page.goto('./#/hoeren?tab=uebungen');
    const rows = page.locator('[data-als-naechstes] [data-next-row]');
    await page.locator('[data-uebung="box"] [data-next-add]').click();
    await expect(rows).toHaveCount(1);
    await expect(page.getByText('«Box-Atmung» kommt als Nächstes.')).toBeVisible();
    await page.locator('[data-uebung="ruhig"] [data-next-add]').click();
    await expect(page.locator('[data-uebung="ruhig"] [data-next-add]')).toHaveAttribute('aria-pressed', 'true');
    await expect(rows).toHaveCount(2);
    await page.locator('[data-next-clear]').click();
    await expect(rows).toHaveCount(0);
    // the Undo of this very note (older notes keep their own)
    await page.locator('.rstack > div', { hasText: 'Die Liste «Als Nächstes» ist leer.' }).getByRole('button', { name: 'Rückgängig', exact: true }).click();
    await expect(rows).toHaveCount(2);
    // the small button takes it out again
    await page.locator('[data-uebung="box"] [data-next-add]').click();
    await expect(rows).toHaveCount(1);
  });
});
