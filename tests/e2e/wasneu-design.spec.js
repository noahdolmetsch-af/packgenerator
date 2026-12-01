// v0.110.0 Design-Refresh P10 «Was ist neu» (I11–I11e; Noah 12.10.2026 «Runde 20 freigegeben»):
// Ich › Was ist neu with the newest version as a card, every function one by one (sortable, with a search),
// all versions by month and the side column; the whole list sorted by «Your top 10» (counted on this device)
// and «Most important 10»; the message after an update («Do not show again» until the next update, «Later»
// only for this start); the tile «New» on top of Today for 14 days. The lists come from the app source.
// Fictional data only (home0460-fixture, test_data_gtp_ names), the clock on Friday 9 October 2026
// (Europe/Zurich); SHOTS=<folder> saves screenshots.
import { test, expect } from './clock.js';
import { linkOf, tryLine } from './newsgo-lib.js';
import { D0, openHome, tr, atHour } from './home0460-fixture.js';
import { WHATS_NEW, shortVersion } from '../../src/lib/whatsnew.js';
import { readFileSync } from 'node:fs';
import { READY, VALUE_TILES, tripUp } from '../../src/lib/home/tiles.js';
import { inAreas } from '../../src/lib/home/sections.js';
import { openShort } from './kurz-open.js';
import { NEWS } from '../../src/lib/news/index.gen.js';
import { FEATURES_JS, FEATREG_SRC } from './featsrc.js';

// v0.155.0 «Heute neu geordnet» (4b, changed on purpose): the fixture's trip starts tomorrow, so its card stands
// right under the day card
// Paket Q #74 (Noah 19.10.2026 «4a»): at the fixture's 09:00 the morning tiles move up (byTime, changed on purpose)
// «Heute ruhiger» (Noah 26.10.2026 «1a», changed on purpose): the small tiles are one list where the first stands
// «Heute ruhiger» 3a (changed on purpose): Heute shows the tiles in areas, inside an area in wall order
// 17.11.2026 (changed on purpose, «Tour nur einmal»): while «My tour» stands, «Your moment» about the trip is away (the fixture's trip is tomorrow)
// «Heute entdecken» (Noah 23.11.2026 «2b», changed on purpose): the old tile «Entdecken» left the wall; the row under the chips replaces it
// 30.11.2026 (changed on purpose, Noah «2a»): the big trip card is away beside «My tour» (it holds the trip)
const SHOWN = inAreas(atHour(tripUp(READY.filter((x) => !VALUE_TILES.includes(x.id) && x.id !== 'moment' && x.id !== 'discover' && x.id !== 'trip'), true), 9));

