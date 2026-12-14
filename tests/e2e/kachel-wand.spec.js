// Bereich: Heute
// «Kachel-Wand» (Noah 11.10.2026, Trello nLi5yNmS «1-5 a», mockups #startseite-kacheln A–D):
// Today is a wall of small tiles in four sizes, 8 columns on a computer and 4 on a phone, starting with
// the ready wall; «Arrange Today» (a long press on a phone) moves, resizes and hides tiles,
// «Reset» brings the ready wall back; «+» adds any tile from the catalog; one series over everything
// with milestones; «Data and backup» lives under Me. The tiles come from the app source (tiles.js).
// Fictional data only (test_data_gtp_), the clock on Friday 9 October 2026 (Europe/Zurich), Open-Meteo
// mocked; SHOTS=<folder> saves screenshots.
import { test, expect } from './clock.js';
import { D0, openHome, atHour, homeFixture } from './home0460-fixture.js';
import { withWall } from './wall-fixture.js';
import { openFolds } from './settle.js';
import { READY, TILE, TILES, VALUE_TILES, isNew, tripUp } from '../../src/lib/home/tiles.js';
import { inAreas } from '../../src/lib/home/sections.js';

// v0.155.0 «Heute neu geordnet» (4b, changed on purpose): the fixture's trip starts tomorrow, so its card stands
// right under the day card
// Paket Q #74 (Noah 19.10.2026 «4a»): at the fixture's 09:00 the morning tiles move up (byTime, changed on purpose)
// «Heute ruhiger» (Noah 26.10.2026 «1a», changed on purpose): the small tiles are one list «Schnell öffnen» where the first stands
// «Heute ruhiger» 3a (changed on purpose): Heute shows the tiles in areas, inside an area in wall order
// 17.11.2026 (changed on purpose, «Tour nur einmal»): «Your moment» about the trip is away while «My tour» stands (the fixture's trip is tomorrow)
const SHOWN = inAreas(atHour(tripUp(READY.filter((x) => !VALUE_TILES.includes(x.id) && x.id !== 'moment' && x.id !== 'discover' && x.id !== 'trip'), true), 9));
// 30.11.2026 (changed on purpose, Noah «2a»): the big trip card is away beside «My tour»

async function shot(page, info, name) {
  if (!process.env.SHOTS) return;
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `${process.env.SHOTS}/${name}-${info.project.name === 'phone' ? 390 : 1440}.png`, fullPage: true });
}
// «Heute abhaken» stands under the chips, outside the wall, while not customising (Noah 23.11.2026 «1a», changed on purpose): it counts as the first tile
// «Favoriten» (Noah 27.11.2026 «1-5a»): the tile with the cards stands first, above the habits and outside the wall as well
const ids = (page) => page.locator('[data-pins-top], [data-haken-top], .wall [data-tile]').evaluateAll((els) => els.map((e) => (e.hasAttribute('data-pins-top') ? 'pins' : (e.dataset.tile ?? 'haken'))));
const stored = (page, key) =>
  page.evaluate(
    (key) =>
      new Promise((ok) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const q = r.result.transaction('settings').objectStore('settings').get(key);
          q.onsuccess = () => (r.result.close(), ok(q.result?.value ?? null));
        };
      }),
    key,
  );
const wallStored = (page) => stored(page, 'homeWall');

