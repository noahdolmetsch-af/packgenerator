// Bereich: Training, Woche und Challenge
// «Playlist» auf der Meditationsseite (Noah 30.11.2026 «1a 2a 3a 4a 5b»), Handy und Computer, Deutsch, feste Uhr (page.clock):
// 1. Leer: ein Satz sagt warum, «+ Playlist» öffnet das Feld; ein Link, der kein YouTube ist, wird abgewiesen.
// 2. Eine Playlist anlegen: der Player lädt erst nach dem Tipp (youtube-nocookie), «In YouTube öffnen» zeigt auf YouTube.
// 3. Mehrere Listen: wählen, umbenennen, entfernen mit Rückgängig.
// 4. «Mit Playlist starten»: der Timer läuft, die Sitzung ist Art «Geführt» und zählt als Meditation.
// 5. «Heute vielleicht»: ein Satz nach Tageszeit, «Heute nicht» blendet ihn aus.
// Keine Seitwärts-Scrollleiste, keine Seitenfehler. Nur erfundene Daten (Test-Ids), keine echte Playlist.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';

const T = (en, vars) => {
  const s = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};
const D0 = '2026-10-09T07:00:00+02:00';
const LIST_A = 'PLtestAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
const LIST_B = 'PLtestBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB';

async function open(page, context) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  // the player's own page: an empty answer (an aborted frame shows the browser's error page, which reads localStorage and fails)
  await context.route(/^https:\/\/www\.youtube-nocookie\.com\//, (route) => route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>player</title>' }));
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(D0) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/flow/act/meditation');
  await ready(page);
  return errors;
}
const sessions = (page) =>
  page.evaluate(async () => {
    const db = await new Promise((res) => {
      const r = indexedDB.open('pack-generator');
      r.onsuccess = () => res(r.result);
    });
    const rows = await new Promise((res) => {
      const q = db.transaction('flowSessions').objectStore('flowSessions').getAll();
      q.onsuccess = () => res(q.result);
    });
    db.close();
    return rows;
  });
async function addList(page, name, url) {
  const card = page.locator('[data-playlist-card]');
  const toggle = card.locator('[data-playlist-add]');
  if (await toggle.count()) await toggle.click();
  else await card.locator('[data-playlist-first]').click();
  await card.locator('[data-playlist-form] input').first().fill(name);
  await card.locator('[data-playlist-form] input[type=url]').fill(url);
  await card.getByRole('button', { name: T('Add playlist') }).click();
  await expect(card.locator('[data-playlist-form]')).toHaveCount(0); // saved: the lists are on screen before the next step
  await expect(card.locator('[data-playlist-add]')).toBeVisible();
}

