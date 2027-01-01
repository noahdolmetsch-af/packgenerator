// Bereich: Packen
// «Material und Packen: wer heisst wie?» (Noah 01.12.2026 «1a 2a 3a 4a 5a»): the tab «Sets» is «Mitnehmen» (Bausteine, Vorlagen),
// the main equipment is a chip of Material, the templates open under both places.
// Fictional data (home0460-fixture.js), German UI.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';
import { TABS, TAB_LINK, TAB_LIT } from './placetab.js';

test('Vorlagen: Vorlagen, Bausteine and Taschen under one tab, the main equipment under Material', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info);
  await page.goto('./#/bikes');
  const tabs = page.locator(TABS).first();
  await expect(tabs.locator(TAB_LINK)).toHaveText(['Meine Velos', 'Pflege', 'Material', 'Vorlagen']);

  // Material: the last chip is the main equipment
  const chips = page.locator('nav.psubs, .side li:has(> [data-side-subs])'); // «Eine Ebene» (06.12.2026): on a computer the pages stand nested in the sidebar
  await tabs.locator('a[href="#/gear"]').click();
  await expect(chips.locator('a[data-sub]').last()).toHaveText('Hauptausrüstung');
  await chips.locator('a[data-sub]').last().click();
  await expect(page).toHaveURL(/#\/equipment/);
  await expect(tabs.locator(TAB_LIT)).toHaveText('Material');
  await expect(page.locator('main').getByRole('heading', { level: 1 })).toHaveText('Hauptausrüstung');

  // «Vorlagen» (Noah «1a» 18.12.2026, before «Mitnehmen»): Vorlagen, Rennsetups and Bestes Material (01.01.2027), Bausteine, Automatik (Schritt 5, 20.12.2026), Taschen (the Vorlagen page is the same as under Touren; the tab stays lit)
  await tabs.locator('a[href="#/pack/templates?von=mitnehmen"]').click();
  await expect(page).toHaveURL(/#\/pack\/templates\?von=mitnehmen/);
  await expect(chips.locator('a[data-sub]')).toHaveText(['Vorlagen', 'Rennsetups', 'Bausteine', 'Bestes Material', 'Automatik', 'Taschen']);
  await chips.locator('a[data-sub="blocks"]').click();
  await expect(page).toHaveURL(/#\/blocks/);
  await expect(tabs.locator(TAB_LIT)).toHaveText('Vorlagen');
  await chips.locator('a[data-sub="templates"]').click();
  await expect(page).toHaveURL(/#\/pack\/templates\?von=mitnehmen/);
  await expect(tabs.locator(TAB_LIT)).toHaveText('Vorlagen');
  await expect(chips.locator('a[data-sub="templates"]')).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('main').getByRole('heading', { level: 1 })).toBeVisible();

  // the same page under Touren keeps its own place
  await page.goto('./#/pack/templates');
  await expect(page.locator('[data-s2-place="trips"]')).toBeVisible();
  expect(errors).toEqual([]);
});
