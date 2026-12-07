// Bereich: Suche und Finden
// «Navigation verbessern» 5 (Noah «1-5a» 07.12.2026, docs/decisions/ich-chips-oben.md): on a long page (Heute, Velos, the tour page)
// a button «Abschnitte» appears after scrolling a screen and a half; it opens a window with the parts of the page, a tap goes to one.
// Fictional data only (home0460-fixture.js); nothing leaves the preview server.
import { test, expect } from './clock.js';
import { openHome, tr } from './home0460-fixture.js';

const T = tr('de');
const host = (page) => page.locator('[data-abschnitte]');
const scrollTo = (page, screens) => page.evaluate((n) => window.scrollTo(0, innerHeight * n), screens);

for (const [name, hash, parts] of [
  ['Heute', './#/', []],
  ['Velos', './#/bikes', ['Your bikes', 'More']],
  ['the tour page', './#/pack', ['Packing list|jump']],
]) {
  test(`Sections button on ${name}: hidden at the top, after scrolling it lists the parts and a tap goes there`, async ({ page, context }, info) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await openHome(page, context, info);
    await page.goto(hash);
    await expect(page.locator('main h1:visible').first()).toBeVisible();
    // nothing stands on top of the page when you arrive
    await expect(host(page)).toHaveCount(0);
    // a page of at least two screens: scroll a screen and a half
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollHeight / innerHeight), { timeout: 20_000 }).toBeGreaterThan(2.2);
    await scrollTo(page, 1.8);
    await expect(host(page)).toBeVisible();
    await expect(host(page)).toHaveText(T('Sections|jump'));
    // the button never leaves the screen and has the tap size
    const box = await host(page).boundingBox();
    const vp = page.viewportSize();
    expect(box.x + box.width).toBeLessThanOrEqual(vp.width);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.height).toBeGreaterThanOrEqual(36);

    await host(page).click();
    const sheet = page.locator('[data-abschnitte-sheet]');
    await expect(sheet).toBeVisible();
    // the main button of the window (the last row) is fully on the screen, nothing is cut off
    const up = sheet.locator('[data-abschnitt="top"]');
    await expect(up).toBeInViewport({ ratio: 1 });
    expect(await sheet.locator('[data-abschnitt]').count()).toBeGreaterThan(2); // at least two parts and «Back to top»
    for (const p of parts) await expect(sheet.getByRole('button', { name: T(p), exact: true })).toBeVisible();
    // a part: the window closes and the page stands at that part
    await sheet.locator('[data-abschnitt]').nth(1).click();
    await expect(sheet).toHaveCount(0);
    // the smooth scroll to the part has come to rest (a part high on the page may take the button away again)
    await page.evaluate(() => new Promise((done) => { let last = -1, still = 0; const frame = () => { if (scrollY === last) { if (++still >= 12) return done(); } else { still = 0; last = scrollY; } requestAnimationFrame(frame); }; frame(); }));
    await scrollTo(page, 1.8);
    // «Back to top»
    await host(page).click();
    await page.locator('[data-abschnitt="top"]').click();
    await expect.poll(() => page.evaluate(() => scrollY), { timeout: 5000 }).toBeLessThan(50);
    await expect(host(page)).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}
