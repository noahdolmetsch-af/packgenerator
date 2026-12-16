// Bereich: Heute
// «Heute frei anordnen» (Noah 14.12.2026 «1-5a»), erfundene Daten: das Fenster «Heute anpassen» (Knopf am Ende von Heute) zeigt alle Teile in einer Liste,
// verschiebt und blendet aus, speichert die Reihenfolge (Einstellung homeOrder), Heute zeigt dann eine Liste ohne Bereiche, und «Reihenfolge wie am Anfang» bringt alles zurück.
import { test, expect } from './clock.js';
import { start, tr, table } from './gesamttest/lib.js';

const T = tr('de');
const open = async (page) => {
  const b = page.locator('[data-heute-ordnen]');
  await b.scrollIntoViewIfNeeded();
  await b.click();
  const dlg = page.locator('dialog[data-heute-liste]');
  await expect(dlg).toBeVisible();
  return dlg;
};
const ids = (dlg) => dlg.locator('[data-hl-list] > li[data-hl-row]').evaluateAll((els) => els.map((e) => e.getAttribute('data-hl-row')));
const stored = async (page) => (await table(page, 'settings')).find((s) => s.key === 'homeOrder')?.value ?? null;

test.describe('Heute anpassen', () => {
  test('list: move, hide, show, keep after reload, back as at the start', async ({ page, context }, info) => {
    const errors = await start(page, context, info);
    await page.goto('./#/');
    await page.locator('main').waitFor();
    // the page as before: areas with a heading, nothing stored
    await expect(page.locator('[data-home-sec]').first()).toBeVisible();
    expect(await stored(page)).toBe(null);

    let dlg = await open(page);
    await expect(dlg.locator('[data-hl-note]')).toBeVisible();
    const before = await ids(dlg);
    expect(before.length).toBeGreaterThan(8);
    expect(before.every((id) => /^[bt]:/.test(id))).toBe(true);
    // the first change stores the own order
    const [a, b] = before;
    await dlg.locator(`[data-hl-row="${a}"] [data-hl-down]`).click();
    await expect.poll(async () => (await ids(dlg)).slice(0, 2)).toEqual([b, a]);
    await expect(dlg.locator('[data-hl-note]')).toBeHidden();
    await expect.poll(async () => (await stored(page))?.order?.slice(0, 2)).toEqual([b, a]);
    // the first part cannot go up, the last cannot go down
    await expect(dlg.locator(`[data-hl-row="${b}"] [data-hl-up]`)).toBeDisabled();
    const last = (await ids(dlg)).at(-1);
    await expect(dlg.locator(`[data-hl-row="${last}"] [data-hl-down]`)).toBeDisabled();

    // «to the very top» on the last part
    await dlg.locator(`[data-hl-row="${last}"] .name`).click();
    await dlg.locator(`[data-hl-row="${last}"] [data-hl-top]`).click();
    await expect.poll(async () => (await ids(dlg))[0]).toBe(last);

    // hide the second part: it stands under «Hidden» and comes back with «Show»
    const second = (await ids(dlg))[1];
    await dlg.locator(`[data-hl-row="${second}"] [data-hl-hide]`).click();
    await expect(dlg.locator(`[data-hl-hidden] [data-hl-row="${second}"]`)).toBeVisible();
    await expect.poll(async () => (await stored(page))?.hidden).toContain(second);
    await dlg.getByRole('button', { name: T('Done') }).click();
    await expect(dlg).toBeHidden();

    // Heute shows one list now: no areas, no closed line «More»
    await expect(page.locator('[data-home-sec]')).toHaveCount(0);
    await expect(page.locator('[data-home-more]')).toHaveCount(0);

    // kept after a reload
    await page.reload();
    await page.locator('main').waitFor();
    await expect(page.locator('[data-home-sec]')).toHaveCount(0);
    dlg = await open(page);
    const now = await ids(dlg);
    expect(now[0]).toBe(last);
    expect(now).not.toContain(second);
    await expect(dlg.locator(`[data-hl-hidden] [data-hl-row="${second}"]`)).toBeVisible();

    // show it again
    await dlg.locator(`[data-hl-hidden] [data-hl-row="${second}"] [data-hl-show]`).click();
    await expect(dlg.locator(`[data-hl-list] [data-hl-row="${second}"]`)).toBeVisible();

    // back as at the start
    await dlg.locator('[data-hl-reset]').click();
    await expect.poll(() => stored(page)).toBe(null);
    await dlg.getByRole('button', { name: T('Done') }).click();
    await expect(page.locator('[data-home-sec]').first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('a tile that stands on the page is a part and can be hidden: it is gone from Heute', async ({ page, context }, info) => {
    const errors = await start(page, context, info);
    await page.goto('./#/');
    await page.locator('main').waitFor();
    const dlg = await open(page);
    // «Heute abhaken» is a tile of the wall that a block draws
    await expect(dlg.locator('[data-hl-row="t:haken"]')).toBeVisible();
    await expect(page.locator('[data-haken-top]').first()).toBeVisible();
    await dlg.locator('[data-hl-row="t:haken"] [data-hl-hide]').click();
    await dlg.getByRole('button', { name: T('Done') }).click();
    await expect(page.locator('[data-haken-top]')).toHaveCount(0);
    // and it comes back
    const again = await open(page);
    await again.locator('[data-hl-hidden] [data-hl-row="t:haken"] [data-hl-show]').click();
    await again.getByRole('button', { name: T('Done') }).click();
    await expect(page.locator('[data-haken-top]').first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('the old customise mode is gone; its parts are in «More settings» of the window: name, rows, chips, sizes', async ({ page, context }, info) => {
    const errors = await start(page, context, info);
    await page.goto('./#/');
    await page.locator('main').waitFor();
    // only one button at the end of Heute, and no bar or handles
    await expect(page.locator('[data-heute-ordnen]')).toHaveCount(1);
    await expect(page.locator('[data-goals-edit]')).toHaveCount(0);
    const dlg = await open(page);
    // the name for the greeting
    await dlg.locator('[data-hl-name] input').fill('Test Name');
    await dlg.locator('[data-hl-name]').getByRole('button').click();
    await expect.poll(async () => (await table(page, 'settings')).find((x) => x.key === 'userName')?.value).toBe('Test Name');
    // the chips under the greeting, as a list
    await expect(dlg.locator('[data-goals-edit] [data-goal-row]').first()).toBeVisible();
    // the rows of «Up now» open their own window
    await dlg.locator('[data-hl-rows]').click();
    await expect(page.locator('[data-rows-done]')).toBeVisible();
    await page.locator('[data-rows-done]').click();
    // a tile with sizes: a tap on its name shows them
    const again = await open(page);
    const row = again.locator('[data-hl-row][data-hl-sized]').first();
    await row.locator('.name').click();
    const second = row.locator('[data-hl-size]').nth(1);
    await second.click();
    await expect(second).toHaveAttribute('aria-pressed', 'true');
    expect(errors).toEqual([]);
  });
  test('short menu: a right click on a part moves it, hides it and opens the window', async ({ page, context }, info) => {
    const errors = await start(page, context, info);
    await page.goto('./#/');
    await page.locator('main').waitFor();
    // without an own order a right click does nothing special (the page is as before)
    expect(await stored(page)).toBe(null);
    // the first change stores the own order: from now on every part has the short menu
    let dlg = await open(page);
    const first = (await ids(dlg))[0];
    await dlg.locator(`[data-hl-row="${first}"] [data-hl-down]`).click();
    await expect.poll(() => stored(page)).not.toBe(null);
    await dlg.getByRole('button', { name: T('Done') }).click();
    await expect(page.locator('[data-home-sec]')).toHaveCount(0);
    // a tile that stands in a run of tiles: right click, one place down
    const tile = page.locator('[data-tile]').first();
    await tile.scrollIntoViewIfNeeded();
    const tid = `t:${await tile.getAttribute('data-tile')}`;
    const posOf = async () => (await stored(page)).order.indexOf(tid);
    const before = await posOf();
    await tile.click({ button: 'right' });
    const menu = page.locator('dialog.ma-sheet');
    await expect(menu).toBeVisible();
    await expect(menu.locator('[data-menu="up"], [data-menu="down"], [data-menu="hide"], [data-menu="move"]')).not.toHaveCount(0);
    await menu.locator('[data-menu="down"]').click();
    await expect(menu).toBeHidden();
    await expect.poll(posOf).toBeGreaterThan(before);
    // hide it from the menu
    await page.locator(`[data-tile="${tid.slice(2)}"]`).first().scrollIntoViewIfNeeded();
    await page.locator(`[data-tile="${tid.slice(2)}"]`).first().click({ button: 'right' });
    await expect(menu).toBeVisible();
    await menu.locator('[data-menu="hide"]').click();
    await expect.poll(async () => (await stored(page)).hidden).toContain(tid);
    await expect(page.locator(`[data-tile="${tid.slice(2)}"]`)).toHaveCount(0);
    // «Move …» opens the window
    const other = page.locator('[data-tile]').first();
    await other.scrollIntoViewIfNeeded();
    await other.click({ button: 'right' });
    await expect(menu).toBeVisible();
    await menu.locator('[data-menu="move"]').click();
    await expect(page.locator('dialog[data-heute-liste]')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('short menu: a long press on a part opens it (touch hold)', async ({ page, context }, info) => {
    test.skip(info.project.name !== 'desktop', 'the hold is the same code on every width; the right click is tested above');
    const errors = await start(page, context, info);
    await page.goto('./#/');
    await page.locator('main').waitFor();
    const dlg = await open(page);
    const first = (await ids(dlg))[0];
    await dlg.locator(`[data-hl-row="${first}"] [data-hl-down]`).click();
    await expect.poll(() => stored(page)).not.toBe(null);
    await dlg.getByRole('button', { name: T('Done') }).click();
    const tile = page.locator('[data-tile]').first();
    await tile.scrollIntoViewIfNeeded();
    const box = await tile.boundingBox();
    await page.mouse.move(box.x + 12, box.y + 12);
    await page.mouse.down();
    await expect(page.locator('dialog.ma-sheet')).toBeVisible({ timeout: 4000 });
    await page.mouse.up();
    expect(errors).toEqual([]);
  });
});
