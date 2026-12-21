// Bereich: Material
// «Material-Ansichten» (Noah 6a-9a): seven fixed views with counts, «Nie gebraucht» in one
// sentence, the desktop detail column, the item's year on tour; no sideways scroll, 44 px on the phone.
import { lookButton, pickLook } from './gear-look.js';
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';
import { materialFixture, COUNTS } from './material0472-fixture.js';
import { openViews, openSortSheet } from './gearmenu.js';
import { openRow } from './teil-fenster.js';

// Impeccable (18.10.2026): «Favoriten» (one word), and the wishlist is the tab «Einkauf», no row in «Ansichten»
// Material einfacher (Noah «1-5a» 20.12.2026, Schritt 3, changed on purpose): «Meist genutzt» is part of «Bewährt»
const NAMES = { all: 'Alle', proven: 'Bewährt', fav: 'Favoriten', never: 'Nie gebraucht', unweighed: 'Ungewogen' };

async function openGear(page, context, info, hash = '#/gear') {
  await openHome(page, context, info, { data: materialFixture() });
  // v0.102.0 Design-Refresh P3: the list comes first now (Noah «5a»); these checks are about the cards
  await page.evaluate(() => localStorage.setItem('gear.display', 'cards'));
  await page.goto(`./${hash}`);
  // Impeccable (18.10.2026): the tab «Einkauf» has its own title
  await expect(page.getByRole('heading', { level: 1, name: hash.includes('view=wish') ? 'Wunschliste' : 'Material' })).toBeVisible();
}
const views = (page) => page.getByRole('group', { name: 'Ansichten' });
const cards = (page) => page.locator('.cards .mcard');

