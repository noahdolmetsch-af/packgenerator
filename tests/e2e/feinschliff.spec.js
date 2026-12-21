// v0.72.0 «Feinschliff» (Noah 10.10.2026, Umbenennen 1a–5a): one rename sheet everywhere, the name
// field has the cursor and the keyboard's key saves, Android back and Escape keep the typed name
// (Escape is what Chrome's CloseWatcher sends on a real Android back, history.back() the other way),
// ✕ leaves it, «Renamed to … · Undo» afterwards, and Setup stays on the renamed bike.
// Fictional data only (home0460-fixture.js, test_data_gtp_ records).
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';
import { openMore } from './bike-more.js';

const P = 'test_data_gtp_';
const FACTOR = 'test_data_gtp_factor';

async function setup(page, context, info) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('dialog', (d) => d.dismiss());
  const T = await openHome(page, context, info);
  return { T, errors };
}
const bikesTable = (page) =>
  page.evaluate(
    () =>
      new Promise((res) => {
        const q = indexedDB.open('pack-generator');
        q.onsuccess = () => {
          const r = q.result.transaction('bikes').objectStore('bikes').getAll();
          r.onsuccess = () => res(r.result.map((b) => [b.id, b.name]));
        };
      }),
  );

// Regeln der App C b (Noah 14.10.2026, mockup C2): the pencil next to the bike's name opens «Bike details»
test('the bike pencil opens Bike details: rename there, the same bike stays chosen', async ({ page, context }, info) => {
  const { T, errors } = await setup(page, context, info);
  await page.goto('./#/bikes');
  const band = page.locator('section.setup-band');
  // without ?bike= Setup shows the first bike by name: Factor
  await expect(band.getByRole('heading', { name: `${P} Factor` })).toBeVisible();
  await band.getByRole('button', { name: T('Edit {name}', { name: `${P} Factor` }) }).click();
  const det = page.locator('dialog[aria-labelledby="bike-dlg-h"]');
  await expect(det.getByRole('heading', { name: T('Bike details') })).toBeVisible();
  const field = det.getByRole('textbox', { name: T('Name'), exact: true });
  await expect(field).toHaveValue(`${P} Factor`);
  // a name that sorts last: the page must not jump to another bike
  await field.fill(`${P} Zeta`);
  await det.getByRole('button', { name: T('Save') }).click();
  await expect(det).toHaveCount(0);
  await expect(page).toHaveURL(new RegExp(`bike=${FACTOR}`));
  await expect(band.getByRole('heading', { name: `${P} Zeta` })).toBeVisible();
  expect((await bikesTable(page)).find((b) => b[0] === FACTOR)[1]).toBe(`${P} Zeta`);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('back keeps the typed name: Escape (Android back) and history back save, Close keeps it (3a), only Discard leaves it', async ({ page, context }, info) => {
  const { T, errors } = await setup(page, context, info);
  await page.goto(`./#/bikes?bike=${FACTOR}`);
  const band = page.locator('section.setup-band');
  const det = page.locator('dialog[aria-labelledby="bike-dlg-h"]');
  const field = det.getByRole('textbox', { name: T('Name'), exact: true });
  // Escape: what Chrome on Android sends for its own back (CloseWatcher → cancel)
  await band.getByRole('button', { name: T('Edit {name}', { name: `${P} Factor` }) }).click();
  await field.fill(`${P} Factor Esc`);
  await page.keyboard.press('Escape');
  await expect(det).toHaveCount(0);
  await expect(band.getByRole('heading', { name: `${P} Factor Esc` })).toBeVisible();
  // the browser's back button (popstate): saved too, the page stays
  await band.getByRole('button', { name: T('Edit {name}', { name: `${P} Factor Esc` }) }).click();
  await field.fill(`${P} Factor Back`);
  await page.goBack();
  await expect(det).toHaveCount(0);
  await expect(page).toHaveURL(/#\/bikes/);
  await expect(band.getByRole('heading', { name: `${P} Factor Back` })).toBeVisible();
  // P3b rule 3a: ✕ keeps what was typed too; only «Verwerfen» leaves the name as it was
  await band.getByRole('button', { name: T('Edit {name}', { name: `${P} Factor Back` }) }).click();
  await field.fill(`${P} Factor X`);
  await det.getByRole('button', { name: T('Close') }).click();
  await expect(det).toHaveCount(0);
  await expect(band.getByRole('heading', { name: `${P} Factor X` })).toBeVisible();
  await band.getByRole('button', { name: T('Edit {name}', { name: `${P} Factor X` }) }).click();
  await field.fill(`${P} nie gespeichert`);
  await det.getByRole('button', { name: T('Discard'), exact: true }).click();
  await expect(det).toHaveCount(0);
  await expect(band.getByRole('heading', { name: `${P} Factor X` })).toBeVisible();
  // the other details are in the same window; there too Escape keeps what was typed
  await band.getByRole('button', { name: T('Edit {name}', { name: `${P} Factor X` }) }).click();
  await det.getByLabel(T('What you use it for')).fill(`${P} Alpencross`);
  await page.keyboard.press('Escape');
  await expect(det).toBeHidden();
  await expect(band).toContainText(`${P} Alpencross`);
  expect(errors).toEqual([]);
});

test('a bag: the pencil in its window opens the same sheet; the window keeps changes on Escape', async ({ page, context }, info) => {
  const { T, errors } = await setup(page, context, info);
  await page.goto(`./#/bikes?bike=${FACTOR}`);
  await openMore(page); // v0.95.0 «Velo kurz»: this lives under «More»
  const fold = page.locator('details', { hasText: T('Your bags') }).last();
  await fold.locator('summary').first().click();
  // Velos aufräumen (23.11.2026, changed on purpose): bag names from the import read German in the list («Test seat pack» → «Test Satteltasche»)
  await fold.getByRole('button', { name: /Test (seat pack|Satteltasche)/ }).first().click();
  const bag = page.locator('dialog[aria-labelledby="bag-h"]');
  await expect(bag).toBeVisible();
  await bag.getByRole('button', { name: T('Rename {name}', { name: 'Test seat pack' }) }).click();
  const rn = page.locator('dialog.rename[open]');
  await expect(rn.getByRole('heading', { name: T('Rename bag') })).toBeVisible();
  await rn.getByRole('textbox', { name: T('Name'), exact: true }).fill(`${P} Satteltasche neu`);
  await rn.getByRole('button', { name: T('Save') }).click();
  await expect(rn).toHaveCount(0);
  await expect(bag.getByRole('heading')).toContainText(`${P} Satteltasche neu`);
  // the bag window itself: a changed note is kept on Escape (Android back), like «Save»
  await bag.locator('details[data-fold="note"] > summary').click(); // SN7 «Seiten neu»: the note is folded
  await bag.getByLabel(T('Note')).fill(`${P} wasserdicht`);
  await page.keyboard.press('Escape');
  await expect(bag).toBeHidden();
  const rec = await page.evaluate(
    () =>
      new Promise((res) => {
        const q = indexedDB.open('pack-generator');
        q.onsuccess = () => {
          const r = q.result.transaction('containers').objectStore('containers').get('bag-TA01');
          r.onsuccess = () => res(r.result);
        };
      }),
  );
  expect([rec.name, rec.note]).toEqual([`${P} Satteltasche neu`, `${P} wasserdicht`]);
  expect(errors).toEqual([]);
});

test('a gear item: the pencil renames it, also on the phone; the window keeps a changed weight on Escape', async ({ page, context }, info) => {
  const { T, errors } = await setup(page, context, info);
  const itemRec = (id) =>
    page.evaluate(
      (id) =>
        new Promise((res) => {
          const q = indexedDB.open('pack-generator');
          q.onsuccess = () => {
            const r = q.result.transaction('items').objectStore('items').get(id);
            r.onsuccess = () => res(r.result);
          };
        }),
      id,
    );
  await page.goto('./#/gear?item=EL01');
  const dlg = page.locator('dialog.sheet[aria-labelledby="item-h"]');
  await expect(dlg).toBeVisible();
  await dlg.getByRole('button', { name: T('Rename {name}', { name: 'Bike computer' }) }).click();
  const rn = page.locator('dialog.rename[open]');
  await expect(rn.getByRole('heading', { name: T('Rename item') })).toBeVisible();
  await expect(rn).toContainText(T('Counts everywhere: gear, packing lists, templates.'));
  const field = rn.getByRole('textbox', { name: T('Name'), exact: true });
  await expect(field).toBeFocused();
  await field.fill(`${P} Velocomputer`);
  await field.press('Enter');
  await expect(rn).toHaveCount(0);
  await expect(dlg.locator('#item-h')).toContainText(`${P} Velocomputer`);
  expect((await itemRec('EL01')).name).toBe(`${P} Velocomputer`);
  // Undo brings the old name back, in the window too
  await page.locator('.rtoast').getByRole('button', { name: T('Undo') }).click();
  await expect(dlg.locator('#item-h')).toContainText('Bike computer');
  expect((await itemRec('EL01')).name).toBe('Bike computer');
  // a changed weight is kept on Escape (Android back), like «Save»
  // changed on purpose (Noah «1-5a» 20.12.2026): the weight field is at the top of the window
  await dlg.getByLabel(T('Weight of one piece (g)')).fill('142');
  await page.keyboard.press('Escape');
  await expect(dlg).toBeHidden();
  const rec = await itemRec('EL01');
  expect([rec.name, rec.weightG]).toEqual(['Bike computer', 142]);
  expect(errors).toEqual([]);
});
