// «Bereiche anpassen» (Noah 27.10.2026 «1a 2a»): in the window «Arrange Today» (Noah 14.12.2026 «1-5a», while nobody ordered Heute) the areas of Heute move with the
// arrows (1a), get an own name and can be hidden, with Undo (2a). Hiding asks where the tiles go: «Without area» is
// chosen first; the tiles stay on Heute. Fictional data only (test_data_gtp_); SHOTS=<folder> saves screenshots.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';

const areas = (page) => page.locator('.wall [data-home-sec]').evaluateAll((els) => els.map((e) => e.dataset.homeSec));

/** One screen: with `at` scrolled to that part (the window of a dialog stays where it is). */
async function shot(page, info, name, at = null) {
  if (!process.env.SHOTS) return;
  if (at) await at.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await page.screenshot({ path: `${process.env.SHOTS}/${name}-${info.project.name === 'phone' ? 390 : 1440}.png` });
}

test('the areas of Today: move, rename and hide with Undo; the tiles stay', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('dialog', (d) => { throw new Error(`browser dialog: ${d.message()}`); });
  const T = await openHome(page, context, info);
  // «Heute aufräumen» (Noah 23.11.2026, changed on purpose): Jetzt, then Deine Woche; the rest stands under «Mehr»
  await expect.poll(async () => (await areas(page)).slice(0, 2)).toEqual(['now', 'week']);
  const tilesBefore = await page.locator('.wall [data-tile]').count();

  await page.locator('[data-heute-ordnen]').scrollIntoViewIfNeeded();
  await page.locator('[data-heute-ordnen]').click();
  const box = page.locator('[data-home-areas]');
  await expect(box.getByRole('heading', { name: T('Areas of Today') })).toBeVisible();
  const rows = () => box.locator('[data-area-row]').evaluateAll((els) => els.map((e) => e.dataset.areaRow));
  expect((await rows()).slice(0, 2)).toEqual(['now', 'week']);

  // 1a: «Deine Woche» one up
  await box.locator('[data-area-row="week"]').getByRole('button', { name: T('Move {name} up', { name: T('Your week|home') }) }).click();
  await expect.poll(async () => (await rows()).slice(0, 2)).toEqual(['week', 'now']);

  // 2a: rename «Jetzt»
  await box.locator('[data-area-row="now"] [data-area-rename]').click();
  const sheet = page.getByRole('dialog').last();
  await sheet.getByRole('textbox').fill('test_data_gtp_ Mein Morgen');
  await sheet.getByRole('textbox').press('Enter');
  await expect(box.locator('[data-area-row="now"]')).toContainText('test_data_gtp_ Mein Morgen');

  // 2a: hide «Dein Körper»: «Without area» is chosen first
  await box.locator('[data-area-row="body"] [data-area-hide]').click();
  const ask = page.getByRole('dialog').last();
  await expect(ask.getByRole('heading')).toHaveText(T('Hide area "{name}"?', { name: T('Your body|home') }));
  await expect(ask.getByRole('radio', { name: T('Without area') })).toBeChecked();
  await shot(page, info, 'bereich-ausblenden');
  await ask.getByRole('button', { name: T('Hide|area') }).click();
  await expect(box.locator('[data-area-hidden="body"]')).toBeVisible();
  await shot(page, info, 'bereiche-anpassen', box);

  // back on Today: the new order, the own name, no «Dein Körper», its tiles under «Ohne Bereich»
  await page.locator('dialog[data-heute-liste]').getByRole('button', { name: T('Done') }).click();
  await expect.poll(() => areas(page)).not.toContain('body');
  const now = await areas(page);
  expect(now.slice(0, 2)).toEqual(['week', 'now']);
  expect(now.at(-1)).toBe('none');
  await expect(page.locator('[data-home-sec="now"] h2')).toHaveText('test_data_gtp_ Mein Morgen');
  await expect(page.locator('[data-home-sec="none"] h2')).toHaveText(T('Without area'));
  expect(await page.locator('.wall [data-tile]').count()).toBe(tilesBefore);
  await shot(page, info, 'heute-eigene-bereiche', page.locator('[data-home-sec="now"]'));
  await shot(page, info, 'heute-ohne-bereich', page.locator('[data-home-sec="none"]'));

  // Undo brings the area back, «Show again» too
  await page.locator('[data-heute-ordnen]').scrollIntoViewIfNeeded();
  await page.locator('[data-heute-ordnen]').click();
  await box.locator('[data-area-hidden="body"] [data-area-show]').click();
  await expect(box.locator('[data-area-row="body"]')).toBeVisible();
  await page.getByRole('status').getByRole('button', { name: T('Undo') }).click();
  await expect(box.locator('[data-area-hidden="body"]')).toBeVisible();
  expect(errors).toEqual([]);
});
