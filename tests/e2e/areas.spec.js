// v0.21.0 (package 5): a trip without a bike, on phone and desktop, in English and German.
// start page → import the fictional fixture → New → Plan a trip → area Weekend (in the New trip window)
// → Create trip → add an item → packing day → Next: debrief (ends the trip) → saved.
// Then Gear filtered by area and the page "All my favourite things".
import { test, expect } from './clock.js';
import { STEP_BAR as BAR } from '../../src/lib/stepbar.js'; // Schrittleiste (Noah 26.10.2026 «1b», changed on purpose): the bar's short names
import { fileURLToPath } from 'node:url';
import DE from '../../src/lib/i18n/de/index.js';
import { openData, settle } from './settle.js';
import { openShort } from './kurz-open.js';
import { openSortSheet } from './gearmenu.js';

const FIXTURE = fileURLToPath(new URL('./fixture.json', import.meta.url));

/** The same lookup as t() in src/lib/i18n.svelte.js. */
const tr = (lang) => (en, vars) => {
  const text = (lang === 'de' ? DE[en] : null) ?? en.replace(/\|[a-z]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });

for (const lang of ['en', 'de']) {
  test(`weekend trip loop, ${lang}`, async ({ page, context }, info) => {
    const T = tr(lang);
    const title = `E2E weekend ${info.project.name} ${lang}`;
    const width = page.viewportSize().width;
    const phone = info.project.name === 'phone';

    await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
    await context.addInitScript((l) => localStorage.setItem('lang', l), lang);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('dialog', (d) => d.accept());
    const fits = async (where) => {
      const sw = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(sw, `${where}: page is ${sw} px wide, viewport ${width} px`).toBeLessThanOrEqual(width);
    };

    // 1. Import the fictional data.
    await page.goto('./');
    // the app opens this panel by itself on an empty start: openData waits for that, then opens it
    const data = await openData(page);
    await data.getByLabel(T('Import backup')).setInputFiles(FIXTURE);
    await data.getByRole('button', { name: T('Replace all data') }).press('Enter');
    await settle(page); // the tidy-up after the import done, Today decided
    await expect(data.getByText(T('Imported {name} (replaced all data).', { name: 'fixture.json' }))).toBeVisible();

    // 2. New → Plan a trip → the area: Weekend (v0.30.0: in the New trip window; it starts with the area's items).
    await page.getByRole('button', { name: T('New'), exact: true }).filter({ visible: true }).click();
    await page.getByRole('dialog', { name: T('New') }).getByRole('button', { name: T('Plan a trip') }).click();
    const tripDlg = page.getByRole('dialog', { name: T('Conditions|newtrip') });
    await expect(tripDlg).toBeVisible();
    // v0.102.0 Design-Refresh P4 (T2): the areas as chips in sight. v0.114.0 «Rahmenbedingungen» (2a): «Sportart»,
    // Fahrrad first and pressed; Weekend behind «+ Andere».
    const areaChip = (name) => tripDlg.getByRole('group', { name: T('Sport') }).getByRole('button', { name: T(name), exact: true });
    await expect(areaChip('Cycling|sport')).toHaveAttribute('aria-pressed', 'true');
    await areaChip('Other|sport').click();
    await areaChip('Weekend').click();
    await expect(areaChip('Weekend')).toHaveAttribute('aria-pressed', 'true');
    await fits('New packing list, weekend');

    // 3. The trip dialog keeps Weekend and asks no bike.
    await expect(areaChip('Weekend')).toHaveAttribute('aria-pressed', 'true'); // v0.102.0: the chip stays pressed
    await expect(tripDlg.getByLabel(T('Bike'))).toHaveCount(0);
    await tripDlg.getByLabel(T('Name')).fill(title);
    await tripDlg.getByLabel(T('Start date')).fill(today());
    await fits('trip dialog, weekend');
    await tripDlg.getByRole('button', { name: T('Create trip') }).click();
    await expect(tripDlg).toBeHidden();

    // 4. Plan: no bike, no "On the way"; the weekend bags.
    await expect(page.locator('.trip-band .meta')).toContainText(T('Weekend'));
    const steps = page.getByRole('navigation', { name: T('Steps of this trip') }).getByRole('link');
    await expect(steps).toHaveCount(4); // Plan, Pack, Debrief and (0.176) «Auswertung», the tour page
    await expect(page.getByRole('navigation', { name: T('Steps of this trip') })).not.toContainText(T(BAR.ride));
    await fits('Pack, weekend');

    // 5. Add an item of the area ("Paperback book" is optional, so not on the list yet).
    const addBtn = page.getByRole('button', { name: T('Add {name} to {bag}', { name: 'Paperback book', bag: T('Travel bag') }) });
    await page.getByRole('button', { name: T('Add material'), exact: true }).click();
    await page.getByLabel(T('Adding to'), { exact: true }).selectOption('bag');
    const grp = page.locator('.np .gh', { hasText: T('Comfort & luxury') });
    if (!(await addBtn.isVisible())) await grp.click();
    await addBtn.click();
    await expect(addBtn).toHaveCount(0);
    await page.getByRole('dialog', { name: T('Add material'), exact: true }).getByRole('button', { name: T('Done'), exact: true }).click();
    await page.getByRole('button', { name: new RegExp(esc(T('Travel bag'))) }).click();
    await expect(page.locator('.blist').getByText('Paperback book')).toBeVisible();

    // 6. Pack (v0.29.0, a normal page): tick everything bag by bag, then the ready check.
    // Noah 30.11.2026 «1a»: the main button on Plan names the next open row of the tour (one rule for every place); the Pack tab leads on
    const go = page.locator('.trip-band .go');
    await expect(go).toHaveAttribute('data-next-key', /.+/);
    await page.locator('.trip-band .steps a').nth(1).click();
    await expect(page).toHaveURL(/#\/pack\?day/);
    // wait for the bags: on a slow CI machine the loop below found no rows yet and stopped at once (8.10.2026)
    await expect(page.locator('.pd .pbag').first()).toBeVisible();
    await expect(page.locator('.pd ul.items button').first()).toBeVisible();
    const missed = [];
    // what the page shows as done: packed rows, ticked checks and the bag that is open
    const pressed = () => page.locator('.pd').evaluate((el) => `${el.querySelector('.pbag.cur .bagh')?.innerText} ${el.querySelectorAll('[aria-pressed="true"]').length}`);
    for (let guard = 0; guard < 80; guard++) {
      const open = page.locator('.pd ul.items button[aria-pressed="false"]:not([disabled])');
      if (await open.count()) {
        // a full bag may just have closed: note why a click did not land, so a failure says it
        // wait until the tap shows before the next one: a second tap on a row that still looks open
        // would take the item out again (a slow CI machine did exactly that, 8.10.2026)
        const before = await pressed();
        await open.first().click({ timeout: 3000 }).catch((e) => missed.push(e.message.split('\n')[0]));
        await expect.poll(pressed, { timeout: 3000 }).not.toBe(before).catch(() => {});
        continue;
      }
      const closed = page.locator('.pd .pbag:not(.done):not(.cur) .bagh');
      if (await closed.count()) {
        await closed.first().click({ timeout: 3000 }).catch((e) => missed.push(e.message.split('\n')[0]));
        continue;
      }
      break;
    }
    const left = await page.locator('.pd').evaluate((el) => [...el.querySelectorAll('.pbag')].map((b) => `${b.className}: ${b.querySelector('.bagh')?.innerText.replace(/\s+/g, ' ')}`).join(' | '));
    expect(missed.length, `clicks that did not land: ${missed.slice(-3).join(' / ')}; bags: ${left}`).toBeLessThan(10);
    await fits('Pack, weekend');
    await expect(page.locator('.pd').getByText(T('Everything is in. Have a good trip!')), `bags after packing: ${left}; status: ${await page.locator('.pd p[role=status]').first().innerText()}`).toBeVisible();

    // 7. No "On the way" (v0.67.0 «Übergänge 1»): «Packen abschliessen» (a day trip: no «Gepackt»,
    // Ü5a), then on the Pack tab the one orange button ends the trip. Before the planned end of the day
    // (the real clock runs here) it asks first (U004). «Tour beendet» → the whole debrief.
    // Regeln der App A a (14.10.2026): no jump to Today any more; Pack says «All packed» with «To Today».
    await expect(go).toContainText(T('Finish packing'));
    await fits('Pack, weekend packed');
    await go.click();
    await expect(page.locator('.packed-toast')).toContainText(T('All packed. Have a good trip!'));
    await expect(page).toHaveURL(/#\/pack\?day/);
    await expect(go).toContainText(T('Finish the trip'));
    await go.click();
    const sheet = page.locator('dialog.endsheet');
    const ended = page.getByRole('heading', { level: 1, name: T('Trip ended') });
    await expect(sheet.or(ended)).toBeVisible();
    if (await sheet.isVisible()) await sheet.getByRole('button', { name: T('End the trip'), exact: true }).click();
    await expect(ended).toBeVisible();
    await page.getByRole('link', { name: T('Debrief in detail') }).click();
    await expect(page).toHaveURL(/#\/debrief\/./);

    // 8. Debrief on one page: one exception, then save.
    await expect(page.getByRole('heading', { name: T('What did you not need?') })).toBeVisible();
    // v0.40.0 (Noah 4a): segments instead of drop-downs.
    await expect(page.locator('.qa [role=group]')).toHaveCount(3); // no bike: no km; the clothing question has its own section
    await expect(page.locator('.qa [role=group]').nth(2).locator('[aria-pressed=true]')).toHaveAttribute('data-key', 'fine');
    await fits('debrief, weekend');
    const fold = page.locator('details.items-fold');
    if (!(await fold.evaluate((d) => d.open))) await fold.locator('summary').click();
    await expect(fold.getByRole('region', { name: T('Travel bag') })).toBeVisible();
    await fold.locator('button.state').first().click();
    await expect(fold.locator('button.state.unused')).toHaveCount(1);
    await page.getByRole('button', { name: T('Done|debrief') }).click();
    await expect(page.locator('[data-saved]')).toContainText(T('Saved on {date}', { date: '' }).trim());
    // v0.40.0 (Noah 3a): one list of past trips with the debrief state.
    await page.goto('./#/pack/past');
    // v0.49.0 R1: one table of past trips.
    await expect(page.locator('table.tt tbody tr').filter({ hasText: title })).toBeVisible();

    // 9. Gear: the area filter shows only weekend items.
    await page.goto('./#/gear');
    // v0.47.2: the area is in the sheet "Sort and filter"
    await openSortSheet(page);
    const fs = page.getByRole('dialog', { name: T('Sort and filter') });
    await fs.getByRole('group', { name: T('Area') }).getByRole('button', { name: new RegExp(`^${esc(T('Weekend'))}`) }).click();
    await page.keyboard.press('Escape');
    await expect(fs).toBeHidden();
    // v0.102.0 Design-Refresh P3: the list comes first (Noah «5a»), the groups instead of the cards
    await expect(page.locator('.cats').getByText('Paperback book')).toBeVisible();
    await expect(page.locator('.cats').getByText('Bib shorts')).toHaveCount(0);
    await fits('Gear');

    // 10. All my favourite things, by area.
    await page.goto('./#/favorites');
    await openShort(page);
    await expect(page.getByRole('heading', { name: T('Proven things') })).toBeVisible();
    const wk = page.getByRole('region', { name: new RegExp(`^${esc(T('Weekend'))}`) });
    await expect(wk.getByRole('link', { name: 'Paperback book' })).toHaveAttribute('href', '#/gear?q=Paperback%20book');
    await expect(wk.getByText('Always one chapter before sleep')).toBeVisible();
    await fits('favourites');

    expect(errors, 'no page errors').toEqual([]);
  });
}
