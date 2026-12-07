// «Navigation schlanker» (Noah 24.11.2026 «was ja», Entwurf freigegeben 25.11.2026): a page names its place, tab and page ONCE.
// The path line stays away where the bar/sidebar, the tabs and the chips say it; the sidebar names the page under the lit tab;
// the «i» of the tab stands at the end of the chips. Fictional data (an empty app), German.
import { test, expect } from './clock.js';
import { ready } from './settle.js';

async function open(page, context, hash) {
  await context.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await context.addInitScript(() => {
    localStorage.setItem('lang', 'de');
    if (!localStorage.getItem('whatsnew.seen')) localStorage.setItem('whatsnew.seen', '9.9.9');
  });
  await page.goto(`./${hash}`);
  await ready(page);
}

test('Mein Tag: no path line, the chip is lit and the «i» stands with the chips', async ({ page, context }, info) => {
  await open(page, context, '#/day');
  await expect(page.locator('nav.psubs a[data-sub="day"], .side .tabs a[data-sub="day"]')).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('[data-pathline]')).toHaveCount(0);
  // «Eine Ebene» (Noah 06.12.2026 «1a»): on a computer the pages of «Woche» stand nested in the sidebar, there is no chip row; the «i» of the tab then stands
  // alone in the small line above the title (PR 2166, pictures approved by Noah 07.12.2026, no path in it); the phone keeps the «i» at the end of the chips
  if (info.project.name === 'phone') {
    await expect(page.locator('nav.psubs [data-info-open="tab.week"]')).toBeVisible();
    await expect(page.locator('[data-pathrow]')).toHaveCount(0);
  } else {
    await expect(page.locator('nav.psubs')).toHaveCount(0);
    await expect(page.locator('[data-pathrow] [data-info-open="tab.week"]')).toBeVisible();
    await expect(page.locator('[data-pathrow] [data-pathline]')).toHaveCount(0);
  }
});

// Noah «1-5a» 05.12.2026 (Design-Potenzial, Frage 2 «a», docs/decisions/kopf-eine-ebene.md): this test said the opposite since 25.11.2026
// («a page with a title of its own keeps the path line»). A tab or chip page has no path line any more, whatever its title says.
test('a tab page with a title of its own (Woche › Diese Woche) has no path line, the tabs say where you are', async ({ page, context }) => {
  await open(page, context, '#/week');
  await expect(page.locator('h1').first()).toHaveText('Diese Woche');
  await expect(page.locator('main nav[data-pfadzeile], [data-pathline]')).toHaveCount(0);
});

test('on a computer the sidebar names «Mein Tag» under «Woche»', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'desktop', 'the sidebar stands on a computer only');
  await open(page, context, '#/day');
  const side = page.locator('.side .tabs');
  // «Eine Ebene» (Noah 06.12.2026 «1a»): all pages of the lit tab stand nested under it, «Mein Tag» is the lit one
  await expect(side.locator('[data-side-sub]')).toHaveText(['Mein Tag', 'Termine']);
  await expect(side.locator('[data-side-sub][data-sub="day"]')).toHaveAttribute('aria-current', 'page');
  // «Woche» itself is not lit while you are on «Mein Tag»
  await expect(side.locator('a[href="#/week"]')).not.toHaveAttribute('aria-current', 'page');
  await page.goto('./#/week');
  await ready(page);
  await expect(side.locator('[data-side-sub][aria-current="page"]')).toHaveCount(0);
  await expect(side.locator('a[href="#/week"]').first()).toHaveAttribute('aria-current', 'page');
});