test('the views: counts on the buttons, each filters the cards and stays in the address', async ({ page, context }, info) => {
  await openGear(page, context, info);
  for (const [key, name] of Object.entries(NAMES)) {
    await openViews(page);
    const b = views(page).getByRole('button', { name: new RegExp(`^${name} ${COUNTS[key]}$`) });
    await expect(b).toBeVisible();
    await b.click();
    await openViews(page); // the menu closes with the tap; the chosen row is marked
    await expect(b).toHaveAttribute('aria-pressed', 'true');
    await expect(cards(page)).toHaveCount(COUNTS[key]);
    // «Material aufräumen» (23.11.2026, changed on purpose): under «Alle» no heading, another view names itself
    if (key !== 'all') await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible();
    if (key === 'all') expect(page.url()).not.toContain('view=');
    else expect(page.url()).toContain(`view=${key}`);
  }
  // the wishlist: no row here, the tab «Einkauf» (?view=wish) shows it
  await openViews(page);
  await expect(views(page).locator('[data-view="wish"]')).toHaveCount(0);
  await page.goto('./#/gear?view=wish');
  await expect(cards(page)).toHaveCount(COUNTS.wish);
  await expect(page.getByRole('heading', { level: 1, name: 'Wunschliste' })).toBeVisible();
  await page.goto('./#/gear');
  // the right items in the views
  await openViews(page);
  await views(page).getByRole('button', { name: /^Bewährt/ }).click();
  await expect(cards(page).locator('.nm')).toHaveText(['Bike computer', 'Power bank 10000 mAh', 'Rain jacket']);
  // the old address of «Meist genutzt» opens «Bewährt»
  await page.goto('./#/gear?view=most');
  await openViews(page);
  await expect(views(page).getByRole('button', { name: /^Bewährt/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(views(page).getByRole('button', { name: /^Meist genutzt/ })).toHaveCount(0);
  // «View» holds only the views of this list: the wishlist, supplies and lending list are their chips, the analysis is in «…»
  await expect(views(page).locator('a')).toHaveCount(0);
  await expect(views(page).getByRole('button', { name: /^Gewicht nach Kategorie/ })).toHaveCount(0);
  await page.keyboard.press('Escape');
  // a reload keeps the view; the old addresses open the matching view
  await page.reload();
  await openViews(page);
  await expect(views(page).getByRole('button', { name: /^Bewährt/ })).toHaveAttribute('aria-pressed', 'true');
  await page.goto('./#/gear?tab=dead');
  await openViews(page);
  await expect(views(page).getByRole('button', { name: /^Nie gebraucht/ })).toHaveAttribute('aria-pressed', 'true');
  await page.goto('./#/gear?fav=1');
  await openViews(page);
  await expect(views(page).getByRole('button', { name: /^Favoriten/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(cards(page)).toHaveCount(COUNTS.fav);
});

// Impeccable (18.10.2026): «Einkauf» has its own head (wishes, price, weight) and «Gekauft» on every row
test('Einkauf: own head with the numbers, «Gekauft» moves a wish to my gear with Undo', async ({ page, context }, info) => {
  await openGear(page, context, info, '#/gear?view=wish');
  await page.evaluate(() => localStorage.setItem('gear.display', 'list'));
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Wunschliste' })).toBeVisible();
  await expect(page.locator('.page-sub')).toHaveText('2 Wünsche · 360 g · 2 ohne Preis');
  await expect(page.getByText('Noch nicht gekauft und in keiner Summe.', { exact: false })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Wunschliste & zu kaufen' })).toHaveCount(0);
  const wish = page.getByRole('region', { name: 'Wunschliste' });
  await wish.getByRole('button', { name: 'Gekauft: Ultralight tarp' }).click();
  const bar = page.getByRole('status').filter({ hasText: '«Ultralight tarp» ist jetzt in deinem Material.' });
  await expect(bar).toBeVisible();
  await expect(page.locator('.page-sub')).toHaveText('1 Wunsch · 60 g · 1 ohne Preis');
  await bar.getByRole('button', { name: 'Rückgängig' }).click();
  await expect(wish.getByRole('button', { name: /^Gekauft: / })).toHaveCount(2);
  // the cards have it too
  await page.evaluate(() => localStorage.setItem('gear.display', 'cards'));
  await page.reload();
  await expect(page.locator('.mcard[data-id="WI02"]').getByRole('button', { name: 'Gekauft: Lighter pump' })).toBeVisible();
});

test('Never used says it in one plain sentence, and Leave at home works', async ({ page, context }, info) => {
  await openGear(page, context, info, '#/gear?view=never');
  await expect(page.getByText('Früher «Totes Gewicht»', { exact: false })).toBeVisible();
  const stove = page.locator('.mcard[data-id="CO01"]');
  await expect(stove).toContainText('4 Mal mitgenommen, nie gebraucht');
  await expect(page.locator('.mcard[data-id="LX01"]')).toContainText('3 Mal mitgenommen, nie gebraucht');
  await expect(page.getByText('Totes Gewicht', { exact: true })).toHaveCount(0);
  await stove.getByRole('button', { name: 'Daheim lassen' }).click();
  await expect(stove).toContainText('Bleibt zu Hause');
});

test('sort and filter in one sheet', async ({ page, context }, info) => {
  await openGear(page, context, info);
  await openSortSheet(page);
  const sheet = page.getByRole('dialog', { name: 'Sortieren und filtern' });
  await expect(sheet).toBeVisible();
  await sheet.getByRole('button', { name: 'Gewicht', exact: true }).click();
  await sheet.getByRole('group', { name: 'Kategorie' }).getByRole('button', { name: /^Werkzeug/ }).click();
  await sheet.getByRole('button', { name: '3 Teile zeigen' }).click();
  await expect(sheet).toBeHidden();
  await expect(cards(page).locator('.nm')).toHaveText(['Multi tool', 'Spare tube', 'Mini pump']);
});

test('the item: its year on tour, the learned rule, the last trips, the lighter alternative, age and cost', async ({ page, context }, info) => {
  await openGear(page, context, info, '#/gear?item=RA01');
  const dlg = page.locator('dialog[open]');
  // v0.63.0: the item's history is a row that folds away («Lebenslauf»); it stays open for the session
  await dlg.locator('details.fold[data-fold="life"] > summary').click();
  await expect(dlg.getByRole('heading', { name: 'Sein Jahr auf Tour' })).toBeVisible();
  await expect(dlg.getByRole('img', { name: /Letzte 12 Monate: auf 4 Touren gebraucht, auf 4 dabei/ })).toBeVisible();
  await expect(dlg).toContainText('Unter 12 °C immer gebraucht, darüber nie. Aus 8 Touren.');
  await expect(dlg.getByRole('heading', { name: /Letzte Touren/ })).toBeVisible();
  await expect(dlg).toContainText('2 J. 6 M.');
  await expect(dlg).toContainText('87.25 CHF');
  // v0.72.0 (Noah 2a): the lighter alternative sits in the row «Gewicht», not in the history
  await openRow(dlg, 'weight'); // changed on purpose (Noah «1-5a» 20.12.2026): the row sits under «Mehr Angaben»
  await expect(dlg.locator('details.fold[data-fold="weight"]')).toContainText('Leichteste Alternative: Wind vest, 112 g weniger');
  // an item without price, purchase day or alternative shows none of these
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await page.goto('./#/gear?item=EL01');
  const d2 = page.locator('dialog[open]');
  // the row «Gewicht» opened last stays open for the session: open the history again
  await d2.locator('details.fold[data-fold="life"] > summary').click();
  await expect(d2.getByRole('heading', { name: 'Sein Jahr auf Tour' })).toBeVisible();
  await expect(d2.getByRole('heading', { name: 'Alter und Kosten' })).toHaveCount(0);
  await expect(d2.getByRole('heading', { name: 'Gewicht', exact: true })).toHaveCount(0);
});

test('desktop: cards with the chosen one in the detail column, Cards or List', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'desktop', 'the detail column is for the computer');
  await openGear(page, context, info);
  // Impeccable runde 2 (Material 2, changed on purpose): no card is chosen at the start
  // Material einfacher (Noah «1a» 20.12.2026, changed on purpose): no dashed card «Teil antippen» any more, only «Springen zu»
  await expect(page.getByRole('complementary', { name: 'Teil antippen' })).toHaveCount(0);
  await expect(page.getByRole('complementary', { name: 'Bike computer' })).toHaveCount(0);
  await page.locator('.mcard[data-id="RA01"] .mopen').click();
  const rj = page.getByRole('complementary', { name: 'Rain jacket' });
  await expect(rj).toBeVisible();
  await expect(rj).toContainText('Unter 12 °C immer gebraucht');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await rj.getByRole('button', { name: 'Öffnen' }).click();
  await expect(page.locator('dialog[open]').getByRole('heading', { name: 'Rain jacket' })).toBeVisible();
  await page.keyboard.press('Escape');
  // the list shows the categories as before; the choice stays after a reload
  // (Material einfacher 20.12.2026, changed on purpose: «Zeigen als» lives in «Sortieren und filtern» on a computer too)
  await pickLook(page, 'Zeigen als', 'Liste');
  await expect(page.locator('.cards')).toHaveCount(0);
  await expect(page.locator('section.cat').first()).toBeVisible();
  await page.reload();
  await expect(await lookButton(page, 'Zeigen als', 'Liste')).toHaveAttribute('aria-pressed', 'true');
});

for (const width of [320, 390]) {
  test(`phone ${width}: no sideways scroll, 44 px targets`, async ({ page, context }, info) => {
    test.skip(info.project.name !== 'phone', 'phone only');
    await page.setViewportSize({ width, height: 800 });
    await openGear(page, context, info);
    for (const v of ['all', 'never', 'wish']) {
      await page.goto(`./#/gear${v === 'all' ? '' : `?view=${v}`}`);
      await expect(cards(page).first()).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      const small = await page.evaluate(() =>
        [...document.querySelectorAll('main button, main a.btn, main summary, main input, main select')]
          // a quiet text link (.tap) has its 44 px tap area as an invisible ::after (app.css)
          .filter((el) => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden' && !el.classList.contains('tap'))
          .map((el) => ({ el, r: el.getBoundingClientRect() }))
          .filter(({ r }) => r.height < 44 || r.width < 44)
          .map(({ el, r }) => `${el.tagName} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30)}" ${Math.round(r.width)}×${Math.round(r.height)}`),
      );
      expect(small).toEqual([]);
    }
    await page.goto('./#/gear?item=RA01');
    await expect(page.locator('dialog[open]')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test('desktop 1440: no sideways scroll', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'desktop', 'desktop only');
  await openGear(page, context, info);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1440);
});
