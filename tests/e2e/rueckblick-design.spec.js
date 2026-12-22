// v0.109.0 Design-Refresh P6 «Rückblick, Auswerten, Fahrten» (T14–T23, approved 12.10.2026): «Tour beendet»,
// the debrief in two columns, the saved debrief, Rückblick, Gelernt, Dein Tempo, Logbuch, Vergangene Touren,
// Fahrten and one ride. Fictional fixture (test_data_gtp_), German, phone + desktop, no horizontal scroll,
// 44 px tap targets.
import { tapMin } from './tapmin.js';
import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { importAndSettle } from './settle.js';

const FIX = fileURLToPath(new URL('../fixtures/gesamttest/test_data_gtp_daten.json', import.meta.url));
const T = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const wide = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
// the fixture: a 3-day trip ended on 10 October, its debrief still open; an older trip with a saved debrief
const ENDED = 'test_data_gtp_trip24';
const SAVED = 'test_data_gtp_trip02';
const RIDE = 'ride-gtp-01';

async function start(page, context) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  page.on('dialog', (d) => d.accept());
  // a fixed time in Europe/Zurich, so the days of the trips do not drift
  await page.clock.setFixedTime(new Date('2026-10-12T10:00:00+02:00'));
  await page.goto('./');
  await importAndSettle(page, FIX);
  await page.evaluate((x) => localStorage.setItem('pack.currentTrip', x), ENDED);
}

/** No horizontal scroll, also on a small phone (320 px). */
async function fits(page, info) {
  expect(await wide(page)).toBeLessThanOrEqual(0);
  if (info.project.name === 'phone') {
    await page.setViewportSize({ width: 320, height: 760 });
    await expect.poll(() => page.evaluate(() => innerWidth)).toBe(320);
    expect(await wide(page)).toBeLessThanOrEqual(0);
  }
}

/**
 * The new rows, chips, path links and buttons are at least --tap high (44 px on touch, 36 px with a mouse). A small button (`.btn.sm`) is 44 px only on a
 * touch screen (app.css `pointer: coarse`, plus an invisible tap area); with a mouse it is meant to be 32 px, so it
 * counts only where the page has a coarse pointer.
 */
async function targets(page) {
  const min = (await tapMin(page)) - 0.5; // 44 px on touch, 36 px with a mouse (--tap)
  const small = await page.evaluate((min) =>
    [...document.querySelectorAll('main a.rv-row, main button.rv-row, main label.rv-row, main .rv-chip, main .crumb a, main label.btn, main a.btn, main button.btn')]
      .filter((el) => el.offsetParent !== null)
      .filter((el) => !el.matches('.btn.sm') || matchMedia('(pointer: coarse)').matches)
      // A chip of a LinkRow (phone, up to 700 px) is 32 px tall and keeps its 44 px tap area with an invisible border of 6 px above and below (LinkRow.svelte).
      .map((el) => ({ h: el.getBoundingClientRect().height + (el.matches('.linkrow > .btn.btn-link') && window.innerWidth <= 700 ? 12 : 0), text: el.textContent.trim().slice(0, 40) }))
      .filter((x) => x.h < min),
  min);
  expect(small).toEqual([]);
}

/** Two columns on a computer: the second column starts to the right of the first. */
async function twoColumns(page, info, left, right) {
  if (info.project.name !== 'desktop') return;
  const a = await page.locator(left).first().boundingBox();
  const b = await page.locator(right).first().boundingBox();
  expect(b.x).toBeGreaterThan(a.x + a.width - 1);
}

test('Tour beendet (T14): the number tile in the card, the notes of the way as rows', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context);
  await page.goto(`./#/trip/${ENDED}/ended`);
  await expect(page.getByRole('heading', { level: 1, name: T('Trip ended') })).toBeVisible();
  await expect(page.locator('section.hero .tally')).toBeVisible();
  // v0.111.0 (mockup V5): «Bevor du auspackst», the after-trip check and the notes of the way as rows
  const unpack = page.locator('section.until');
  await expect(unpack.locator('[data-row="check"]')).toBeVisible();
  if (await unpack.locator('[data-row="noted"]').count()) await expect(unpack.locator('[data-row="noted"]')).toContainText(T('Noted on the way'));
  await expect(page.locator('main .mainbar .btn.hi')).toHaveCount(1);
  await targets(page);
  await fits(page, info);
  expect(errors).toEqual([]);
});

test('Rückblick ausfüllen (T15): chips by bag, «Was hat gefehlt?», notes on the way and «Mehr» in two columns', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context);
  await page.goto(`./#/debrief/${ENDED}`);
  const unneeded = page.locator('section.unneeded');
  await expect(unneeded.getByRole('heading', { level: 2 })).toBeVisible();
  // one tap on a chip marks it «not used», a second tap back
  const chip = unneeded.locator('button.chip').first();
  await expect(chip).toHaveAttribute('aria-pressed', 'false');
  await chip.click();
  await expect(chip).toHaveAttribute('aria-pressed', 'true');
  await chip.click();
  await expect(chip).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('section.miss-fold textarea')).toBeVisible();
  await expect(page.locator('details.how-fold > summary')).toBeVisible();
  await twoColumns(page, info, 'section.unneeded', 'section.ridenotes, details.how-fold');
  await targets(page);
  await fits(page, info);
  expect(errors).toEqual([]);
});

