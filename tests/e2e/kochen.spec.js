// «Kochen» (Noah 28.10.2026 «1b 2a 3a 4a 5a»): Planen › Alltag › Kochen. The list by meal, a recipe with
// portions, its ingredients on the shopping list, all steps, hide and show again. German, phone 390 and
// desktop 1440, fixed clock in Europe/Zurich, fictional data only. SHOTS=<folder> saves shots.
import { test, expect } from '@playwright/test';
import DE from '../../src/lib/i18n/de/index.js';
import { RECIPES, STD_GROUPS } from '../../src/lib/kochen/rezepte.js';
import { shoppingLines } from '../../src/lib/kochen/kochen.js';
import { nutritionOf } from '../../src/lib/kochen/naehrwerte.js';
import { ready } from './settle.js';

const T = (en, vars) => {
  const s = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : s;
};
const DAY = '2026-10-28';
const oats = RECIPES.find((r) => r.id === 'overnight-oats');

async function open(page, context, hash) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
  await page.clock.install({ time: new Date(`${DAY}T12:00:00+01:00`) });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(hash);
  await ready(page);
  return errors;
}
async function shot(page, info, name) {
  if (!process.env.SHOTS) return;
  await page.screenshot({ path: `${process.env.SHOTS}/${name}-${info.project.name === 'phone' ? 390 : 1440}.png`, fullPage: true });
}
// only the top of a long page (the tips sit above the long recipe list)
async function shotTop(page, info, name, height = 1500) {
  if (!process.env.SHOTS) return;
  const width = info.project.name === 'phone' ? 390 : 1440;
  await page.screenshot({ path: `${process.env.SHOTS}/${name}-${width}.png`, fullPage: true, clip: { x: 0, y: 0, width, height: info.project.name === 'phone' ? height : 900 } });
}
// Notentest 30.11.2026 (Noah «2b»): the list shows the first ten recipes, «Show … more» shows the rest
const moreRecipes = async (page) => {
  const more = page.locator('[data-ko-more]');
  if (await more.count()) await more.click();
};
const noScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

test('Alltag shows Cooking; the list filters by meal', async ({ page, context }, info) => {
  const errors = await open(page, context, './#/me/alltag');
  await page.locator('[data-alltag-page="kochen"]').click();
  await expect(page.getByRole('heading', { level: 1, name: T('Cooking') })).toBeVisible();
  await expect(page.locator('[data-ko-recipe]')).toHaveCount(10);
  await expect(page.locator('[data-ko-more]')).toContainText(String(RECIPES.length - 10));
  await moreRecipes(page);
  await expect(page.locator('[data-ko-recipe]')).toHaveCount(RECIPES.length);
  await expect(page.locator('[data-ko-more]')).toHaveCount(0);
  await expect(page.locator(`[data-ko-recipe="${oats.id}"]`)).toContainText(`${nutritionOf(oats).kcal} kcal`);
  await shot(page, info, 'kochen-liste');
  await page.locator('[data-ko-filter="breakfast"]').click();
  await moreRecipes(page);
  await expect(page.locator('[data-ko-recipe]')).toHaveCount(RECIPES.filter((r) => r.meals.includes('breakfast')).length);
  await page.locator('[data-ko-filter="own"]').click();
  await expect(page.locator('[data-ko-empty]')).toBeVisible();
  expect(await noScroll(page)).toBe(true);
  expect(errors).toEqual([]);
});

