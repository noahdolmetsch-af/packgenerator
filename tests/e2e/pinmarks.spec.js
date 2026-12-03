// «Quick Links» Schritt 2 (Noah 28.10.2026 «1a 2a», Idee 19): the pin on the cards, pinning into Quick Links
// and back (the first note says what the pin does), the switch in Quick Links.
import { test, expect } from './clock.js';
import { openHome } from './home0460-fixture.js';

test('pins on the cards: pin, unpin, switch off', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  // «Favoriten» (Noah 27.11.2026 «1-5a»): a bare link or button is a chip and gets no star, so Today (all chips) shows none once it stands;
  // the test pins on Notes, whose card keeps its star. Before, it grabbed the first star Today showed while it was still drawing.
  await page.goto('./#/notes');
  const id = 'f.notes';
  const mark = page.locator(`[data-pinmark="${id}"]`);
  await expect(mark).toBeVisible({ timeout: 10_000 });

  // pin the card: the star turns on, Quick Links has it in the first group
  if ((await mark.getAttribute('aria-pressed')) === 'true') await mark.click(); // a suggested pin already: take it out first
  await expect(mark).toHaveAttribute('aria-pressed', 'false');
  await mark.click();
  await expect(mark).toHaveAttribute('aria-pressed', 'true');
  const name = await mark.getAttribute('data-pinname');
  await expect(page.getByText(T('«{name}» is in your Quick Links. A tap there brings you right back here.', { name }))).toBeVisible();
  await page.goto('./#/quick');
  await expect(page.locator(`[data-quick-group="s1"] [data-quick-pin="${id}"]`)).toBeVisible();
  await expect(page.locator('[data-pinmark]')).toHaveCount(0); // no pins on the pins page

  // switch them off: the card shows none (wait until the switch is stored, then for the page itself)
  await page.locator('[data-quick-marks] input').uncheck();
  await expect
    .poll(() => page.evaluate(() => new Promise((ok) => {
      const r = indexedDB.open('pack-generator');
      r.onsuccess = () => {
        const g = r.result.transaction('settings').objectStore('settings').get('quickLinks.marks');
        g.onsuccess = () => (r.result.close(), ok(g.result?.value));
      };
    })))
    .toBe(false);
  await page.goto('./#/notes');
  await expect(page.locator('main h1')).toBeVisible();
  await expect(page.locator('[data-pinmark]')).toHaveCount(0);
});

