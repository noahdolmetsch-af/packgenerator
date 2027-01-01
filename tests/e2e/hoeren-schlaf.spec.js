// Bereich: Kochen und Alltag
// «Hören»: eingeschlafen und Lesezeichen (Hörbuch-Idee 3, Noah 22.12.2026): der Schlaf-Timer stoppt ein Kapitel, die Stelle geht 5 Minuten
// zurück und der Player sagt es mit «Doch ab …»; «Lesezeichen» im Player steht im Fenster «Buch» und unter Favoriten, Löschen mit Rückgängig.
// Das Internet Archive wird nachgebildet (erfundenes Buch, stille Kapitel), nichts geht ins Netz.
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
const LONG = silence(600);
const ID = 'erfundene_bergfahrt_librivox';
const DOCS = [{ identifier: ID, title: 'Die erfundene Bergfahrt', creator: 'Erna Beispiel', runtime: '2:10:00' }];
const cors = { 'access-control-allow-origin': '*', 'accept-ranges': 'bytes' };
// a sound file with range answers (206), so a jump holds
const sound = (route) => {
  const m = /bytes=(\d+)-(\d*)/.exec(route.request().headers().range ?? '');
  if (!m) return route.fulfill({ status: 200, contentType: 'audio/wav', headers: cors, body: LONG });
  const a = Number(m[1]);
  const b = m[2] ? Math.min(Number(m[2]), LONG.length - 1) : LONG.length - 1;
  return route.fulfill({ status: 206, contentType: 'audio/wav', headers: { ...cors, 'content-range': `bytes ${a}-${b}/${LONG.length}` }, body: LONG.subarray(a, b + 1) });
};

test.describe('Hoeren eingeschlafen und Lesezeichen', () => {
  let page;
  let context;
  test.beforeEach(async ({ browser }, info) => {
    context = await browser.newContext({ viewport: { width: 1440, height: 800 }, timezoneId: 'Europe/Zurich', serviceWorkers: 'block', baseURL: info.project.use.baseURL, permissions: [] });
    page = await context.newPage();
    await start(page, context, info, { lang: 'de' });
    await context.route(/itunes\.apple\.com\/(search|lookup)/, (route) => route.fulfill({ headers: cors, json: { resultCount: 0, results: [] } }));
    await context.route(/archive\.org\/advancedsearch\.php/, (route) => route.fulfill({ headers: cors, json: { response: { numFound: 1, docs: DOCS } } }));
    await context.route(/archive\.org\/metadata\//, (route) =>
      route.fulfill({
        headers: cors,
        json: {
          metadata: { identifier: ID, description: 'Eine erfundene Geschichte.' },
          files: [1, 2, 3].map((n) => ({ name: `${ID}_0${n}_64kb.mp3`, title: `Kapitel Nummer ${n}`, length: '10:00', track: String(n) })),
        },
      }),
    );
    await context.route(/archive\.org\/download\//, sound);
    await settle(page);
  });
  test.afterEach(async () => {
    await context.close();
  });

  const playBook = async () => {
    await page.goto('./#/hoeren?tab=buecher');
    // the book stands on its shelf, so not again in the list below (impeccable 29.12.2026): the window of the book plays it
    await page.locator(`[data-shelf-book="${ID}"] button`).first().click();
    await page.locator(`[data-book-info="${ID}"] [data-book-info-play]`).click();
    await page.locator(`[data-book-info="${ID}"] .vd-x`).click();
    const card = page.locator('[data-podcast-player]');
    await expect(card).toContainText('Kapitel Nummer 1');
    await expect(card.locator('[data-podcast-toggle]')).toHaveAttribute('aria-label', 'Pause');
    return card;
  };

  test('Schlaf-Timer stoppt das Kapitel: 5 Minuten zurueck, Zeile im Player, Doch ab', async () => {
    await page.clock.install({ time: new Date('2026-12-16T22:00:00+01:00') });
    const card = await playBook();
    // let the chapter run past 5 minutes, then the timer of 5 minutes stops it
    await card.locator('[data-podcast-seek]').fill('420');
    await expect(card.locator('[data-podcast-time]')).toHaveText(/^7:/);
    await card.locator('[data-podcast-sleep]').selectOption('5');
    await expect(card.locator('[data-podcast-sleepnote]')).toBeVisible();
    await page.clock.runFor(5 * 60_000 + 6_000);
    const line = card.locator('[data-podcast-slept]');
    await expect(line).toContainText('Du bist wohl eingeschlafen: weiter ab');
    await expect(card.locator('[data-podcast-toggle]')).toHaveAttribute('aria-label', 'Abspielen');
    const back = Number((await card.locator('[data-podcast-seek]').inputValue()) || 0);
    expect(back).toBeGreaterThan(100);
    expect(back).toBeLessThan(140);
    // «Doch ab …» goes to where the timer stopped it, and the line goes
    await expect(line.locator('[data-podcast-wake]')).toContainText(/^Doch ab 7:/);
    await line.locator('[data-podcast-wake]').click();
    await expect(line).toHaveCount(0);
    expect(Number(await card.locator('[data-podcast-seek]').inputValue())).toBeGreaterThanOrEqual(419);
  });

  test('Lesezeichen im Player: im Buchfenster und unter Favoriten, abspielen, loeschen mit Rueckgaengig', async () => {
    const card = await playBook();
    await card.locator('[data-podcast-seek]').fill('125');
    await expect(card.locator('[data-podcast-time]')).toHaveText(/^2:0/);
    await card.locator('[data-podcast-bookmark]').click();
    await expect(page.locator('.rstack')).toContainText('Lesezeichen bei 2:0');
    await card.locator('[data-podcast-toggle]').click();
    // the window of the book lists it above the chapters
    await page.locator(`[data-shelf-book="${ID}"] button`).first().click();
    const info = page.locator(`[data-book-info="${ID}"]`);
    const mark = info.locator('[data-book-marks] [data-book-mark]');
    await expect(mark).toHaveCount(1);
    await expect(mark).toContainText('Kapitel 1 · 2:0');
    await info.locator('.vd-x').click();
    // the closed window gives its history entry back one task later (history.back()): a goto before that is undone by it
    await expect(info).toBeHidden();
    await expect.poll(() => page.evaluate(() => !history.state?.pgDialog)).toBe(true);
    // Favourites: all bookmarks; a tap plays from there
    await page.goto('./#/hoeren?tab=favoriten');
    const fav = page.locator('[data-favs-group="bookmarks"] [data-favs-bookmark]');
    await expect(fav).toHaveCount(1);
    await expect(fav).toContainText('Die erfundene Bergfahrt · Kapitel 1 · 2:0');
    await card.locator('[data-podcast-seek]').fill('10');
    await fav.locator('[data-favs-bookmark-play]').click();
    await expect(card.locator('[data-podcast-toggle]')).toHaveAttribute('aria-label', 'Pause');
    await expect.poll(async () => Number(await card.locator('[data-podcast-seek]').inputValue())).toBeGreaterThanOrEqual(124);
    // delete with Undo
    await fav.locator('button.dots').click();
    await page.locator('[data-menu="remove"]:visible').click();
    await expect(page.locator('[data-favs-group="bookmarks"]')).toHaveCount(0);
    await page.locator('.rstack > div', { hasText: 'gelöscht' }).getByRole('button', { name: 'Rückgängig', exact: true }).click();
    await expect(fav).toHaveCount(1);
  });
});