test('the ready wall: every tile in its place and size, 8 columns on a computer, 4 on a phone, plus at the end', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const phone = info.project.name === 'phone';
  const T = await openHome(page, context, info);
  await expect(page.locator('[data-section="meinetour"] .tt')).toBeVisible();
  await shot(page, info, 'A-Kachel-Wand');

  await expect.poll(() => ids(page)).toEqual(SHOWN.map((x) => x.id));
  // 0.155.0 «Im Flow + Balance» (Noah 15.10.2026 «4a», changed on purpose): Im Flow with the balance after it is
  // one card over the whole row; the balance inside keeps its size for customising
  const joined = (x, i) => x.id === 'flow' && SHOWN[i + 1]?.id === 'balance';
  for (const [i, x] of SHOWN.entries()) if (x.id !== 'haken' && x.id !== 'pins') await expect(page.locator(`.wall [data-tile="${x.id}"]`)).toHaveAttribute('data-size', joined(x, i) ? 'long' : x.size);
  // the functions are small buttons, the numbers where something waits (0.155.0: the bike care is a line in
  // Important today now, the two open notes stay a number)
  // «Schnell öffnen» (Noah 01.11.2026 «5a», changed on purpose): the 8 small tiles are one tile with the pins
  await expect(page.locator('.wall [data-fn]')).toHaveCount(0);
  // «Heute ruhiger» 1a (changed on purpose): the small tiles are rows of one list, a quarter (computer) or a half (phone) of it
  // (the pins tile has no small rows any more; a small tile added from the catalog still stands in the list «Open quickly», see the test of «+» below)
  await expect(page.locator('[data-pins-top] [data-pins-tile]')).toBeVisible(); // «Favoriten» (Noah 27.11.2026 «1-5a»; under the habits since Noah 29.11.2026 «b»): outside the wall
  // the last field is «+»
  await expect(page.locator('.wall .plusw')).toBeVisible();
  await expect(page.locator('.wall > div').last()).toHaveClass(/plusw/);
  // «New» on the new tiles (idea 1), Important today and Im Flow on Today, no «Your data» at the bottom
  for (const x of SHOWN.filter((y) => TILE[y.id].since && y.id !== 'haken' && y.id !== 'pins')) await expect(page.locator(`.wall [data-tile="${x.id}"] .nw`)).toHaveCount(isNew(TILE[x.id], D0) ? 1 : 0);
  await expect(page.locator('[data-section="today"] li[data-row]').first()).toBeVisible();
  await expect(page.locator('details.data')).toHaveCount(0);
  // no sideways scroll
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
  expect(errors).toEqual([]);
});

// «Heute frei anordnen» (Noah 14.12.2026 «1-5a»): the window «Arrange Today» (end of Heute, or a long press on a tile) replaced the old customise mode
const openArrange = async (page) => {
  const b = page.locator('[data-heute-ordnen]');
  await b.scrollIntoViewIfNeeded();
  await b.click();
  const dlg = page.locator('dialog[data-heute-liste]');
  await expect(dlg).toBeVisible();
  return dlg;
};
const orderStored = (page) => stored(page, 'homeOrder');