const NEWEST = WHATS_NEW[0];
// the newest function (highest since-version) and whether the newest version brought it
const SINCE_ALL = [...readFileSync(new URL('../../src/lib/know/wasneu.js', import.meta.url), 'utf8').matchAll(/'?([\w.]+)'?: '(\d+\.\d+\.\d+)'/g)].map((m) => [m[1], m[2]])
// since 27.10.2026 a news file names its functions (since: ['f.x']) and they get its version (as in wasneu.js)
for (const e of NEWS) for (const id of e.since ?? []) SINCE_ALL.push([id, e.version]);
const vnum = (v) => v.split('.').reduce((a, n) => a * 1000 + Number(n), 0);
const NEW_V = SINCE_ALL.reduce((a, b) => (vnum(b[1]) > vnum(a[1]) ? b : a))[1];
// v0.125.0 Tagespaket: one version can bring several functions (f.tripstate, f.yeargoals); among them the page sorts by name
const NEW_FNS = SINCE_ALL.filter(([, v]) => v === NEW_V).map(([id]) => id);
// how many rows «Since your last visit» shows, from the page source
const SINCE_ROWS = Number(readFileSync(new URL('../../src/pages/WasNeu.svelte', import.meta.url), 'utf8').match(/since\.slice\(0, (\d+)\)/)[1]);
const NEW_IN_NEWEST = SINCE_ALL.some(([, v]) => v === NEWEST.version);
const V = shortVersion(NEWEST.version);
const BEFORE = WHATS_NEW[1].version;
// the lists of the page, read from the app source (wasneu.js imports the catalogue, which needs the app's runtime)
const SRC = readFileSync(new URL('../../src/lib/know/wasneu.js', import.meta.url), 'utf8');
const BEST = [...SRC.match(/export const BEST = \[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
const SORTS = [...SRC.match(/export const SORTS = \[([\s\S]*?)\n\];/)[1].matchAll(/key: '(\w+)'/g)].map((m) => m[1]);
const num = (name) => Number(SRC.match(new RegExp(`export const ${name} = (\\d+);`))[1]);
const LIST_ROWS = num('LIST_ROWS');
const TILE_DAYS = num('TILE_DAYS');
const USES_KEY = SRC.match(/export const USES_KEY = '([^']+)'/)[1];
const FEATURE_N = (() => {
  const f = FEATURES_JS;
  const tips = f.match(/const TIP_GROUP = \{([\s\S]*?)\n\};/)[1].match(/\w+: '/g).length;
  const own = f.match(/const OWN_LISTED = \[([\s\S]*?)\n\];/)[1].match(/\{ id: '/g).length;
  return tips + own + (FEATREG_SRC.match(/\{ id: '/g) ?? []).length; // the files of src/lib/featreg/ too
})();

async function shot(page, info, name) {
  if (!process.env.SHOTS) return;
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `${process.env.SHOTS}/${name}-${info.project.name === 'phone' ? 390 : 1440}.png`, fullPage: true });
}
const noSideways = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
// «Favoriten» (Noah 27.11.2026 «1-5a») and «Heute abhaken» (Noah 23.11.2026 «1a», changed on purpose) stand under the greeting, outside the wall,
// while not customising: they count as the first tiles, in this order
const ids = (page) => page.locator('[data-pins-top], [data-haken-top], .wall [data-tile]').evaluateAll((els) => els.map((e) => (e.hasAttribute('data-pins-top') ? 'pins' : (e.dataset.tile ?? 'haken'))));
const rows = (page) => page.locator('.wn-rows > li').evaluateAll((els) => els.map((e) => e.dataset.feature));
/** A calendar day n days from D0 (Europe/Zurich has no time in it: plain dates). */
const dayFrom = (n) => {
  const d = new Date(Date.UTC(2026, 9, 9));
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
/** Act as if this device just got the update from the version before. */
async function updated(page) {
  // away from Today first: Today checks once when it opens, so the mark is set while it is closed
  await page.goto('./#/me');
  await page.evaluate((v) => localStorage.setItem('whatsnew.seen', v), BEFORE);
  await page.goto('./#/');
  await page.reload(); // the update is noted at the start of the app
  // Today has noted the update once its wall shows (the banner itself is under Ich since «Heute neu» A)
  await expect(page.locator('.wall [data-tile]').first()).toBeVisible();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('wasneu.update'))).not.toBeNull();
}

test('I11: Ich, Was ist neu: the newest version, every function, all versions and the side column', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const T = await openHome(page, context, info);
  await updated(page);
  // «Update-Fenster» (Noah 30.11.2026 «1b 2b 3a 4a 5a», changed on purpose): one window opens by itself, no card on Today, nothing under Ich
  await expect(page.locator('dialog[open] [data-update-window]')).toBeVisible({ timeout: 15_000 });
  await page.locator('dialog[open] [data-cw-main]').click();
  await page.goto('./#/me');
  await expect(page.locator('.ich-cols')).toBeVisible();
  await expect(page.locator('[data-news-banner]')).toHaveCount(0);
  await page.locator('main').getByRole('link', { name: new RegExp(T('What is new')) }).click();
  await expect(page).toHaveURL(/#\/me\/news$/);
  await expect(page.getByRole('heading', { level: 1, name: T('What is new'), exact: true })).toBeVisible();
  await expect(page.locator('main h1:visible')).toHaveCount(1);
  await expect(page.getByRole('navigation', { name: T('Path') }).getByRole('link', { name: T('Me|place') })).toHaveAttribute('href', '#/me');

  // the newest version as a card: name, one sentence, every point, «Try it» and «How to test it»
  // v0.118.0 «Was ist neu 2» (W2, changed on purpose): the points as rows to their place, the small things in boxes
  const top = page.locator('.wn-top');
  await expect(top).toHaveAttribute('data-newest', NEWEST.version);
  await expect(top.getByRole('heading', { name: T(NEWEST.title) })).toBeVisible();
  await expect(top.getByText(T(NEWEST.lead))).toBeVisible();
  await expect(top.locator('.vn-pts li')).toHaveCount(NEWEST.points.length);
  await expect(top.locator('.vn-small li')).toHaveCount(NEWEST.small?.length ?? 0);
  // «Ausprobieren» (Noah 27.10.2026 «1a», changed on purpose): the line with the exact place (newsgo-lib.js tryLine)
  await expect(top.getByRole('link', { name: T('Try it'), exact: true })).toHaveAttribute('href', linkOf(tryLine(NEWEST)) ?? '#/me/news');
  await top.getByRole('button', { name: T('How to test it') }).click();
  await expect(page.locator('#wn-test')).toBeInViewport();
  await expect(page.locator('#wn-test li')).toHaveCount(NEWEST.test.length);
  await page.locator('#wn-test input').first().check();
  await page.reload();
  await openShort(page); // 0.163.0: on a phone the side parts are closed lines
  await expect(page.locator('#wn-test input').first()).toBeChecked(); // the ticks stay on this device

  // every function: v0.118.0 (W2, changed on purpose) one row «All functions» to the whole list, which is unchanged:
  // sorted by newest, the six sorts and the search
  const allRow = page.locator('a.wn-allrow');
  await expect(allRow).toHaveAttribute('href', '#/me/news?all&sort=new');
  await expect(allRow).toContainText(T('{n} · sortable, with a search', { n: FEATURE_N }));
  await expect(page.locator('.wn-rows')).toHaveCount(0);
  await allRow.click();
  await expect(page).toHaveURL(/#\/me\/news\?all&sort=new$/);
  await expect(page.getByRole('group', { name: T('Sort') }).getByRole('button')).toHaveCount(SORTS.length);
  await expect(page.getByRole('button', { name: T('Newest'), exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.wn-rows > li')).toHaveCount(FEATURE_N);
  expect(LIST_ROWS).toBeLessThan(FEATURE_N);
  // the function of the newest version first, marked «new»
  expect(NEW_FNS).toContain((await rows(page))[0]);
  expect((await rows(page)).slice(0, NEW_FNS.length).sort()).toEqual([...NEW_FNS].sort());
  // «New» marks the functions of the newest version only (v0.114.0 brings none of its own)
  if (NEW_IN_NEWEST) for (const id of NEW_FNS) await expect(page.locator(`.wn-rows > li[data-feature="${id}"] .wn-new`)).toBeVisible();
  else await expect(page.locator('.wn-rows .wn-new')).toHaveCount(0);
  await page.getByRole('button', { name: T('Name A–Z'), exact: true }).click();
  await expect(page.locator('.wn-rows > li')).toHaveCount(FEATURE_N);
  await page.getByRole('searchbox', { name: T('Find a function') }).fill('Rahmennummer'); // a word only the theft sheet says (the word «Diebstahl» is in the text of «Wertliste» too since PR 1833)
  await expect(page.locator('.wn-rows > li')).toHaveCount(1);
  await expect(page.locator('.wn-rows > li').first()).toHaveAttribute('data-feature', 'f.theft');
  await page.getByRole('searchbox', { name: T('Find a function') }).fill('');
  await page.goBack();
  await expect(page).toHaveURL(/#\/me\/news$/);

  // SL1 (changed on purpose, Noah 14.10.2026 «SL1–SL4 freigegeben», answers «alle a»): the versions by day,
  // only the newest day open with its rows, a row opens to its points
  const vers = page.locator('.wn-vers');
  await expect(vers.getByRole('heading', { name: T('All versions') })).toBeVisible();
  await expect(vers.locator('[data-group]').first()).toHaveClass(/open/);
  await expect(vers.locator(`[data-row="${NEWEST.version}"]`)).toHaveCount(0);
  const first = vers.locator(`[data-row="${WHATS_NEW[1].version}"]`);
  await expect(first).toContainText(T(WHATS_NEW[1].title));
  await first.click();
  await expect(vers.locator(`article[data-version="${WHATS_NEW[1].version}"] .vn-pts li`)).toHaveCount(WHATS_NEW[1].points.length);

  // the side column: the message switch, since your last visit, how to test, planned next
  await openShort(page); // 0.163.0: on a phone each is a closed line, open here
  const sw = page.getByRole('switch', { name: new RegExp(T('Show the message after updates')) });
  await expect(sw).not.toBeChecked(); // «Update-Fenster»: «Done» in the window above closed the message for this version
  await expect(page.getByRole('heading', { name: T('Since your last visit') })).toBeVisible();
  // the functions newer than the version before (none when the newest version brings no function of its own)
  const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
  const sinceIds = SINCE_ALL.filter(([, v]) => newer(v, BEFORE)).map(([id]) => id);
  const sinceSec = page.locator('section[aria-labelledby="wn-since-h"], [data-group="wn-since"]');
  await expect(sinceSec.getByText(sinceIds.length === 1 ? T('{n} new function since {v}', { n: 1, v: shortVersion(BEFORE) }) : T('{n} new functions since {v}', { n: sinceIds.length, v: shortVersion(BEFORE) }))).toBeVisible();
  // Paket 2 (0.135.0 brings six functions): the column shows at most SINCE_ROWS of them (read from the page source)
  if (sinceIds.includes(NEW_FNS[0])) {
    const rowsShown = sinceSec.locator('[data-feature]');
    await expect(rowsShown).toHaveCount(Math.min(SINCE_ROWS, sinceIds.length));
    const shownIds = await rowsShown.evaluateAll((els) => els.map((e) => e.dataset.feature));
    // newest first: with more new functions than rows, every row is one of the newest version's functions
    for (const id of shownIds) expect(NEW_FNS.length >= SINCE_ROWS ? NEW_FNS : sinceIds).toContain(id);
    if (NEW_FNS.length <= SINCE_ROWS) for (const id of NEW_FNS) await expect(sinceSec.locator(`[data-feature="${id}"]`)).toBeVisible();
  }
  else await expect(sinceSec.locator('[data-feature]')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: T('How to test {v}', { v: V }) })).toBeVisible();
  await expect(page.getByRole('heading', { name: T('Planned next') })).toBeVisible();
  await noSideways(page);
  await shot(page, info, 'I11-was-ist-neu');
  expect(errors).toEqual([]);
});

test('I11c and I11d: the whole list by Your top 10 (counted on this device) and Most important 10', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const T = await openHome(page, context, info);
  await page.goto('./#/me/news?all&sort=top');
  await expect(page.getByRole('navigation', { name: T('Path') }).getByRole('link', { name: T('What is new') })).toHaveAttribute('href', '#/me/news');
  await expect(page.getByRole('button', { name: T('Your top 10'), exact: true })).toHaveAttribute('aria-pressed', 'true');
  // nothing counted yet: a calm line, no rows
  await expect(page.locator('.wn-rows > li')).toHaveCount(0);
  await expect(page.getByText(T('Nothing counted yet: open a function with «Go», and it counts here.'))).toBeVisible();

  // «Loslegen» («Go») opens the place and counts once, only in this browser (localStorage)
  await page.getByRole('button', { name: T('Most important 10'), exact: true }).click();
  expect(await rows(page)).toEqual(BEST);
  await expect(page.locator('.wn-rank')).toHaveCount(BEST.length);
  await expect(page.getByRole('heading', { name: T('Two rankings') })).toBeVisible();
  await shot(page, info, 'I11d-wichtigste10');
  await page.locator('.wn-rows > li[data-feature="f.basecheck"]').getByRole('button', { name: T('Go|news') }).click();
  await expect(page).toHaveURL(/#\/ride/);
  await expect.poll(() => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), USES_KEY)).toEqual({ 'f.basecheck': 1 });
  await page.goto('./#/me/news?all&sort=top');
  await expect(page.locator('.wn-rows > li')).toHaveCount(1);
  const row = page.locator('.wn-rows > li[data-feature="f.basecheck"]');
  await expect(row.locator('.wn-n')).toHaveText('1×');
  await expect(row.locator('.wn-bar')).toBeVisible();
  await expect(page.getByText(T('Counted only on this device, how often you open a function. Nothing leaves it.'))).toBeVisible();
  // the other sorts beside the list; one tap sorts
  await expect(page.getByRole('heading', { name: T('Other sorts') })).toBeVisible();
  await page.locator('[data-sort-to="name"]').click();
  await expect(page.getByRole('button', { name: T('Name A–Z'), exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.wn-rows > li')).toHaveCount(FEATURE_N);
  await noSideways(page);
  await shot(page, info, 'I11c-alle');
  expect(errors).toEqual([]);
});

// v0.127.0 A-U1 (changed on purpose, mockup A-U1, Noah 13.10.2026 answer 3a): the window became a calm banner on
// Today (tests/e2e/au.spec.js covers it in full); here the switch under Ich that brings it back
test('I11b: the window after an update: Done closes it until the next update, the switch under Ich brings it back', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const T = await openHome(page, context, info);
  await updated(page);
  await expect(page.locator('dialog.news[open]')).toHaveCount(0);
  // «Update-Fenster» (Noah 30.11.2026, changed on purpose): a window that opens by itself instead of the card
  const win = page.locator('dialog[open] [data-update-window]');
  await expect(win).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole('heading', { name: T('New since your last visit') })).toBeAttached();
  await expect(win.locator('[data-news-title]').first()).toContainText(T(NEWEST.title));
  await shot(page, info, 'I11b-meldung');
  await noSideways(page);
  await page.locator('dialog[open] [data-cw-main]').click();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('wasneu.mute'))).toBe(NEWEST.version);
  // the next start (a new tab): it stays away
  const next = await context.newPage();
  await next.goto('./#/');
  await expect(next.locator('div.home')).toBeVisible();
  await expect(next.locator('html')).toHaveAttribute('data-nf', 'checked', { timeout: 15_000 });
  await expect(next.locator('dialog[open] [data-update-window]')).toHaveCount(0);

  // switched on again under Ich › Was ist neu: the next start shows it
  await next.goto('./#/me/news');
  await openShort(next);
  const sw = next.getByRole('switch', { name: new RegExp(T('Show the message after updates')) });
  await expect(sw).not.toBeChecked();
  await sw.check();
  await expect(sw).toBeChecked();
  const third = await context.newPage();
  await third.goto('./#/');
  await expect(third.locator('dialog[open] [data-update-window]')).toBeVisible({ timeout: 15_000 });
  expect(errors).toEqual([]);
});

// «Banner Was ist neu» (Noah 23.11.2026 «1-5a», changed on purpose): after an update Today gets ONE line under the chips,
// the wall stays as it is; the tile «New» stays in the catalog; nothing waits under Ich any more
test('I11e: after an update Today keeps its wall, no card New under the chips, nothing under Ich', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const T = await openHome(page, context, info);
  await expect.poll(() => ids(page)).toEqual(SHOWN.map((x) => x.id));
  await updated(page);
  // «Update-Fenster» (Noah 30.11.2026): closed for this version here, so the window does not open over the wall tested below (neu-fenster.spec.js tests the window)
  await page.evaluate((v) => localStorage.setItem('wasneu.mute', v), NEWEST.version);
  await expect(page.locator('.wall [data-tile]').first()).toBeVisible();
  await expect(page.locator('[data-news-banner]')).toHaveCount(0); // «Update-Fenster» (Noah 30.11.2026, changed on purpose): no card under the chips any more
  await expect(page.locator('.wall [data-tile="news"]')).toHaveCount(0);
  await expect(page.locator('[data-news-row]')).toHaveCount(0);
  await expect.poll(() => ids(page)).toEqual(SHOWN.map((x) => x.id));
  await noSideways(page);
  await page.goto('./#/me');
  await expect(page.locator('.ich-cols')).toBeVisible();
  await expect(page.locator('[data-news-banner]')).toHaveCount(0);
  // the tile stays in the catalog
  await page.goto('./#/');
  await page.getByRole('button', { name: T('Add a tile') }).click();
  await expect(page.getByRole('dialog', { name: T('Add a tile') }).locator('[data-add="news"]')).toHaveCount(1);
  expect(D0).toBe('2026-10-09');
  expect(TILE_DAYS).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

test('English: the page reads in English too', async ({ page, context }, info) => {
  const T = await openHome(page, context, info, { lang: 'en' });
  await page.goto('./#/me/news');
  await expect(page.getByRole('heading', { level: 1, name: 'What is new', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: NEWEST.title, level: 2 })).toBeVisible();
  await expect(page.locator('a.wn-allrow')).toContainText('All functions');
  await page.goto('./#/me/news?all&sort=new');
  await expect(page.getByRole('heading', { name: 'All functions' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Your top 10', exact: true })).toBeVisible();
  expect(T('Later')).toBe('Later');
  expect(tr('de')('Later')).toBe('Später');
});
