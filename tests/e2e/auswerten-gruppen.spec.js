// «Ganze App neu denken» Schritt 12 (Noah 18.11.2026): Auswerten has five tabs, sorted by the question you ask
// (before, «Aktiv und Auswerten» 2a: «Alle n» in three groups); the old pages are chips under the tabs and keep their addresses.
// Fictional data (home0460-fixture.js), German UI, nothing leaves the preview.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';
import { TABS } from './placetab.js';
import { PLACE_TABS } from '../../src/lib/nav.js';

const noSideScroll = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);

test('AG-1 Auswerten has five tabs (Stand, Wochenblick, Verlauf, Gut tut, Erreicht), the other pages are chips under them', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openHome(page, context, info);
  await page.goto('./#/auswerten');
  const tabs = page.locator(TABS).first();
  const all = PLACE_TABS.analysis;
  expect(all).toHaveLength(5); // «Auswerten neu» (Noah 24.11.2026 «2a»): Heute, Woche, Verlauf; «Vereinfachen» 2 (Noah 01.12.2026): Erreicht; «Gut tut» (Noah «2a» 13.12.2026)
  // all tabs stand side by side, on the phone too, and there is no «Alle n»
  for (const x of all) await expect(tabs.locator(`a[href="${x.href}"]:not([data-side-sub])`)).toHaveCount(1); // the nested pages in the sidebar (data-side-sub) are no tabs
  if (info.project.name === 'phone') await expect(page.locator('nav.ptabs .pmore')).toHaveCount(0);
  // «Eine Ebene» (Noah 06.12.2026): on a computer the pages of the tab stand nested in the sidebar, on a phone as chips on top
  const chips = page.locator('nav.psubs, .side li:has(> [data-side-subs])');
  await expect(chips.locator('a[data-sub]')).toHaveCount(3); // Stand: Heute, Fragen, Datenquellen (Noah «3a» 13.12.2026; before: Übersicht)
  await expect(chips.locator('a[data-sub="heute"]')).toHaveAttribute('aria-current', 'page');
  // the Overview has no chip any more, it opens from a line on Stand and the tab Stand stays lit there
  await page.locator('[data-heute-old]').click();
  await expect(page).toHaveURL(/#\/auswerten\/uebersicht/);
  await expect(chips.locator('a[data-sub="start"]')).toHaveCount(0);
  await expect(tabs.locator(`a[href="${all[0].href}"]:not([data-side-sub])`)).toHaveAttribute('aria-current', 'page');
  await page.screenshot({ path: info.outputPath('ag-ueberblick.png') });
  // every old page opens at its old address and lights its chip (and the tab with it)
  for (const [hash, sub] of [['#/auswerten/fragen', 'fragen'], ['#/auswerten/quellen', 'quellen'], ['#/auswerten/sportjahr', 'sportjahr'], ['#/flow/form', 'form'], ['#/me/weight', 'weight'], ['#/me/insights', 'insights'], ['#/trips/rides', 'rides'], ['#/heatmap', 'heatmap'], ['#/neuland', 'neuland'], ['#/flow/gipfelbuch', 'gipfel'], ['#/jahr', 'year'], ['#/gelernt', 'learned'], ['#/flow/milestones', 'milestones'], ['#/flow/challenges', 'challenges'], ['#/me/abfragen', 'history'], ['#/me/wohl', 'wohl'], ['#/flow/ideen', 'ideen']]) {
    await page.goto(`./${hash}`);
    await expect(chips.locator(`a[data-sub="${sub}"]`), hash).toHaveAttribute('aria-current', 'page');
  }
  await page.goto('./#/trips/rides');
  await expect(chips.locator('a[data-sub]')).toHaveCount(3); // Wochenblick: Wochenblick, Sportjahr, Fahrten (Noah «3a» 13.12.2026)
  await expect(chips.locator('a[data-sub]')).toHaveText([/./, /Sportjahr/, /./]);
  await page.goto('./#/flow/milestones');
  await expect(chips.locator('a[data-sub]')).toHaveCount(8); // Erreicht: Meilensteine, Challenges, Gipfelbuch, Neuland, Mein Jahr (Noah «1-5a» 01.01.2027), Jahr, Heatmap, Erkenntnisse
  await expect(chips.locator('a[data-sub]')).toHaveText([/Erreicht/, /Challenges/, /Gipfel/, /Neuland/, /Mein Jahr/, /^Jahr/, /Heatmap/, /Erkenntnisse/]);
  await page.goto('./#/auswerten/verlauf');
  await expect(chips.locator('a[data-sub]')).toHaveCount(6); // Verlauf: Verlauf, Mein Fortschritt (Noah «1a» 21.12.2026), Form, Körperwerte, Gewicht, Eigenes Diagramm (Noah «2a» 13.12.2026: five instead of ten)
  await expect(chips.locator('a[data-sub="verlauf"]')).toHaveAttribute('aria-current', 'page');
  await page.goto('./#/me/wohl');
  await expect(chips.locator('a[data-sub]')).toHaveCount(7); // Gut tut: Was mir gut tut, Ideale Woche (Noah «1-5a» 19.12.2026), Zusammenhänge, Was die App weiss, Ideen, Wi gaht's?, Antworten ausgewertet
  await expect(chips.locator('a[data-sub="weiss"]')).toHaveCount(1);
  await expect(chips.locator('a[data-sub="idealwoche"]')).toHaveCount(1);
  await expect(chips.locator('a[data-sub="wohl"]')).toHaveAttribute('aria-current', 'page');
  await noSideScroll(page);
  expect(errors).toEqual([]);
});
