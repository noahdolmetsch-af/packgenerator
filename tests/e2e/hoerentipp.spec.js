// Bereich: Kochen und Alltag
// «Hör-Tipp» trifft «Hören» (Noah 17.12.2026): in the card «Bereit für heute?» one real episode of Hören fits the kind of tour; a tap opens it in the
// podcast app, «Andere» shows the next one, «Sendung behalten» makes the show your own tip, «Mehr in Hören ›» opens the topic first. Fictional data only
// (test_data_gtp_), the clock on Friday 9 October 2026; Apple's directory is mocked, nothing leaves the preview.
import { test, expect } from './clock.js';
import { openHome, homeFixture, tr, trip, day } from './home0460-fixture.js';
import { sigOf } from '../../src/lib/hoeren/hoeren.js';

const T = tr('de');
const JURA = 'test_data_gtp_Jura-Wochenende';
const eps = [
  { id: '9001', showId: '5001', show: 'Testsendung Velo', title: 'Testfolge Nachtfahrt', min: 42, date: day(-2) },
  { id: '9002', showId: '5002', show: 'Testsendung Weit', title: 'Testfolge Passstrasse', min: 35, date: day(-5) },
].map((e) => ({ ...e, text: '', link: `https://podcasts.apple.com/podcast/id${e.showId}?i=${e.id}`, audio: '', genres: ['Sports'], src: 'search' }));

async function open(page, context, info) {
  await context.addInitScript((id) => localStorage.setItem('pack.currentTrip', id), JURA);
  const d = homeFixture();
  d.tables.trips = [trip('Jura-Wochenende', day(-1), { days: 3 }), ...d.tables.trips.filter((x) => !/TEST-Runde/.test(x.title))];
  await openHome(page, context, info, { data: d });
  // after openHome: its own «no network» rule is older than this one and loses
  await context.route(/itunes\.apple\.com/, (route) => route.fulfill({ json: { resultCount: 0, results: [] }, headers: { 'access-control-allow-origin': '*' } }));
  // the saved answer of Hören for the topic «Bikepacking and races» (made as the page Hören leaves it)
  await page.evaluate(
    async ({ list, sig }) => {
      await new Promise((resolve, reject) => {
        const rq = indexedDB.open('pack-generator');
        rq.onerror = () => reject(rq.error);
        rq.onsuccess = () => {
          const tx = rq.result.transaction('meta', 'readwrite');
          tx.objectStore('meta').put({ key: 'hoeren.cache', value: { at: Date.now(), showsAt: Date.now(), byShow: {}, byShelf: { rennen: { sig, at: Date.now(), eps: list } } } });
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => reject(tx.error);
        };
      });
    },
    { list: eps, sig: sigOf({ terms: ['Bikepacking', 'Ultracycling Rennen'] }) },
  );
  await page.goto('./#/ride');
  await expect(page.locator('#now-h')).toBeVisible({ timeout: 30_000 });
}

test('Hoertipp: eine echte Folge aus Hoeren, Andere, Sendung behalten, Mehr in Hoeren', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page, context, info);
  const card = page.locator('[data-bereit]');
  await card.locator(':scope > summary').click();
  const folge = card.locator('[data-hoeren-tour]');
  await expect(folge).toBeVisible();
  // the newest episode, a real link into Apple's page of the episode (it offers Spotify, Apple and others by itself)
  await expect(folge).toContainText('Testfolge Nachtfahrt');
  await expect(folge).toContainText('Testsendung Velo');
  await expect(folge.locator('a.uw-ep')).toHaveAttribute('href', eps[0].link);
  await expect(folge.locator('a.uw-ep')).toHaveAttribute('target', '_blank');
  // «Andere»: the next one
  await folge.locator('[data-hoeren-tour-other]').click();
  await expect(folge).toContainText('Testfolge Passstrasse');
  // «Sendung behalten»: the show becomes your own tip, with the place it opens in
  await folge.getByRole('button', { name: T('More for «{what}»', { what: 'Testfolge Passstrasse' }) }).click();
  await page.getByRole('menuitem', { name: new RegExp(T('Keep the show')) }).click();
  const tip = card.locator('.tl a.uw-listen', { hasText: 'Testsendung Weit' });
  await expect(tip).toBeVisible();
  await expect(tip).toHaveAttribute('href', 'https://podcasts.apple.com/podcast/id5002');
  await expect(tip.locator('.host')).toHaveText('Apple Podcasts');
  // the topic of Hören for this kind of tour opens first
  await folge.locator('[data-hoeren-tour-more]').click();
  await expect(page).toHaveURL(/#\/hoeren\?topic=rennen/);
  const first = page.locator('[data-hoeren-shelves] [data-shelf]').first();
  await expect(first).toHaveAttribute('data-shelf', 'rennen');
  await expect(first).toContainText(T('For your tour'));
  await expect(first.locator('[data-episode]').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('Hoertipp: ein Link nennt, wohin er springt, und ohne gespeicherte Antwort fuehrt eine Zeile nach Hoeren', async ({ page, context }, info) => {
  await context.addInitScript((id) => localStorage.setItem('pack.currentTrip', id), JURA);
  const asked = [];
  await context.route(/itunes\.apple\.com/, (route) => (asked.push(route.request().url()), route.fulfill({ json: { resultCount: 0, results: [] }, headers: { 'access-control-allow-origin': '*' } })));
  const d = homeFixture();
  d.tables.trips = [trip('Jura-Wochenende', day(-1), { days: 3 }), ...d.tables.trips.filter((x) => !/TEST-Runde/.test(x.title))];
  await openHome(page, context, info, { data: d });
  await page.goto('./#/ride');
  await expect(page.locator('#now-h')).toBeVisible({ timeout: 30_000 });
  const card = page.locator('[data-bereit]');
  await card.locator(':scope > summary').click();
  // Hören was never opened: nothing is asked, one quiet line leads there
  await expect(card.locator('[data-hoeren-tour-link]')).toBeVisible();
  await expect(card.locator('[data-hoeren-tour]')).toHaveCount(0);
  // «nothing goes out»: let the card's idle moment pass (it would ask now if it asked at all)
  await page.evaluate(() => new Promise((r) => (globalThis.requestIdleCallback ?? setTimeout)(() => setTimeout(r, 300), { timeout: 3000 })));
  expect(asked).toEqual([]);
  // an own link: the form says where it opens
  await card.getByRole('button', { name: T('Add a listening tip') }).click();
  await card.getByLabel(T('Link')).fill('https://open.spotify.com/show/abc');
  await expect(card.locator('[data-listen-target]')).toContainText('Spotify');
  await card.getByLabel(T('Name')).fill('Test Playlist');
  await card.getByRole('button', { name: T('Add') }).click();
  await expect(card.locator('.tl a.uw-listen .host')).toHaveText('Spotify');
});
