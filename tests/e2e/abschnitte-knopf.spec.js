// Bereich: Suche und Finden
// «Navigation verbessern» 5 (Noah «1-5a» 07.12.2026, docs/decisions/ich-chips-oben.md), changed by Noah «d» 08.12.2026 (docs/decisions/abschnitte-zeile.md):
// on a long page (Heute, Velos, the tour page) «Abschnitte» is a calm line right under the head. It does not float: it scrolls away with the content.
// It opens a window with the parts of the page, a tap goes to one.
// Fictional data only (home0460-fixture.js); nothing leaves the preview server.
import { test, expect } from './clock.js';
import { openHome, tr } from './home0460-fixture.js';

const T = tr('de');
const host = (page) => page.locator('[data-abschnitte]');
const scrollTo = (page, screens) => page.evaluate((n) => window.scrollTo(0, innerHeight * n), screens);

for (const [name, hash, parts, firstScreen] of [
  ['Heute', './#/', [], true],
  ['Velos', './#/bikes', ['Your bikes', 'More'], true],
  ['the tour page', './#/pack', ['Packing list|jump'], false], // its head is tall (phases, chips): the line stands right under it, at the edge of the first screen
]) {
  test(`Sections line on ${name}: stands under the head, scrolls away with the page, lists the parts and a tap goes there`, async ({ page, context }, info) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await openHome(page, context, info);
    await page.goto(hash);
    await expect(page.locator('main h1:visible').first()).toBeVisible();
    // the line stands on the first screen, in the flow of the page (not fixed), with the tap size
    await expect(host(page)).toHaveCount(1);
    await expect(host(page)).toBeVisible();
    await expect(host(page)).toHaveText(T('Sections|jump'));
    if (firstScreen) await expect(host(page)).toBeInViewport({ ratio: 1 });
    else expect(await host(page).evaluate((el) => el.getBoundingClientRect().top + scrollY)).toBeLessThan(page.viewportSize().height * 1.3);
    expect(await host(page).evaluate((el) => getComputedStyle(el.parentElement).position)).not.toBe('fixed');
    await host(page).scrollIntoViewIfNeeded();
    const box = await host(page).boundingBox();
    const vp = page.viewportSize();
    expect(box.x + box.width).toBeLessThanOrEqual(vp.width);
    expect(box.height).toBeGreaterThanOrEqual(info.project.name === 'phone' ? 44 : 36);
    // a page of at least two screens: after scrolling a screen and a half the line has gone with the content (it never covers anything)
    await scrollTo(page, 0);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollHeight / innerHeight), { timeout: 20_000 }).toBeGreaterThan(2.2);
    await scrollTo(page, 1.8);
    await expect(host(page)).not.toBeInViewport();

    await scrollTo(page, 0);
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
    // the smooth scroll to the part has come to rest
    await page.evaluate(() => new Promise((done) => { let last = -1, still = 0; const frame = () => { if (scrollY === last) { if (++still >= 12) return done(); } else { still = 0; last = scrollY; } requestAnimationFrame(frame); }; frame(); }));
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(50);
    // «Back to top» (the window is opened from the line, which stands at the top of the page)
    await host(page).dispatchEvent('click');
    await page.locator('[data-abschnitt="top"]').click();
    await expect.poll(() => page.evaluate(() => scrollY), { timeout: 5000 }).toBeLessThan(50);
    expect(errors).toEqual([]);
  });
}