test('A recipe: two portions on the shopping list, all steps, hide and show again', async ({ page, context }, info) => {
  const errors = await open(page, context, './#/me/alltag/kochen');
  await page.locator(`[data-ko-recipe="${oats.id}"]`).click();
  await expect(page.getByRole('heading', { level: 1, name: T(oats.title) })).toBeVisible();
  await expect(page.locator('[data-ko-step]')).toHaveCount(oats.steps.length);
  // nutrition per portion (about), the same for 1 or 2 portions
  const nut = nutritionOf(oats);
  await expect(page.locator('[data-ko-kcal]')).toContainText(String(nut.kcal));
  await expect(page.locator('[data-ko-protein]')).toContainText(String(nut.protein));
  await shot(page, info, 'naehrwerte');
  await page.locator('[data-ko-more]').click();
  await expect(page.locator('[data-ko-portions]')).toHaveText(T('{n} portions', { n: 2 }));
  await expect(page.locator('[data-ko-kcal]')).toContainText(String(nut.kcal));
  await shot(page, info, 'kochen-rezept');
  expect(await noScroll(page)).toBe(true);
  await page.locator('[data-ko-shop]').click();
  await expect(page.getByText(T('{n} ingredients are on your shopping list.', { n: oats.ingredients.length }))).toBeVisible();
  await page.goto('./#/me/alltag/einkauf');
  for (const line of shoppingLines(oats, 2, (s) => T(s))) await expect(page.locator(`[data-shop-item="${line}"]`)).toBeVisible();

  await page.goto(`./#/me/alltag/kochen/${oats.id}`);
  await page.locator('[data-ko-hide]').click();
  await expect(page.getByRole('heading', { level: 1, name: T('Cooking') })).toBeVisible();
  await expect(page.locator(`[data-ko-recipe="${oats.id}"]`)).toHaveCount(0);
  await page.locator('[data-ko-hidden] summary').click();
  await page.locator(`[data-ko-unhide="${oats.id}"]`).click();
  await expect(page.locator(`[data-ko-recipe="${oats.id}"]`)).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('Groups: filter by a group, put a recipe in, rename, delete with Undo choice, own group', async ({ page, context }, info) => {
  const errors = await open(page, context, './#/me/alltag/kochen');
  const grill = STD_GROUPS.find((g) => g.key === 'grill');
  await expect(page.locator('[data-ko-group-chips] [data-ko-filter]')).toHaveCount(STD_GROUPS.length);
  await page.locator('[data-ko-filter="g:grill"]').click();
  await expect(page.locator('[data-ko-recipe]')).toHaveCount(grill.ids.length);
  await shot(page, info, 'kochen-gruppe');

  // a recipe goes into the group Grill from its page
  await page.goto('./#/me/alltag/kochen/pasta-pesto');
  const chip = page.locator('[data-ko-in-group="grill"]');
  await expect(chip).toHaveAttribute('aria-pressed', 'false');
  await chip.click();
  await expect(chip).toHaveAttribute('aria-pressed', 'true');
  await page.goto('./#/me/alltag/kochen');
  await page.locator('[data-ko-filter="g:grill"]').click();
  await expect(page.locator('[data-ko-recipe]')).toHaveCount(grill.ids.length + 1);

  // rename, add own, delete
  await page.locator('[data-ko-groups] summary').click();
  await page.locator('[data-ko-grp="grill"] [data-ko-grp-rename]').click();
  await page.getByRole('dialog').locator('input').fill('Test BBQ');
  await page.getByRole('dialog').getByRole('button', { name: T('Save') }).click();
  await expect(page.locator('[data-ko-filter="g:grill"]')).toHaveText('Test BBQ');
  await page.locator('[data-ko-grp-new]').fill('Test guests');
  await page.locator('[data-ko-groups] form button[type="submit"]').click();
  await expect(page.locator('[data-ko-group-chips] [data-ko-filter]')).toHaveCount(STD_GROUPS.length + 1);
  await page.locator('[data-ko-grp="grill"] [data-ko-grp-delete]').click();
  await page.getByRole('dialog').getByRole('button', { name: T('Delete') }).click();
  await expect(page.locator('[data-ko-filter="g:grill"]')).toHaveCount(0);
  await moreRecipes(page);
  await expect(page.locator('[data-ko-recipe]')).toHaveCount(RECIPES.length); // back to «All», nothing lost
  await page.locator('[data-ko-grp-reset]').click();
  await expect(page.locator('[data-ko-group-chips] [data-ko-filter]')).toHaveCount(STD_GROUPS.length);
  expect(await noScroll(page)).toBe(true);
  expect(errors).toEqual([]);
});

test('Cooking mode: one step per screen, a timer that keeps running and rings, all steps, done', async ({ page, context }, info) => {
  const salad = RECIPES.find((r) => r.id === 'pasta-salad');
  const n = salad.steps.length;
  const errors = await open(page, context, `./#/me/alltag/kochen/${salad.id}`);
  await expect(page.locator('[data-ko-cook-start]')).toBeVisible();
  await shot(page, info, 'kochmodus-start');
  await page.locator('[data-ko-cook-start]').click();
  await expect(page.locator('[data-ko-cook-step="1"]')).toContainText(T('Step {n} of {m}', { n: 1, m: n }));
  await expect(page.locator('[data-ko-cook-step="1"]')).toContainText(T(salad.steps[0].text));
  await expect(page.locator('[data-ko-timer-left]')).toHaveText(`${salad.steps[0].min}:00`);
  await page.locator('[data-ko-timer-start]').click();
  await page.clock.fastForward('00:30');
  await expect(page.locator('[data-ko-timer-left]')).not.toHaveText(`${salad.steps[0].min}:00`);
  await shot(page, info, 'kochmodus');
  expect(await noScroll(page)).toBe(true);
  await page.locator('[data-ko-cook-next]').click();
  await expect(page.locator('[data-ko-cook-step="2"]')).toBeVisible();
  await expect(page.locator('[data-ko-cook-running="1"]')).toBeVisible();
  // the phone's back key goes one step back
  await page.goBack();
  await expect(page.locator('[data-ko-cook-step="1"]')).toBeVisible();
  await page.locator('[data-ko-cook-next]').click();
  await page.clock.fastForward(`${salad.steps[0].min}:00`);
  await expect(page.locator('[data-ko-cook-rung="1"]')).toContainText(T('The timer of step {n} is done.', { n: 1 }));

  await page.locator('[data-ko-cook-all]').click();
  await expect(page.locator('[data-ko-cook-jump]')).toHaveCount(n);
  await shot(page, info, 'kochmodus-alle');
  await page.locator(`[data-ko-cook-jump="${n}"]`).click();
  await expect(page.locator(`[data-ko-cook-step="${n}"]`)).toContainText(T('Step {n} of {m}', { n, m: n }));
  await page.locator('[data-ko-cook-done]').click();
  await expect(page.getByText(T('Enjoy your meal!'))).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: T(salad.title) })).toBeVisible();
  expect(errors).toEqual([]);
});