test('Rückblick gespeichert (T16): «Fertig. Gute Tour!» with four number tiles, the next trip on the right', async ({ page, context }, info) => {
  await start(page, context);
  await page.goto(`./#/debrief/${SAVED}`);
  const ride = page.locator('section.ride');
  await expect(ride.getByRole('heading', { level: 2 })).toHaveText(T('Done. Good trip!'));
  await expect(ride.locator('.rv-tiles > div')).toHaveCount(4);
  await expect(page.getByRole('button', { name: T('Change answers') })).toHaveCount(1);
  await targets(page);
  await fits(page, info);
});

// Impeccable (Noah 18.10.2026, Rückblick einer Tour 1): the open suggestions in sight under «Fertig. Gute Tour!»,
// each with «Übernehmen» and «Nein, danke» and 4 s «Rückgängig»; the page's button leads down to them.
test('Rückblick gespeichert: open suggestions in sight, «Übernehmen» and «Nein, danke» with Undo', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await start(page, context);
  await page.goto(`./#/debrief/${SAVED}`);
  const sugs = page.locator('[data-suggestions]');
  const rows = sugs.locator('li.sg');
  const stored = () => page.evaluate((id) => new Promise((ok) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => {
      const q = r.result.transaction('debriefs').objectStore('debriefs').getAll();
      q.onsuccess = () => ok(q.result.find((d) => d.tripId === id) ?? null);
    };
  }), SAVED);
  await expect(rows.first()).toBeVisible();
  const n = await rows.count();
  const plural = (one, many, k) => T(k === 1 ? one : many, { n: k });
  await expect(sugs.getByRole('heading', { level: 2 })).toHaveText(plural('{n} suggestion from this trip', '{n} suggestions from this trip', n));
  // the page's button names the suggestions and leads down to them; «Antworten ändern» stays reachable there
  const go = page.locator('.trip-band .go');
  await expect(go).toHaveText(plural('See {n} suggestion', 'See {n} suggestions', n));
  await go.click();
  await expect(sugs).toBeFocused();
  await expect(sugs.getByRole('button', { name: T('Change answers') })).toBeVisible();
  await targets(page);
  await fits(page, info);
  // «Nein, danke», then «Rückgängig»: the row comes back
  const first = (await rows.first().locator('.rv-t').textContent()).trim();
  await rows.first().getByRole('button', { name: T('No, thanks') }).click();
  await expect(rows).toHaveCount(n - 1);
  await page.getByRole('button', { name: T('Undo') }).click();
  await expect(rows).toHaveCount(n);
  await expect(rows.first().locator('.rv-t')).toHaveText(first);
  const before = (await stored())?.applied?.length ?? 0;
  // «Übernehmen»: the row leaves at once, after 4 s it is applied on the debrief
  await rows.first().getByRole('button', { name: T('Take over') }).click();
  await expect(rows).toHaveCount(n - 1);
  await expect(page.getByRole('status').filter({ hasText: T('Taken over: {label}', { label: first }) })).toBeVisible();
  await expect.poll(async () => (await stored())?.applied?.length ?? 0, { timeout: 8000 }).toBe(before + 1);
  if (n > 1) {
    // «Nein, danke» stays after a reload
    await rows.first().getByRole('button', { name: T('No, thanks') }).click();
    await expect.poll(async () => (await stored())?.dismissed?.length ?? 0, { timeout: 8000 }).toBe(1);
    await page.reload();
    await expect(rows).toHaveCount(n - 2);
  } else {
    // nothing open any more: the section goes and the button is «Antworten ändern» again
    await expect(sugs).toHaveCount(0);
    await expect(go).toHaveText(T('Change answers'));
  }
  expect(errors).toEqual([]);
});

// SN2 «Seiten neu» (mockup approved 13.10.2026): the trip whose debrief is missing on top, the period as
// tiles (the long table folded), the comparison with its state column; the last ride's numbers folded.
test('Rückblick (T17, SN2): the missing debrief on top, 12 months and the comparison left, pace and «Mehr» right', async ({ page, context }, info) => {
  await start(page, context);
  await page.goto('./#/debrief');
  await expect(page.locator('[data-open-debrief]')).toBeVisible();
  await expect(page.locator('section.period .rv-tiles')).toBeVisible();
  // 0.159.1 (UI-Regeln Teil 2): on a phone the lower sections are closed lines; one tap opens them
  const phone = info.project.name === 'phone';
  const openLine = async (name) => phone && (await page.getByRole('button', { name: new RegExp(`^${T(name)}`) }).click());
  await openLine('Trips compared');
  await expect(page.locator('#compare table.st')).toBeVisible();
  await openLine('Last ride');
  await page.getByRole('button', { name: T('Numbers of the last ride') }).click();
  await expect(page.locator('.lastride .rv-tiles')).toBeVisible();
  await expect(page.locator(phone ? '.below [data-group="rv-pace"]' : '.below section.sub')).toBeVisible();
  await twoColumns(page, info, 'section.period', '.below');
  await targets(page);
  await fits(page, info);
});

