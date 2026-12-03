// «Rundgang» and «Einstieg» (Noah 15.10.2026, Rundgang «1a … 5a», Einstieg «1a 2a 3a 4a»): the line in First
// steps starts the tour, with own data or the example trip; Next through six places to the end card; the
// Einstieg behind «?» of Active; the small tour of a place.
// Empty app plus the playground's made-up trip only, German UI, nothing leaves the preview.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { TOURS, TOUR_NAMES, stepCount } from '../../src/lib/tour.js';
import { INTROS } from '../../src/lib/intro.js';
import { openHelp } from './settle.js';

const T = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};

test.beforeEach(async ({ context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
});

test('Tour of the app with own data: six steps, the end card, then gone', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./');
  const line = page.locator('[data-tourline]');
  await expect(line).toContainText(`${T('New here?')} ${T('Tour, 2 minutes')}`); // «Starte hier» (Noah 23.11.2026 «1-5a», changed on purpose)
  await page.goto('./#/me/handbook');
  await page.locator('.hb-tsmall .lk', { hasText: T(TOUR_NAMES.app) }).click();
  const ask = page.getByRole('dialog', { name: T('Tour of the app') });
  await expect(ask).toContainText(T('{n} short steps, about 2 minutes', { n: 6 }));
  await ask.locator('[data-choice="own"]').click();
  const card = page.getByRole('dialog', { name: T(TOURS.app[0].title) });
  await expect(card).toContainText(T('Step {n} of {of}', { n: 1, of: stepCount('app') }));
  for (let i = 1; i < TOURS.app.length; i++) {
    await page.locator('.tcard .btn.hi').click();
    await expect(page.locator('.tour')).toHaveAttribute('data-step', String(i));
    await expect(page.locator('#tour-h')).toHaveText(T(TOURS.app[i].title));
  }
  await expect(page).toHaveURL(/#\/$/);
  await page.getByRole('button', { name: T('Close|tour') }).click();
  await expect(page.locator('.tour')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.tour')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Tour with the example trip runs in the playground; Esc ends it', async ({ page }) => {
  await page.goto('./');
  await page.goto('./#/me/handbook');
  await page.locator('.hb-tsmall .lk', { hasText: T(TOUR_NAMES.app) }).click();
  const started = page.waitForEvent('load');
  await page.getByRole('dialog', { name: T('Tour of the app') }).locator('[data-choice="play"]').click();
  await started;
  await expect(page.getByRole('region', { name: 'Demo' })).toBeVisible();
  await expect(page.locator('.tour')).toHaveAttribute('data-step', '0');
  await expect(page.locator('.lit')).toBeVisible(); // the next trip of the playground is lit
  await page.locator('.tcard .btn.hi').click();
  await expect(page).toHaveURL(/#\/trips/);
  await page.keyboard.press('Escape');
  await expect(page.locator('.tour')).toHaveCount(0);
});

// Noah 19.10 «2a»: one card per page. On Aktiv the Einstieg lives in the card «Was hier steht»: the offer of
// the small tour, its three things, what to expect and the «Did you know» with its source; the tip line stays.
test('Einstieg in the card on top of Active; a page with only the Einstieg: × and the Handbook bring it back', async ({ page }) => {
  await page.goto('./#/flow');
  // «Alles finden 2» (Noah 22.10.2026 «3a», changed on purpose): the card «Was hier steht» is behind «?» at the top
  const help = await openHelp(page);
  const card = help.locator('[data-hint="aktiv"][data-intro-in="aktiv"]');
  await expect(card.locator('[data-intro-things="aktiv"]')).toContainText(T(INTROS.aktiv.things[0].title));
  await expect(card).toContainText(T('What to expect:'));
  await expect(card.locator('[data-fact]')).toContainText(T('Source: {source}', { source: '' }).trim());
  await expect(card.locator('[data-offer]')).toBeVisible(); // first visit: the small tour is offered
  await card.getByRole('button', { name: T('No thanks') }).click();
  await expect(card.locator('[data-offer]')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-intro="aktiv"]')).toHaveCount(0); // no second card
  // «Aktiv neu» (Noah 22.10.2026): the tip of the day moved to Auswerten, one tip line there
  await expect(page.locator('main [data-tip]')).toHaveCount(0);
  await page.goto('./#/auswerten');
  await expect(page.locator('main [data-tip]')).toHaveCount(1);
  // Goals has no card «Was hier steht»: its Einstieg stands in the «?» window, never as a card on the page («Hilfe und Inhalt zuerst», Noah 01.12.2026 «1-5a»)
  await page.goto('./#/flow/goals');
  const goalsHelp = await openHelp(page);
  await expect(goalsHelp.locator('[data-intro-sheet="goals"] [data-intro-things="goals"]')).toContainText(T(INTROS.goals.things[0].title));
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-intro="goals"]')).toHaveCount(0);
  // «Einführungen wieder zeigen» is gone with the card
  await page.goto('./#/me/handbook');
  await expect(page.getByRole('button', { name: /Einstiege oben auf den Orten wieder zeigen/ })).toHaveCount(0);
});

test('The small tour of Trips from the Einstieg', async ({ page }) => {
  await page.goto('./#/trips');
  // the Einstieg is behind «?»; there the small tour is offered
  const help = await openHelp(page);
  await help.locator('[data-offer]').getByRole('button', { name: T('Start ›|tour') }).click();
  await expect(page.locator('.tour')).toHaveAttribute('data-tour', 'touren');
  await expect(page.locator('#tour-h')).toHaveText(T(TOURS.touren[0].title));
  for (let i = 1; i < TOURS.touren.length; i++) {
    await page.locator('.tcard .btn.hi').click();
    await expect(page.locator('#tour-h')).toHaveText(T(TOURS.touren[i].title));
  }
  await expect(page.locator('.tcard .btn.hi')).toHaveText(T('Done ›|tour'));
  await page.locator('.tcard .btn.hi').click();
  await expect(page.locator('.tour')).toHaveCount(0);
  // the offer comes once
  await page.goto('./#/flow');
  await page.goto('./#/trips');
  await expect((await openHelp(page)).locator('[data-offer]')).toHaveCount(0);
});

// Noah «4a»: Bikes and the pages below the places get the same Einstieg; Bikes has its small tour.
test('The small tour of Bikes, and the Einstieg on the pages below the places', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./#/bikes');
  // Velos aufräumen (23.11.2026, changed on purpose): like Active, the Einstieg of Bikes is in the card behind «?» (no second line on the page)
  const help = await openHelp(page);
  const intro = help.locator('[data-hint="velos"][data-intro-in="velos"]');
  await expect(intro).toContainText(T('Here are your bikes, each with its bags, km and care.'));
  await expect(page.locator('[data-intro="velos"]')).toHaveCount(0);
  await intro.locator('[data-offer]').getByRole('button', { name: T('Start ›|tour') }).click();
  await expect(page.locator('.tour')).toHaveAttribute('data-tour', 'velos');
  for (let i = 1; i < TOURS.velos.length; i++) {
    await page.locator('.tcard .btn.hi').click();
    await expect(page.locator('#tour-h')).toHaveText(T(TOURS.velos[i].title));
  }
  await page.locator('.tcard .btn.hi').click();
  await expect(page.locator('.tour')).toHaveCount(0);
  // a page below a place: «This is …», no tour of its own, a «Did you know» with its source, all behind «?»
  for (const [hash, place] of [
    ['#/flow/goals', 'goals'],
    ['#/flow/rest', 'rest'],
  ]) {
    await page.goto(`./${hash}`);
    const box = (await openHelp(page)).locator(`[data-intro-sheet="${place}"]`);
    await expect(box, place).toContainText(T(INTROS[place].title));
    await expect(box.locator('[data-offer]'), place).toHaveCount(0);
    await expect(box.locator('[data-fact]'), place).toContainText(T('Source: {source}', { source: '' }).trim());
    await page.keyboard.press('Escape');
    await expect(page.locator(`[data-intro="${place}"]`), place).toHaveCount(0);
  }
  // Noah 19.10 «2a»: where the page has the card «Was hier steht» the Einstieg lives in it (no tour of its own)
  for (const [hash, key, place] of [
    ['#/debrief', 'debrief', 'debrief'],
    ['#/wardrobe', 'wardrobe', 'wardrobe'],
    ['#/bikes?tab=shop', 'workshop', 'workshop'],
    // since E the card «Was hier steht» is also on Templates (Ausstattung needs a bike, this test has none)
    ['#/pack/templates', 'templates', 'templates'],
  ]) {
    await page.goto(`./${hash}`);
    const help = await openHelp(page);
    const card = help.locator(`[data-hint="${key}"][data-intro-in="${place}"]`);
    await expect(card.locator(`[data-intro-things="${place}"]`), place).toContainText(T(INTROS[place].things[0].title));
    await expect(card.locator('[data-offer]'), place).toHaveCount(0);
    await expect(page.locator('main [data-tip]'), place).toHaveCount(1);
    // the «Did you know» never repeats the tip of the day (factOfDay skips it): on a day when the tip of the day
    // is the page's only fact with a source (Kleiderschrank has one), the card has no fact and the tip line shows it
    const tipId = await page.locator('main [data-tip]').getAttribute('data-tip');
    if (await card.locator('[data-fact]').count()) await expect(card.locator('[data-fact]'), place).toContainText(T('Source: {source}', { source: '' }).trim());
    else expect(tipId, `${place}: no fact only when the tip of the day is the fact`).toMatch(/^know-/);
    await page.keyboard.press('Escape');
    await expect(page.locator(`[data-intro="${place}"]`), place).toHaveCount(0);
    await expect(page.locator('main [data-tip]'), place).toHaveCount(1);
  }
  // Care and the wishlist: the Einstieg is behind «?» too (what is due / the list stands first)
  for (const [hash, place] of [
    ['#/bikes?tab=care', 'pflege'],
    ['#/gear?view=wish', 'einkauf'],
  ]) {
    await page.goto(`./${hash}`);
    await expect((await openHelp(page)).locator(`[data-intro-things="${place}"]`), place).toContainText(T(INTROS[place].things[0].title));
    await page.keyboard.press('Escape');
    await expect(page.locator(`[data-intro="${place}"]`), place).toHaveCount(0);
  }
  // Meditation: the Einstieg lives in the card «Was hier steht» (no round «i» in the head any more)
  await page.goto('./#/flow/act/meditation');
  await expect((await openHelp(page)).locator('[data-hint="meditation"] [data-intro-things="meditation"]')).toContainText(T(INTROS.meditation.things[0].title));
  await expect(page.locator('[data-intro="meditation"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