test('arrange: take away, resize, move, kept after a reload; «Order as at the start» brings the hidden tile back', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // «Heute neu» A (0.165.0): a device with the longer HN4 wall (12 months, New in the app)
  const T = await openHome(page, context, info, { data: withWall(homeFixture()) });
  const dlg = await openArrange(page);

  // the tiles that are parts now (the 12 months and «New in the app» stand under «More» and wait hidden after the first change)
  const tiles = await dlg.locator('[data-hl-list] > li[data-hl-row^="t:"]').evaluateAll((els) => els.map((e) => ({ id: e.dataset.hlRow.slice(2), sized: e.hasAttribute('data-hl-sized') })));
  const sized = tiles.find((x) => x.sized && !['haken', 'pins'].includes(x.id)).id;
  const gone = tiles.find((x) => x.id !== sized && !['haken', 'pins'].includes(x.id)).id;
  // the eye takes a tile away
  await expect(page.locator(`.wall [data-tile="${gone}"]`)).toHaveCount(1);
  await dlg.locator(`[data-hl-row="t:${gone}"] [data-hl-hide]`).click();
  await expect(page.locator(`.wall [data-tile="${gone}"]`)).toHaveCount(0);
  // a tap on a tile with sizes: another size, then one place earlier
  const row = dlg.locator(`[data-hl-row="t:${sized}"]`);
  await row.locator('.name').click();
  const buttons = row.locator('[data-hl-size]');
  const other = await buttons.evaluateAll((els) => els.find((e) => e.getAttribute('aria-pressed') !== 'true').dataset.hlSize);
  await row.locator(`[data-hl-size="${other}"]`).click();
  await expect(page.locator(`.wall [data-tile="${sized}"]`)).toHaveAttribute('data-size', other);
  const place = () => dlg.locator('[data-hl-list] > li[data-hl-row]').evaluateAll((els, id) => els.findIndex((e) => e.dataset.hlRow === id), `t:${sized}`);
  const before = await place();
  expect(before).toBeGreaterThan(0);
  await row.locator('[data-hl-up]').click();
  await expect.poll(place).toBe(before - 1);
  await shot(page, info, 'B-Anpassen');
  await dlg.getByRole('button', { name: T('Done') }).click();

  // stored (it goes into every backup) and kept after a reload
  const wall = await wallStored(page);
  expect(wall.tiles.find((x) => x.id === sized).size).toBe(other);
  expect((await orderStored(page)).hidden).toContain(`t:${gone}`);
  await page.reload();
  await expect(page.locator(`.wall [data-tile="${sized}"]`)).toHaveAttribute('data-size', other);
  await expect(page.locator(`.wall [data-tile="${gone}"]`)).toHaveCount(0);

  // «Order as at the start»: the ready order again (the sizes stay)
  const again = await openArrange(page);
  await again.getByRole('button', { name: T('Order as at the start') }).click();
  await expect.poll(() => orderStored(page)).toBe(null);
  await again.getByRole('button', { name: T('Done') }).click();
  await expect(page.locator(`.wall [data-tile="${gone}"]`)).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('move a tile up in the window onto another place', async ({ page, context }, info) => {
  // «Heute neu» A (0.165.0): series and milestones left the ready wall; a device with the HN4 wall
  const T = await openHome(page, context, info, { data: withWall(homeFixture()) });
  const dlg = await openArrange(page);
  // a visible tile is moved up as far as it goes (two places at most)
  const first = await dlg.locator('[data-hl-list] > li[data-hl-row^="t:"]').evaluateAll((els) => els.map((e) => e.dataset.hlRow.slice(2)).filter((x) => !['haken', 'pins'].includes(x)));
  const id = first[2];
  const up = dlg.locator(`[data-hl-row="t:${id}"] [data-hl-up]`);
  const start = (await ids(page)).indexOf(id);
  await up.click();
  await up.click();
  await expect.poll(async () => (await ids(page)).indexOf(id)).toBeLessThan(start);
  await expect.poll(async () => (await orderStored(page))?.order.indexOf(`t:${id}`)).toBeGreaterThanOrEqual(0);
  expect(T).toBeTruthy();
});

test('a long press on a tile opens «Arrange Today» on a phone', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'phone', 'a long press is a finger thing');
  const T = await openHome(page, context, info);
  // «Favoriten» stands on top outside the wall now (Noah 27.11.2026 «1-5a»): the long press is tried on the first heading of the wall
  const tile = page.locator('.wall [data-tile] h2').first();
  await tile.scrollIntoViewIfNeeded();
  const b = await tile.boundingBox();
  await tile.dispatchEvent('pointerdown', { pointerType: 'touch', clientX: b.x + 10, clientY: b.y + 10, isPrimary: true, button: 0 });
  await page.waitForTimeout(800);
  await tile.dispatchEvent('pointerup', { pointerType: 'touch', clientX: b.x + 10, clientY: b.y + 10, isPrimary: true, button: 0 });
  await expect(page.locator('dialog[data-heute-liste]')).toBeVisible();
  expect(T).toBeTruthy();
  expect(new URL(page.url()).hash).toMatch(/^(#\/?)?$/); // the long press did not open the note
});

test('plus adds any tile from the catalog by area, with a search; the tick takes it away again', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const T = await openHome(page, context, info);
  await page.getByRole('button', { name: T('Add a tile') }).click();
  const sheet = page.getByRole('dialog', { name: T('Add a tile') });
  await expect(sheet).toBeVisible();
  // every tile of the app is in the catalog
    await expect(sheet.locator('[data-add]')).toHaveCount(TILES.length);
  await shot(page, info, 'C-Kachel-hinzufuegen');
  // v0.155.0 (changed on purpose): «Milestones» is on the ready wall now; «Next milestone» left it (HN4) and comes back here
  await sheet.getByRole('searchbox', { name: T('Search tiles') }).fill(T(TILE.nextms.label).slice(0, 6));
  const add = sheet.locator('[data-add="nextms"]');
  await expect(add).toHaveAttribute('aria-pressed', 'false');
  await add.click();
  await expect(add).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
  // «Heute ruhiger» 3a: it is stored at the end of the wall and shows at the end of its area «Deine Woche»
  expect((await wallStored(page)).tiles.at(-1).id).toBe('nextms');
  await expect(page.locator('[data-home-sec="week"] ~ [data-tile="nextms"]')).toBeVisible();
  await page.locator('.wall [data-tile="nextms"] a').click();
  await expect(page).toHaveURL(/#\/flow\/milestones$/);
  await page.goBack();
  // ✓ again takes it away
  await page.getByRole('button', { name: T('Add a tile') }).click();
  await page.locator('[data-add="nextms"]').click();
  await page.keyboard.press('Escape');
  await expect(page.locator('.wall [data-tile="nextms"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('one series over everything with the next milestone, a rest week, all milestones on one page', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // «Heute neu» A (0.165.0): the series left the ready wall (it stays in the catalog); a device with the HN4 wall
  const T = await openHome(page, context, info, { data: withWall(homeFixture()) });
  // the fixture: trips done 3, 9 and 16 days ago (three weeks in a row, this week nothing yet)
  const tile = page.locator('.wall [data-tile="series"] section');
  await expect(tile).toHaveAttribute('data-series', '3');
  await expect(tile).toContainText(T('Next: {n} weeks (still {k})', { n: 4, k: 1 }));
  // large: the rest week button; a rest week keeps the series
  const dlg = await openArrange(page);
  await dlg.locator('[data-hl-row="t:series"] .name').click();
  await dlg.locator('[data-hl-row="t:series"] [data-hl-size="l"]').click();
  await dlg.getByRole('button', { name: T('Done') }).click();
  await tile.getByRole('button', { name: T('This week: rest week') }).click();
  await expect(tile.getByRole('button', { name: T('Rest week ✓') })).toHaveAttribute('aria-pressed', 'true');
  await expect(tile).toHaveAttribute('data-series', '3');
  await shot(page, info, 'D-Serie');
  // the title opens the milestones of all areas, the series on top
  await tile.getByRole('link', { name: T('Series and milestones') }).click();
  await expect(page).toHaveURL(/#\/flow\/milestones$/);
  // «Meilensteine kürzer» (Noah 27.10.2026 «2a», changed on purpose): on a phone series, trips and bikes wait folded
  // (Tempo-Runde 05.11.2026: and are built only when the fold is opened, so open it before looking inside)
  if (info.project.name === 'phone') await page.locator('[data-ms-fold="areas"] > summary').click();
  const top = page.locator('[data-ms-series]');
  await expect(top.locator('[data-n]')).toHaveAttribute('data-n', '3');
  await expect(page.locator('[data-ms-trips]')).toBeVisible();
  await shot(page, info, 'D-Meilensteine');
  expect(errors).toEqual([]);
});

test('Data and backup lives under Me; the playground tile opens the playground there', async ({ page, context }, info) => {
  // «Heute neu» A (0.165.0): the playground tile left the ready wall; a device with the HN4 wall
  const T = await openHome(page, context, info, { data: withWall(homeFixture()) });
  await page.locator('.wall [data-tile="play"] button').click();
  await expect(page).toHaveURL(/#\/me$/);
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  // Design-Refresh P9 (I2): «Data and backup» is a row on Ich that opens its own page, no longer a fold
  await page.getByRole('link', { name: new RegExp(T('Data and backup')) }).click();
  await expect(page).toHaveURL(/#\/me\/data$/);
  const data = page.locator('.datapanel');
  await openFolds(page); // «Daten und Backup aufräumen»: the file way sits in a fold
  await expect(data.getByText(T('Import backup'), { exact: true })).toBeVisible();
});