test('Gelernt (T18): the search, every topic as a section of rows', async ({ page, context }, info) => {
  await start(page, context);
  await page.goto('./#/debrief/learnings');
  const learned = page.locator('#learnings');
  const topics = learned.locator('section.topic');
  await expect(topics.first()).toBeVisible();
  const all = await learned.locator('li.rv-row').count();
  await learned.getByRole('searchbox').fill('gloves');
  await expect.poll(() => learned.locator('li.rv-row').count()).toBeLessThan(all);
  await expect(page.locator('main .crumb [aria-current="page"]')).toBeVisible();
  await targets(page);
  await fits(page, info);
});

// SN2: «Fahrt hochladen» is the main button in the rule's card; «Woher die Fahrten kommen» on the right.
test('Dein Tempo (T19, SN2): the rule as a card and the charts left, where the rides come from right', async ({ page, context }, info) => {
  await start(page, context);
  await page.goto('./#/debrief/pace');
  await expect(page.locator('section.rule .rv-box h2')).toBeVisible();
  await expect(page.locator('section.rule [role="status"]')).toBeVisible();
  // GPX-Weg 2a (Noah 15.10.2026): both lead to the one upload of the app
  await expect(page.locator('section.rule a.btn')).toHaveAttribute('href', '#/debrief/ride');
  await expect(page.locator('.rides-c a.rv-row')).toHaveAttribute('href', '#/debrief/ride');
  await twoColumns(page, info, 'section.rule', '.rides-c');
  await targets(page);
  await fits(page, info);
});

test('Logbuch (T20): Reiseart as chips, the list in a card, the best values on the right', async ({ page, context }, info) => {
  await start(page, context);
  await page.goto('./#/debrief/logbook');
  const log = page.locator('#logbook');
  const rows = log.locator('ul.log > li');
  await expect(rows.nth(5)).toBeVisible();
  const all = await rows.count();
  expect(all).toBeGreaterThan(5);
  const areas = log.getByRole('group', { name: T('Area') });
  await expect(areas.getByRole('button', { name: T('All|period') })).toHaveAttribute('aria-pressed', 'true');
  const other = areas.getByRole('button').nth(2);
  await other.click();
  await expect(other).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => rows.count()).toBeLessThan(all);
  await expect(page.getByRole('heading', { level: 2, name: T('Best values') })).toBeVisible();
  await twoColumns(page, info, '#logbook', 'section.best');
  await targets(page);
  await fits(page, info);
});

test('Vergangene Touren (T21): «In diesem Zeitraum» as tiles, the table in a white card', async ({ page, context }, info) => {
  await start(page, context);
  await page.goto('./#/pack/past');
  await expect(page.getByRole('heading', { level: 1, name: T('Past trips') })).toBeVisible();
  // SN4: four tiles as in the mockup (trips, km, climbing, with rain)
  await expect(page.locator('section.sums .rv-tile')).toHaveCount(4);
  await expect(page.locator('table.tt tbody th[scope="row"]').first()).toBeVisible();
  await expect(page.getByRole('searchbox', { name: T('Search trips and learnings') })).toBeVisible();
  await targets(page);
  await fits(page, info);
});

test('Fahrten (T22): the dashed card to choose a file, the saved rides, «Gut zu wissen» and «Mehr»', async ({ page, context }, info) => {
  await start(page, context);
  await page.goto('./#/debrief/ride');
  // Impeccable Runde 2 (Fahrten 1): the page is «Fahrten», uploading is the button in the dashed card
  await expect(page.getByRole('heading', { level: 1, name: T('Rides|page') })).toBeVisible();
  await expect(page.locator('.drop .pickbtn input[type=file]')).toHaveCount(1);
  const saved = page.getByRole('list', { name: T('Saved rides') });
  await expect(saved.locator('a.rv-row').first()).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: T('Good to know') })).toBeVisible();
  await twoColumns(page, info, '.drop', 'section[aria-labelledby="know-h"]');
  await targets(page);
  await fits(page, info);
});

test('Fahrt (T23): numbered sections, where it is saved and «counts for your pace» on the right', async ({ page, context }, info) => {
  await start(page, context);
  await page.goto(`./#/debrief/ride/${RIDE}`);
  await expect(page.getByRole('heading', { level: 2, name: `1 · ${T('Numbers')}` })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: `2 · ${T('Pauses')}` })).toBeVisible();
  await expect(page.locator('.rv-tiles.nums .rv-tile')).toHaveCount(4);
  await expect(page.getByRole('heading', { level: 2, name: T('Saved with') })).toBeVisible();
  await expect(page.getByRole('checkbox', { name: new RegExp(T('Counts for your pace')) })).toBeVisible();
  await expect(page.getByRole('button', { name: T('Delete ride') })).toBeVisible();
  await targets(page);
  await fits(page, info);
});
