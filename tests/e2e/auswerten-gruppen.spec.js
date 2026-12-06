// «Ganze App neu denken» Schritt 12 (Noah 18.11.2026): Auswerten has five tabs, sorted by the question you ask
// (before, «Aktiv und Auswerten» 2a: «Alle n» in three groups); the old pages are chips under the tabs and keep their addresses.
// Fictional data (home0460-fixture.js), German UI, nothing leaves the preview.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';
import { TABS } from './placetab.js';
import { PLACE_TABS } from '../../src/lib/nav.js';

const noSideScroll = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);

test('AG-1 Auswerten has four tabs (Heute, Woche, Verlauf, Erreicht), the other pages are chips under them', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info);
  await page.goto('./#/auswerten');
  const tabs = page.locator(TABS).first();
  const all = PLACE_TABS.analysis;
  expect(all).toHaveLength(4); // «Auswerten neu» (Noah 24.11.2026 «2a»): Heute, Woche, Verlauf; «Vereinfachen» 2 (Noah 01.12.2026): Erreicht
  // all tabs stand side by side, on the phone too, and there is no «Alle n»
  for (const x of all) await expect(tabs.locator(`a[href="${x.href}"]:not([data-side-sub])`)).toHaveCount(1); // the nested pages in the sidebar (data-side-sub) are no tabs
  if (info.project.name === 'phone') await expect(page.locator('nav.ptabs .pmore')).toHaveCount(0);
  // «Eine Ebene» (Noah 06.12.2026): on a computer the pages of the tab stand nested in the sidebar, on a phone as chips on top
  const chips = page.locator('nav.psubs, .side li:has(> [data-side-subs])');
  await expect(chips.locator('a[data-sub]')).toHaveCount(3); // Heute: Heute, Fragen, Übersicht («Auswerten neu», Noah 24.11.2026)
  await expect(chips.locator('a[data-sub="heute"]')).toHaveAttribute('aria-current', 'page');
  await page.goto('./#/auswerten/uebersicht');
  await expect(chips.locator('a[data-sub="start"]')).toHaveAttribute('aria-current', 'page');
  await page.screenshot({ path: info.outputPath('ag-ueberblick.png') });
  // every old page opens at its old address and lights its chip (and the tab with it)
  for (const [hash, sub] of [['#/auswerten/fragen', 'fragen'], ['#/flow/form', 'form'], ['#/me/weight', 'weight'], ['#/me/insights', 'insights'], ['#/trips/rides', 'rides'], ['#/heatmap', 'heatmap'], ['#/neuland', 'neuland'], ['#/flow/gipfelbuch', 'gipfel'], ['#/jahr', 'year'], ['#/gelernt', 'learned'], ['#/flow/milestones', 'milestones'], ['#/flow/challenges', 'challenges'], ['#/me/abfragen', 'history'], ['#/me/wohl', 'wohl'], ['#/flow/ideen', 'ideen']]) {
    await page.goto(`./${hash}`);
    await expect(chips.locator(`a[data-sub="${sub}"]`), hash).toHaveAttribute('aria-current', 'page');
  }
  await page.goto('./#/trips/rides');
  await expect(chips.locator('a[data-sub]')).toHaveCount(4); // Woche: Woche, Fahrten, Haken, Gelernt
  await expect(chips.locator('a[data-sub]')).toHaveText([/./, /./, /./, /Erkenntnisse/]);
  await page.goto('./#/flow/milestones');
  await expect(chips.locator('a[data-sub]')).toHaveCount(6); // Erreicht: Meilensteine, Challenges, Gipfelbuch, Neuland, Jahr, Heatmap
  await expect(chips.locator('a[data-sub]')).toHaveText([/Meilensteine/, /Challenges/, /Gipfel/, /Neuland/, /Jahr/, /Heatmap/]);
  await page.goto('./#/auswerten/verlauf');
  await expect(chips.locator('a[data-sub]')).toHaveCount(10); // Verlauf: Verlauf, Form, Körperwerte, Erkenntnisse, Gewicht, Was mir gut tut, Wi gaht's, Was die App über dich weiss (Datenfluss Schritt 3, PR 2067), Ideen, Eigenes Diagramm
  await expect(chips.locator('a[data-sub="weiss"]')).toHaveCount(1);
  await expect(chips.locator('a[data-sub="verlauf"]')).toHaveAttribute('aria-current', 'page');
  await noSideScroll(page);
  expect(errors).toEqual([]);
});
