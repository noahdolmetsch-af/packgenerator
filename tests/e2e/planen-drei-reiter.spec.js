// «Ganze App neu denken» Schritt 11 (Noah 18.11.2026 «1a 2a 3b 4b 5b»): Planen has three tabs, Woche, Notizen and Alltag (V4a, 21.11.2026: «Woche» has Training as its second tab, so four); the old pages
// are chips under them and keep their addresses. Fictional data (home0460-fixture.js), German UI, nothing leaves the preview.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';
import { TABS, TAB_LINK } from './placetab.js';

const noSideScroll = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);

test('Planen: three tabs, the other pages as chips, every address still opens its page', async ({ page, context }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const T = await openHome(page, context, info);
  await page.goto('./#/week');
  const tabs = page.locator(TABS).first();
  await expect(tabs.locator(TAB_LINK)).toHaveCount(4); // V4a: Woche, Training, Notizen, Alltag
  for (const href of ['#/week', '#/flow/training', '#/inbox', '#/me/alltag']) await expect(tabs.locator(`a[href="${href}"]:not([data-side-sub])`)).toHaveCount(1);
  // no «Alle n» window any more: nothing is hidden behind it
  await expect(page.locator('nav.ptabs .pmore')).toHaveCount(0);
  const chips = page.locator('nav.psubs, .side li:has(> [data-side-subs])');
  await expect(chips.locator('a[data-sub]')).toHaveCount(3); // Woche: Woche, Mein Tag, Termine (Mein Tag since 23.11.2026)
  await expect(chips.locator('a[data-sub="week"]')).toHaveAttribute('aria-current', 'page');
  await page.screenshot({ path: info.outputPath('planen-woche.png') });

  await tabs.locator('a[href="#/inbox"]').click();
  await expect(chips.locator('a[data-sub]')).toHaveCount(4); // Notizen: Eingang, Notizen, Merken, Tagebuch (Mail is a line in the Inbox since 01.12.2026)
  await expect(chips.locator('a[data-sub="inbox"]')).toHaveAttribute('aria-current', 'page');
  await chips.locator('a[data-sub="notes"]').click();
  await expect(page).toHaveURL(/#\/notes$/);
  await expect(tabs.locator('a[aria-current]:not([data-side-sub])').first()).toContainText(/Notes|Notizen/); // the tab «Notizen» stays lit on its other chip
  await expect(chips.locator('a[data-sub="notes"]')).toHaveAttribute('aria-current', 'page');
  await page.screenshot({ path: info.outputPath('planen-notizen.png') });
  await noSideScroll(page);

  // every old page opens at its old address and lights its tab and its chip
  for (const [hash, tab, sub] of [['#/me/agenda', '#/week', 'agenda'], ['#/calendar', '#/inbox', 'remember'], ['#/tagebuch', '#/inbox', 'tagebuch'], ['#/me/mail', '#/inbox', 'inbox'], ['#/me/frei', '#/me/alltag', 'frei'], ['#/me/compass', '#/me/alltag', 'compass'], ['#/me/links', '#/me/alltag', 'links']]) {
    await page.goto(`./${hash}`);
    if (hash === '#/me/mail') {
      // Mail is a line in the Inbox now, a page BELOW the chip «Eingang»: the tab «Notizen» stays lit, and the page says where it lies with the path line
      // above its title (the row of chips gives way to it since «Menü klarer», decisions/menue-namen-weg.md; it drops a moment after the page has come)
      await expect(tabs.locator('a[aria-current]:not([data-side-sub])').first(), hash).toContainText(/Notes|Notizen/);
      await expect(page.locator('main nav[data-pfadzeile] a[href="#/inbox"]'), hash).toBeVisible();
      continue;
    }
    await expect(tabs.locator(`a[href="${tab}"]:not([data-side-sub])`), hash).toHaveAttribute('aria-current', /page|true/);
    await expect(chips.locator(`a[data-sub="${sub}"]`), hash).toHaveAttribute('aria-current', 'page');
  }
  void T;
  expect(errors).toEqual([]);
});
