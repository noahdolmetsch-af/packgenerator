// Einzelideen «Ich» (996 Ideen, Noah 25.10.2026): 30 a tour ended early goes on at its step; 31 a shortcut tip
// after a few mouse clicks in the sidebar; 36 suggestions off by kind (Ich › Ruhig › Ausgeblendet und aus). Empty app, German UI.
import { test, expect } from './clock.js';
import DE from '../../src/lib/i18n/de/index.js';
import { TOURS, TOUR_NAMES, stepCount } from '../../src/lib/tour.js';
import { SUGGEST_KINDS } from '../../src/lib/clear/suggest.js';
import { HINT_AT } from '../../src/lib/nav/keyhint.js';

const T = (en, vars) => {
  const text = DE[en] ?? en.replace(/\|[a-z]+$/, '');
  return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
};

test.beforeEach(async ({ context }) => {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem('lang', 'de'));
});

test('30: a tour ended at step 3 offers «Weiter bei Schritt 3» and goes on there', async ({ page }) => {
  await page.goto('./');
  await page.goto('./#/me/handbook');
  await page.locator('.hb-tsmall .lk', { hasText: T(TOUR_NAMES.app) }).click();
  await page.getByRole('dialog', { name: T('Tour of the app') }).locator('[data-choice="own"]').click();
  for (let i = 1; i <= 2; i++) {
    await page.locator('.tcard .btn.hi').click();
    await expect(page.locator('.tour')).toHaveAttribute('data-step', String(i));
  }
  await page.getByRole('button', { name: T('End tour') }).click();
  await expect(page.locator('.tour')).toHaveCount(0);
  await page.goto('./#/');
  await page.goto('./#/me/handbook');
  await page.locator('.hb-tsmall .lk', { hasText: T(TOUR_NAMES.app) }).click();
  const ask = page.getByRole('dialog', { name: T('Tour of the app') });
  const resume = ask.locator('[data-choice="resume"]');
  await expect(resume).toContainText(T('Go on at step {n}', { n: 3 }));
  await resume.click();
  await expect(page.locator('.tour')).toHaveAttribute('data-step', '2');
  await expect(page.locator('#tour-h')).toHaveText(T(TOURS.app[2].title));
  await expect(page.locator('.tcard')).toContainText(T('Step {n} of {of}', { n: 3, of: stepCount('app') }));
});

test('31: after a few mouse clicks on a place the sidebar shows its shortcut once', async ({ page, isMobile }) => {
  test.skip(!!isMobile, 'the sidebar and shortcuts are for a computer');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('./#/');
  const trips = page.locator('nav.places li[data-place="trips"] > a');
  const home = page.locator('nav.places li[data-place="today"] > a');
  for (let i = 0; i < HINT_AT; i++) {
    await trips.click();
    await expect(page).toHaveURL(/#\/trips/);
    if (i < HINT_AT - 1) await home.click();
  }
  const hint = page.locator('[data-key-hint="t"]');
  await expect(hint).toBeVisible();
  await expect(hint).toContainText(T('Faster with the keyboard:'));
  await hint.getByRole('button', { name: T('No more shortcut tips') }).click();
  await expect(page.locator('[data-key-hint]')).toHaveCount(0);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('keys.hint')).off)).toBe(true);
});

test('36: the kinds of suggestions switch on «Ausgeblendet und aus»; Darstellung points there (Noah 27.10.2026 «2b»)', async ({ page }) => {
  await page.goto('./#/me/look');
  const box = page.locator('[data-suggest-areas]');
  for (const a of SUGGEST_KINDS) await expect(box.locator(`[data-suggest="${a.key}"]`)).toHaveCount(0);
  await box.locator('[data-suggest-kinds-link]').getByRole('link').click();
  await expect(page).toHaveURL(/#\/me\/ruhig\/aus/);
  const kinds = page.locator('[data-aus="kinds"]');
  for (const a of SUGGEST_KINDS) await expect(kinds).toContainText(T(a.label));
  const sw = kinds.locator('[data-suggest-kind="impulse"]');
  await expect(sw).toBeChecked();
  await sw.uncheck();
  await expect(sw).not.toBeChecked();
  // the switch is saved in the database; after a reload it stays off
  // (wait until the record is written before the first reload: a reload that cuts the write off leaves the switch on for every later reload, 46 s lost once)
  await expect
    .poll(() => page.evaluate(() => new Promise((ok) => {
      const r = indexedDB.open('pack-generator');
      r.onsuccess = () => {
        const db = r.result;
        const q = db.transaction('settings').objectStore('settings').get('suggestOff');
        q.onsuccess = () => { db.close(); ok(q.result?.value ?? []); };
      };
    })))
    .toContain('impulse');
  // (the page gets its time to open after each reload: a reload every 2 s cut the opening off again and again on a busy machine)
  await expect(async () => {
    await page.reload();
    const again = page.locator('[data-aus="kinds"] [data-suggest-kind="impulse"]');
    await expect(again).toBeVisible({ timeout: 12_000 });
    await expect(again).not.toBeChecked({ timeout: 1000 });
  }).toPass({ timeout: 45_000 });
});

// Einzelideen 28, 33, 35 (Noah 26.10.2026 «1a 2a 3a 4a 5a»)
test('33: a kind switched off shows under «Everything hidden» and comes back with «Show again»', async ({ page }) => {
  await page.goto('./#/me/ruhig/aus');
  // since 13.12.2026 (Navigationstest, Vorschlag 5) the old address opens the one page «Ruhig und persönlich» with the row «Hidden and switched off» open
  await expect(page.locator('[data-ruhig-row="aus"] a[data-sub]')).toContainText(T('Hidden and switched off'));
  await expect(page.locator('[data-ruhig-row="aus"]')).toHaveAttribute('data-open', 'true');
  const all = page.locator('[data-aus="all"]');
  await expect(page.getByText(T('Nothing hidden right now'))).toBeVisible();
  await page.locator('[data-aus="kinds"] [data-suggest-kind="buy"]').uncheck();
  const row = all.locator('[data-aus-row="suggest:buy"]');
  await expect(row).toContainText(T('Ideas to buy'));
  await row.getByRole('button', { name: T('Show again') }).click();
  await expect(row).toHaveCount(0);
  await expect(page.locator('[data-aus="kinds"] [data-suggest-kind="buy"]')).toBeChecked();
});

test('35: Connections names what depends on each connection', async ({ page }) => {
  await page.goto('./#/me/connections');
  await expect(page.getByRole('heading', { name: T('What depends on it') })).toBeVisible();
});

test('28: before Google opens, the app says what happens; «Cancel» goes back', async ({ page }) => {
  await page.goto('./#/me/data');
  await page.evaluate(() => localStorage.setItem('pg.showGoogle', '1')); // the Google button is hidden since 01.11.2026; this key shows it
  await page.reload();
  await page.locator('[data-two="yes"]').click();
  await page.locator('[data-sync-google]').first().click();
  const box = page.locator('[data-sync-before]');
  await expect(box).toBeVisible();
  await expect(box).toContainText(T('Before you sign in'));
  await expect(box.getByRole('button', { name: T('Go on to Google') })).toBeVisible();
  await box.getByRole('button', { name: T('Cancel') }).click();
  await expect(box).toHaveCount(0);
});
