// «Aktiv und Auswerten» 3a (Noah 03.11.2026): Heatmap, Neuland, Gelernt and Jahr are pages of Auswerten now (the addresses
// stay); Touren › Rückblick keeps its buttons (tests/aktiv-bereich.test.js reads them). German UI, no data needed.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { ready } from './settle.js';

const T = (en) => DE[en] ?? en.replace(/\|[a-z]+$/, '');
async function open(page, context, hash) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.goto(`./${hash}`);
  await ready(page);
}

const PAGES = [
  { key: 'heatmap', href: '#/heatmap' },
  { key: 'neuland', href: '#/neuland' },
  { key: 'gelernt', href: '#/gelernt' },
];

test('OA-1 the tab «Wochenblick» of Auswerten has the Sports year as a chip, Erreicht has Gelernt, and Heatmap opens inside Auswerten', async ({ page, context }) => {
  // «Ganze App neu denken» Schritt 12 (Noah 18.11.2026): the pages of Auswerten are chips under five tabs (before: «Alle n»)
  await open(page, context, '#/trips/rides');
  // «Eine Ebene» (Noah 06.12.2026): on a computer the pages of the tab stand nested in the sidebar, on a phone as chips on top
  const chips = page.locator('nav.psubs, .side li:has(> [data-side-subs])');
  // «Auswerten nach deinen Fragen» 3a (Noah 13.12.2026): the Sports year stands under the Wochenblick, «Erkenntnisse» (Gelernt) moved to «Erreicht»
  await expect(chips.locator('a[href="#/auswerten/sportjahr"]')).toHaveCount(1);
  await expect(chips.locator('a[href="#/gelernt"]')).toHaveCount(0);
  // «Vereinfachen» 2 (Noah 01.12.2026): Heatmap, Neuland and Jahr are chips of the fourth tab «Erreicht»
  await page.goto('./#/flow/milestones');
  for (const href of ['#/heatmap', '#/neuland', '#/jahr', '#/gelernt']) await expect(chips.locator(`a[href="${href}"]`)).toHaveCount(1);
  await chips.locator('a[href="#/heatmap"]').click();
  await expect(page).toHaveURL(/#\/heatmap$/);
  await expect(page.locator('main[data-s2-place="analysis"]')).toHaveCount(1);
  // «App aus einem Guss»: a chip with its own name has no path line (the bars on top say it); the place stays lit in the bar
  await expect(page.locator('a[data-place="analysis"][aria-current], li.pl.on[data-place="analysis"]').first()).toBeVisible();
  await expect(page.locator('h1[data-page-title]')).toHaveText(T('Heatmap'));
});

for (const p of PAGES) {
  test(`OA-2 ${p.key}: the address stays and the page stands in Auswerten`, async ({ page, context }) => {
    await open(page, context, p.href);
    await expect(page).toHaveURL(new RegExp(`${p.href}$`));
    await expect(page.locator('main[data-s2-place="analysis"]')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
  });
}