// «Quick Links» Schritt 3 (Noah «5a», «18a»): a pin goes to its card and lights it up; a view keeps its address
test('Quick Links: a pin lights up its card; a view is pinned at the page title', async ({ page, context }, info) => {
  await openHome(page, context, info);
  await page.goto('./#/quick');
  await page.locator('[data-quick-pin="f.heatmap"] .ql-a').click();
  await expect(page).toHaveURL(/#\/heatmap/);
  await expect(page.locator('[data-spot-on="f.heatmap"]')).toBeVisible({ timeout: 8000 });

  await page.goto('./#/trips');
  // the mark of the page we came from (Heatmap) still stands for a moment: wait for the one of Trips itself
  const view = page.locator('[data-pinview^="#/trips"]');
  await expect(view).toBeVisible({ timeout: 10_000 });
  const href = await view.getAttribute('data-pinview');
  await view.click();
  await expect(view).toHaveAttribute('aria-pressed', 'true');
  await page.goto('./#/quick');
  await page.locator(`[data-quick-view="${href}"] .ql-a`).click();
  await expect(page).toHaveURL(new RegExp(href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$'));
});

// «Quick Links» Schritt 4 (Noah «6a 7a», «20»): opened lately, a suggestion to pin, a pin to tidy up
test('Quick Links: opened lately, suggest pinning, tidy up after 30 days', async ({ page, context }, info) => {
  const T = await openHome(page, context, info);
  const kind = info.project.name === 'phone' ? 'phone' : 'computer';
  // a page opened now shows under «Opened lately»
  await page.goto('./#/trips');
  await expect(page.locator('main h1')).toBeVisible();
  await page.waitForTimeout(2000); // the title counts once it stands still
  await page.goto('./#/quick');
  await expect(page.locator('[data-quick-recent] li').first()).toContainText(T('Trips|place'));

  // a page opened on three days (fictional record) is suggested; the pins started 40 days ago
  const today = await page.evaluate(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; });
  const minus = (n) => { const [y, m, d] = today.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d - n)).toISOString().slice(0, 10); };
  await page.evaluate(({ key, value }) => new Promise((ok, no) => {
    const r = indexedDB.open('pack-generator');
    r.onsuccess = () => { const tx = r.result.transaction('settings', 'readwrite'); tx.objectStore('settings').put({ key, value }); tx.oncomplete = () => (r.result.close(), ok()); tx.onerror = no; };
  }), { key: `quickLinks.used.${kind}`, value: { start: minus(40), recent: [{ href: '#/calendar', title: 'test_data_gtp_ Kalender', at: today }], days: { '#/calendar': [minus(6), minus(3), today] }, used: {}, no: {}, keep: {} } });
  await page.reload();
  const tip = page.locator('[data-quick-suggest="#/calendar"]');
  await expect(tip).toContainText('test_data_gtp_ Kalender');
  await tip.getByRole('button', { name: T('Pin|quick') }).click();
  await expect(page.locator('[data-quick-view="#/calendar"]')).toHaveCount(1);
  await expect(tip).toHaveCount(0);

  const stale = page.locator('[data-quick-stale]');
  await expect(stale).toBeVisible();
  const first = await stale.getAttribute('data-quick-stale');
  await stale.getByRole('button', { name: T('Keep|quick') }).click();
  await expect(page.locator(`[data-quick-stale="${first}"]`)).toHaveCount(0);
});

// UX test 08.11.2026, finding D1: a pin never lies on a letter or on something to tap (it lay on the last crumb of
// the breadcrumb and on «+ Setup photo»); a page with no free place for a pin simply shows none.
test('pins never cover text or something to tap', async ({ page, context }, info) => {
  await openHome(page, context, info);
  const pages = ['#/bikes?tab=care&view=import', '#/bikes?tab=shop', '#/bikes?tab=rig&view=bags', '#/bikes?tab=care&view=spick', '#/notes', '#/tagebuch', '#/trips'];
  let seen = 0;
  for (const p of pages) {
    await page.goto('./' + p);
    await expect(page.locator('main h1').first()).toBeVisible();
    await page.waitForTimeout(1500);
    const hits = await page.evaluate(() => {
      const out = [];
      for (const pin of document.querySelectorAll('[data-pinmarks] .pm-dot')) {
        const r = pin.getBoundingClientRect();
        const covers = (q) => Math.min(q.right, r.right) - Math.max(q.left, r.left) > 2 && Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top) > 2;
        const main = document.querySelector('main');
        const w = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
        for (let n = w.nextNode(); n; n = w.nextNode()) {
          if (!n.nodeValue.trim() || !n.parentElement.getClientRects().length) continue;
          const range = document.createRange();
          range.selectNodeContents(n);
          for (const q of range.getClientRects()) if (q.width > 1 && covers(q)) out.push('text: ' + n.nodeValue.trim().slice(0, 30));
        }
        for (const e of main.querySelectorAll('button, a, input, select, textarea, summary, [role=button], [role=tab]')) {
          if (e.getClientRects().length && covers(e.getBoundingClientRect())) out.push('tap: ' + (e.innerText || e.tagName).slice(0, 30));
        }
      }
      return [document.querySelectorAll('[data-pinmarks] .pm').length, out];
    });
    seen += hits[0];
    expect(hits[1], p).toEqual([]);
  }
  expect(seen).toBeGreaterThan(0);
});
