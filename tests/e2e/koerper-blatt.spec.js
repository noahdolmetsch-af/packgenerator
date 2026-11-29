// «Neuer Schwung» Blatt von unten (Noah 27.10.2026 «a»): «Details» of «Dein Körper heute» opens a sheet with a ring
// per value, this week next to the week before and «Alle Körperwerte»; since Noah «2 a» 29.11.2026 on every screen,
// and a tap on a value opens its curve everywhere.
// Fictional data (home0460-fixture.js; Friday 9 October 2026, 09:00).
import { test, expect } from './clock.js';
import { openHome, homeFixture, day } from './home0460-fixture.js';
import { openRound } from './runde-fixture.js';

const noSideways = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);

// 14 fictional Fitbit days: pulse 50 the week before, 54 this week, today 56
function days() {
  const out = [];
  for (let i = 0; i < 14; i++) out.push({ date: day(-i), restingHr: i === 0 ? 56 : i < 7 ? 54 : 50, azm: i < 7 ? 30 : 20, sleep: { asleepMin: i < 7 ? 450 : 420, efficiency: 90 } });
  return out;
}

async function open(page, context, info) {
  const d = homeFixture();
  d.tables.healthDays = days();
  const T = await openHome(page, context, info, { data: d });
  // 03.11.2026 «Fragen aus deinen Daten» (changed on purpose): today's pulse 56 stands out against the usual 50, so the
  // morning check opens with the pulse question; wait for it, then put it away with «Später» (it would block the page)
  const ab = await openRound(page);
  await expect(ab.locator('[data-q="daten.ruhepuls"]')).toBeVisible();
  await ab.locator('.vd-x').click();
  await expect(ab).toBeHidden();
  return T;
}

test.describe('KB Koerper Blatt', () => {
  test('KB1: «Details» opens a sheet with rings and the week on every screen; a tap on a value opens its curve', async ({ page, context }, info) => {
    const T = await open(page, context, info);
    const body = page.locator('[data-section="body"]');
    await body.locator('[data-body-open]').click();
    const sheet = page.locator('[data-body-sheet]');
    await expect(sheet).toBeVisible();
    await expect(sheet.getByRole('heading', { name: T('Your body today') })).toBeVisible();
    // HRV has a ring too (the banner of Heute, Noah 23.11.2026, changed on purpose: four rings became six, with HRV and steps)
    await expect(sheet.locator('[data-sheet-body]')).toHaveCount(6);
    const pulse = sheet.locator('[data-sheet-body="pulse"]');
    await expect(pulse.locator('b')).toHaveText('56');
    // mean of the last 7 days (54.3, the pulse shown whole) next to the 7 before (50)
    await expect(pulse.locator('[data-sheet-week]')).toHaveText(/54\D+50/);
    // the ring of the pulse is full: today is the highest of the last 4 weeks
    await expect.poll(() => pulse.locator('.fg').evaluate((c) => getComputedStyle(c).strokeDashoffset)).toMatch(/^0(px)?$/);
    // the exact range stands next to the ring, with today's 56 as the highest
    await expect(pulse.locator('[data-sheet-range]')).toContainText(T('4 weeks: {min} to {max}|body').split('{')[0]);
    await expect(pulse.locator('[data-sheet-range]')).toHaveText(/\D56$/);
    await noSideways(page);
    // the main button is fully inside the screen (never cut off, phone and computer)
    const btn = await sheet.locator('[data-sheet-all]').boundingBox();
    const vp = page.viewportSize();
    expect(btn.y + btn.height).toBeLessThanOrEqual(vp.height);
    expect(btn.x + btn.width).toBeLessThanOrEqual(vp.width);
    // «Alle Körperwerte» goes to the page Körperwerte (Noah «2 a» 29.11.2026: it led to Zusammenhänge before)
    await sheet.locator('[data-sheet-all]').click();
    await expect(page).toHaveURL(/#\/flow\/stats\/hr/);
    await expect(sheet).toHaveCount(0);
  });

  test('KB3: a tap on a value opens its curve, on a phone and on a computer alike', async ({ page, context }, info) => {
    await open(page, context, info);
    const body = page.locator('[data-section="body"]');
    await body.locator('[data-body-go="hrv"], [data-body-go="pulse"]').first().click();
    await expect(page).toHaveURL(/#\/flow\/stats\/(hr|hrv)/);
  });

  test('KB2: reduce motion, the rings stand still', async ({ page, context }, info) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, context, info);
    await page.locator('[data-section="body"] [data-body-open]').click();
    const fg = page.locator('[data-body-sheet] [data-sheet-body="pulse"] .fg');
    expect(await fg.evaluate((c) => getComputedStyle(c).animationName)).toBe('none');
  });
});
