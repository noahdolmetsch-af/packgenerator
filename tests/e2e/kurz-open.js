// 0.163.0 «Handy kurz»: on a phone Trips, Favourites and What is new start short (five rows, closed lines). The specs
// written before it open everything first with openShort(page), so they still see the whole page; on a computer
// only the trip list is cut (20 rows at a time, Tempo 19.10.2026) and it opens that. tests/e2e/handy-kurz.spec.js checks the short state itself.
import { expect } from '@playwright/test';

export async function openShort(page) {
  const hash = await page.evaluate(() => location.hash);
  if (hash.startsWith('#/trips/rides')) {
    // Gesamttest 20.10.2026 B3: Touren › Fahrten, the Strava activities on their own; open the phone's five rows
    await expect(page.locator('section[data-activities], main .empty, main [data-empty]').first()).toBeAttached({ timeout: 15_000 });
    // the stored view (tiles, map, calendar) can arrive a moment after the rows: then the button goes away before the
    // click. Done when it is clicked or gone, so a view switch in between no longer waits for a button that left.
    const b = page.locator('[data-act-phone-more]');
    await expect(async () => {
      if (await b.count()) await b.first().click({ timeout: 2_000 });
      await expect(b).toHaveCount(0, { timeout: 1_000 });
    }).toPass({ timeout: 15_000 });
  } else if (hash.startsWith('#/trips')) {
    // the page is there once the Packmodus (open or as its line) or the empty page shows
    await expect(page.locator('[data-packmode-open], [data-packmode], main .empty, main [data-empty]').first()).toBeAttached({ timeout: 15_000 });
    for (const sel of ['[data-packmode-open]', '[data-trips-extras]']) {
      const b = page.locator(sel);
      if (await b.count()) await b.first().click();
    }
    // the finished trips can come a moment after the Packmodus (CI 26.10.2026, touren-seite-geplant-monat c): wait for their list, so its
    // «Show n more» is there before the loop below looks for it; a page without finished trips goes on after 5 s
    await page.locator('[data-trip-list]').first().waitFor({ state: 'attached', timeout: 5_000 }).catch(() => {});
    // Tempo (19.10.2026 «3a»): the trip list shows 20 rows at a time, on a computer too: open all of them
    for (let i = 0; i < 30 && (await page.locator('[data-pack-phone-more]').count()); i++) await page.locator('[data-pack-phone-more]').first().click();
  }
  if (/^#\/me\/news$/.test(hash)) {
    // the side parts are closed lines on a phone (SL groups); open them all
    await page.locator('main h1').first().waitFor();
    for (const id of ['wn-msg', 'wn-since', 'wn-never', 'wn-test-g', 'wn-plan']) {
      const head = page.locator(`[data-group="${id}"] .ls-gh[aria-expanded="false"]`);
      if (await head.count()) await head.click();
    }
  }
  if (hash.startsWith('#/favorites')) {
    await expect(page.locator('[data-fav-line], li.frow, .favs .empty, .favs [data-empty]').first()).toBeAttached({ timeout: 15_000 });
    for (const sel of ['[data-fav-line]', '[data-fav-more]']) {
      for (let i = 0; i < 30 && (await page.locator(sel).count()); i++) await page.locator(sel).first().click();
    }
  }
}