test.describe('Meditation: Playlist', () => {
  test('a blocked video is skipped by itself: the player reports the error, the page asks for the next video', async ({ page, context }) => {
    const errors = await open(page, context);
    // a made-up player: it reports «embedding blocked» (101) as soon as the page listens, and shows «video-2» after «nextVideo»
    await context.route(/^https:\/\/www\.youtube-nocookie\.com\//, (route) =>
      route.fulfill({
        contentType: 'text/html',
        body: `<!doctype html><body>video-1<script>addEventListener('message',(e)=>{let m;try{m=JSON.parse(e.data)}catch{return}
if(m.event==='listening')parent.postMessage(JSON.stringify({event:'onError',info:101}),'*');
if(m.event==='command'&&m.func==='nextVideo')document.body.textContent='video-2';});</script></body>`,
      }),
    );
    await addList(page, 'Morgen', `https://www.youtube.com/playlist?list=${LIST_A}`);
    const card = page.locator('[data-playlist-card]');
    await card.locator('[data-playlist-play]').click();
    const frame = page.frameLocator('[data-playlist-player] iframe');
    await expect(frame.locator('body')).toHaveText('video-2');
    await expect(card.locator('[data-playlist-blocked]')).toContainText(T('{n} blocked video skipped.', { n: 1 }));
    expect(errors).toEqual([]);
  });

  test('empty, a wrong link, a playlist, the player only after a tap', async ({ page, context }) => {
    const errors = await open(page, context);
    const card = page.locator('[data-playlist-card]');
    await expect(card).toBeVisible();
    await expect(card.getByText(T('No playlist yet.'))).toBeVisible();
    await card.locator('[data-playlist-first]').click();
    await card.locator('[data-playlist-form] input[type=url]').fill('https://example.com/video');
    await card.getByRole('button', { name: T('Add playlist') }).click();
    await expect(card.getByText(T('That is not a YouTube link.'))).toBeVisible();
    await card.locator('[data-playlist-form] input').first().fill('Morgen');
    await card.locator('[data-playlist-form] input[type=url]').fill(`https://www.youtube.com/playlist?list=${LIST_A}`);
    await card.getByRole('button', { name: T('Add playlist') }).click();
    await expect(card.locator('[data-playlist]')).toHaveText('Morgen');
    // the player is not there before the tap: YouTube hears nothing yet
    await expect(card.locator('iframe')).toHaveCount(0);
    await card.locator('[data-playlist-play]').click();
    const src = await card.locator('iframe').getAttribute('src');
    expect(src).toContain('https://www.youtube-nocookie.com/embed/videoseries');
    expect(src).toContain(`list=${LIST_A}`);
    await expect(card.locator('[data-playlist-open]')).toHaveAttribute('href', `https://www.youtube.com/playlist?list=${LIST_A}`);
    // «This video is unavailable» (embedding blocked by its owner): a line under the open player says what to do (Noah 05.12.2026)
    await expect(card.locator('[data-playlist-blocked]')).toContainText(T('Open in YouTube'));
    await card.getByRole('button', { name: T('Close the player') }).click();
    await expect(card.locator('iframe')).toHaveCount(0);
    // the list stays after a reload
    await page.reload();
    await ready(page);
    await expect(page.locator('[data-playlist]')).toHaveText('Morgen');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    expect(errors).toEqual([]);
  });

  test('several lists: choose, rename, remove with Undo', async ({ page, context }) => {
    const errors = await open(page, context);
    const card = page.locator('[data-playlist-card]');
    await addList(page, 'Morgen', `https://www.youtube.com/playlist?list=${LIST_A}`);
    await addList(page, '', `https://youtu.be/abcDEF12345`);
    await expect(card.locator('[data-playlist]')).toHaveText(['Morgen', 'Playlist 2']);
    await card.locator('[data-playlist]').first().click();
    await expect(card.locator('[data-playlist]').first()).toHaveAttribute('aria-pressed', 'true');
    // Impeccable Meditation 29.12.2026: rename and remove are in the menu «…» of the card (no loose links)
    await card.getByRole('button', { name: T('More for {name}', { name: 'Morgen' }) }).click();
    await page.getByRole('menuitem', { name: new RegExp(T('Change|item')) }).click();
    const dlg = page.locator('dialog[open]');
    await dlg.locator('input').fill('Einschlafen');
    await dlg.locator('input').press('Enter');
    await expect(card.locator('[data-playlist]').first()).toHaveText('Einschlafen');
    await card.getByRole('button', { name: T('More for {name}', { name: 'Einschlafen' }) }).click();
    await page.getByRole('menuitem', { name: new RegExp(T('Delete|item')) }).click();
    await expect(card.locator('[data-playlist]')).toHaveText(['Playlist 2']);
    await page.getByRole('button', { name: /Rückgängig/ }).first().click();
    await expect(card.locator('[data-playlist]')).toHaveText(['Einschlafen', 'Playlist 2']);
    expect(errors).toEqual([]);
  });

  test('start with playlist: the timer runs, the session is «Guided»', async ({ page, context }) => {
    const errors = await open(page, context);
    const card = page.locator('[data-playlist-card]');
    await addList(page, 'Morgen', `https://www.youtube.com/playlist?list=${LIST_A}`);
    await card.locator('[data-playlist-start]').click();
    await expect(page.locator('[data-end-session]')).toBeVisible();
    await page.clock.fastForward(65_000);
    await page.locator('[data-end-session]').click();
    await page.locator('[data-end-confirm]').click(); // before the time «Beenden» asks once
    await expect.poll(async () => (await sessions(page)).map((s) => s.art)).toContain('guided');
    expect(errors).toEqual([]);
  });

  test('«Maybe today» by time of day, hidden for the day', async ({ page, context }) => {
    await open(page, context);
    const card = page.locator('[data-playlist-card]');
    await addList(page, 'Morgen', `https://www.youtube.com/playlist?list=${LIST_B}`);
    await expect(card.locator('[data-playlist-suggest]')).toContainText(T('Maybe today: {n} minutes to start the day.', { n: '10' }));
    await card.locator('[data-suggest-hide]').click();
    await expect(card.locator('[data-playlist-suggest]')).toHaveCount(0);
  });
});
