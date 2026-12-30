// «Quick Links» (Noah 28.10.2026 «1a 2a 3a 4a 5a», Schritt 1): the place in the bar, the suggested pins,
// a tap goes to the function, add a pin, edit (order, note, unpin with Undo), own groups.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';
import { readFileSync } from 'node:fs';

// read from the app's source as text (a spec never imports modules that reach *.svelte.js)
const src = (f) => readFileSync(new URL(`../../src/lib/${f}`, import.meta.url), 'utf8');
const STARTER = [...src('quick/quicklinks.js').matchAll(/\{ std: '([^']+)', pins: \[([^\]]+)\] \}/g)].map((m) => ({ std: m[1], pins: [...m[2].matchAll(/'([^']+)'/g)].map((x) => x[1]) }));
const PINS = STARTER.flatMap((g) => g.pins);
const FEATURES_SRC = src('features.js');
const titleOf = (id) => FEATURES_SRC.match(new RegExp(`id: '${id.replace('.', '\\.')}', group: '[a-z]+', title: '([^']+)'`))[1];

test('Quick Links: place, suggestions, go there, add, edit, groups', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  const phone = info.project.name === 'phone';

  // the place: since V4a (21.11.2026, on purpose) it is no row of the bar or the sidebar; its way in is the link under the pins on Heute
  // (and «g q»); the page keeps its address until V6 «Abkürzungen»
  await page.goto('./#/quick');
  await expect(page).toHaveURL(/#\/quick$/);
  await expect(page.getByRole('heading', { level: 1, name: T('Quick Links|place') })).toBeVisible();
  await expect(page.locator('[data-quick]')).toHaveAttribute('data-quick', phone ? 'phone' : 'computer');
  if (!phone) {
    await expect(page.locator('.side li.pl > a.pa[aria-current]')).toHaveText(T('Today|place'));
    // «Favoriten besser sichtbar» (Noah «1a» 13.12.2026): Favoriten is the block under the places, not a line under Heute any more
    await expect(page.locator('.side [data-side-favs] .fs-h[aria-current="page"]')).toContainText(T('Quick Links|place'));
  }

  // the suggestions in one list; the five groups are filter chips (Noah «2a» 06.12.2026), «All» first
  if (phone) await page.locator('[data-fav-showall]').click(); // a phone shows the first ten rows, «Show all 13» the rest (Noah «alle Befunde lösen» 29.12.2026)
  await expect(page.locator('[data-quick-pin]')).toHaveCount(PINS.length);
  await page.locator('[data-fav-groups-toggle]').click(); // the chips are the areas now (Noah «3a» 13.12.2026), the groups stand behind «Groups»
  await expect(page.locator('[data-fav-chip]')).toHaveCount(STARTER.length);
  await expect(page.locator('[data-fav-chip="s1"]')).toContainText(T(STARTER[0].std));
  await page.locator('[data-fav-chip="s1"]').click();
  await expect(page.locator('[data-quick-pin]')).toHaveCount(STARTER[0].pins.length);
  await page.locator('[data-fav-chip-all]').click();
  await expect(page.locator('[data-quick-pin]')).toHaveCount(PINS.length);

  // a tap goes to the function
  await page.locator('[data-quick-pin="f.heatmap"] .fl-go').click();
  await expect(page).toHaveURL(/#\/heatmap/);
  await page.goto('./#/quick');

  // add a pin from the search
  await page.getByRole('button', { name: T('Add a pin') }).first().click();
  const add = page.locator('[data-quick-add]');
  await add.getByRole('searchbox').fill(T(titleOf('f.race')));
  await add.locator('[data-quick-fn="f.race"]').getByRole('button').click();
  // a new favourite stands first (Noah «1a» 06.12.2026)
  await expect(page.locator('[data-quick-pin]').first()).toHaveAttribute('data-quick-pin', 'f.race');
  await add.getByRole('button', { name: T('Close') }).click();

  // edit: move down with the arrow, a note, unpin with Undo
  await page.getByRole('button', { name: T('Edit|quick') }).click();
  const all = page.locator('[data-quick-pin]');
  const name = T(titleOf('f.race'));
  await page.getByRole('button', { name: T('Move {name} down', { name }) }).click();
  await expect(all.nth(1)).toHaveAttribute('data-quick-pin', 'f.race');
  await page.getByRole('button', { name: T('More for {name}', { name }) }).click();
  await page.getByRole('menuitem', { name: T('Change|item') }).click();
  const form = page.locator('[data-quick-edit]');
  await form.locator('input[name="note"]').fill('test_data_gtp_ im Mai');
  await form.getByRole('button', { name: T('Save') }).click();
  await expect(page.locator('[data-quick-pin="f.race"] [data-quick-note]')).toHaveText('test_data_gtp_ im Mai');
  await page.getByRole('button', { name: T('More for {name}', { name }) }).click();
  await page.getByRole('menuitem', { name: T('Delete|item') }).click();
  await expect(page.locator('[data-quick-pin="f.race"]')).toHaveCount(0);
  // the note «unpinned» comes a moment after the pin is gone (the save first); until then «Pin saved» is the newest note and its
  // «Undo» would take the note text back instead. So wait for the right note first.
  await expect(page.locator('.rtoast')).toContainText(T('«{name}» unpinned.', { name }));
  await page.getByRole('button', { name: T('Undo') }).first().click();
  await expect(page.locator('[data-quick-pin="f.race"]')).toHaveCount(1);

  // own group: «Order groups» opens their care; a new group is added there (the favourites stay)
  // («Favoriten aufräumen» 29.12.2026: «Order groups» stands in the row of the groups, behind the chip «Groups»)
  await page.locator('[data-fav-groups-toggle]').click();
  await page.locator('[data-fav-manage]').click();
  await page.getByRole('button', { name: T('New group') }).click();
  await page.getByLabel(T('Name of the new group')).fill('test_data_gtp_ Winter');
  await page.getByRole('button', { name: T('Add'), exact: true }).click();
  await expect(page.locator('[data-fav-groups] [data-quick-group]').filter({ hasText: 'test_data_gtp_ Winter' })).toHaveCount(1);

  // it stays after a reload, on this kind of device
  await page.reload();
  await expect(page.locator('[data-quick-pin="f.race"] [data-quick-note]')).toHaveText('test_data_gtp_ im Mai');
  if (phone) await page.locator('[data-fav-showall]').click();
  await expect(page.locator('[data-quick-pin]')).toHaveCount(PINS.length + 1);
});