test('Tips of the day: short start, another suggestion, like it, never again', async ({ page, context }, info) => {
  const errors = await open(page, context, './#/me/alltag/kochen');
  // the short start asks once; nothing is a must
  await expect(page.locator('[data-ko-start]')).toBeVisible();
  await expect(page.locator('[data-ko-tip]')).toHaveCount(3);
  await shotTop(page, info, 'tipps-start');
  await page.locator('[data-ko-dislike="meat"]').click();
  await page.locator('[data-ko-dislike="fish"]').click();
  await page.locator('[data-ko-maxmin="10"]').click();
  await expect(page.locator('[data-ko-dislike="meat"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-ko-start-done]').click();
  await expect(page.locator('[data-ko-start]')).toHaveCount(0);
  // every tip fits what was chosen: at most 10 minutes
  for (const meal of ['breakfast', 'lunch', 'dinner']) {
    const tip = page.locator(`[data-ko-tip="${meal}"]`);
    await expect(tip.locator('[data-ko-tip-title]')).toBeVisible();
    await expect(tip).toContainText(/(\d+) Min/);
    const mins = Number((await tip.innerText()).match(/(\d+) Min/)[1]);
    expect(mins).toBeLessThanOrEqual(10);
  }
  await shotTop(page, info, 'tipps');
  expect(await noScroll(page)).toBe(true);
  // another suggestion
  const lunch = page.locator('[data-ko-tip="lunch"]');
  const first = await lunch.locator('[data-ko-tip-title]').innerText();
  await lunch.locator('[data-ko-tip-other]').click();
  await expect(lunch.locator('[data-ko-tip-title]')).not.toHaveText(first);
  // like it, then the filter «Mag ich» lists it
  const liked = await lunch.locator('[data-ko-tip-title]').innerText();
  await lunch.locator('[data-ko-tip-like]').click();
  await expect(lunch.locator('[data-ko-tip-like]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-ko-filter="liked"]').click();
  await expect(page.locator('[data-ko-recipe]')).toHaveCount(1);
  await expect(page.locator('[data-ko-recipe]')).toContainText(liked);
  // never again: another recipe takes its place
  await lunch.locator('[data-ko-tip-never]').click();
  await expect(lunch.locator('[data-ko-tip-title]')).not.toHaveText(liked);
  // the taste can be changed any time
  await page.locator('[data-ko-taste-change]').click();
  await expect(page.locator('[data-ko-start]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('Tips of the day: «Later» hides the short start for now and keeps the tips', async ({ page, context }) => {
  const errors = await open(page, context, './#/me/alltag/kochen');
  await page.locator('[data-ko-start-later]').click();
  await expect(page.locator('[data-ko-start]')).toHaveCount(0);
  await expect(page.locator('[data-ko-tip-title]')).toHaveCount(3);
  expect(errors).toEqual([]);
});

test('After a ride: a card with the groups that fit opens the group; without a ride there is none', async ({ page, context }, info) => {
  let errors = await open(page, context, './#/me/alltag/kochen');
  await expect(page.locator('[data-ko-training]')).toHaveCount(0);
  await page.evaluate(
    () =>
      new Promise((res, rej) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const tx = r.result.transaction('rides', 'readwrite');
          tx.objectStore('rides').put({ id: 'test_ride_ko', date: '2026-10-28', km: 72, name: 'Testfahrt' });
          tx.oncomplete = () => res();
          tx.onerror = () => rej(tx.error);
        };
        r.onerror = () => rej(r.error);
      }),
  );
  await page.reload();
  await ready(page);
  const card = page.locator('[data-ko-training]');
  await expect(card).toContainText(T('You rode {km} km today', { km: 72 }));
  await expect(card.locator('[data-ko-training-group]')).toHaveCount(2);
  if (process.env.SHOTS) {
    // the card with the tips above and the list below it
    await page.locator('[data-ko-start-later]').click();
    const box = await card.boundingBox();
    const width = info.project.name === 'phone' ? 390 : 1440;
    await page.screenshot({ path: `${process.env.SHOTS}/training-${width}.png`, fullPage: true, clip: { x: 0, y: Math.max(0, box.y - 260), width, height: 760 } });
  }
  await card.locator('[data-ko-training-group="protein"]').click();
  await expect(page.locator('[data-ko-filter="g:protein"]')).toHaveAttribute('aria-pressed', 'true');
  await card.locator('[data-ko-training-hide]').click();
  await expect(card).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Online shop: choose a shop and every ingredient has a search link; choose it again to switch off', async ({ page, context }, info) => {
  const errors = await open(page, context, `./#/me/alltag/kochen/${oats.id}`);
  await expect(page.locator('[data-ko-shop-link]')).toHaveCount(0);
  await page.locator('[data-ko-shop-pick="migros"]').click();
  const links = page.locator('[data-ko-shop-link]');
  await expect(links).toHaveCount(oats.ingredients.length);
  await expect(links.first()).toHaveAttribute('href', /^https:\/\/www\.migros\.ch\/de\/search\?query=/);
  await expect(links.first()).toHaveAttribute('target', '_blank');
  await shotTop(page, info, 'shop');
  await page.locator('[data-ko-shop-pick="migros"]').click();
  await expect(links).toHaveCount(0);
  expect(errors).toEqual([]);
});
