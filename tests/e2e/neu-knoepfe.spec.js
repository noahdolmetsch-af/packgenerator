// Bereich: Sprache, Wissen und Neuigkeiten
// «Knöpfe in Was ist neu» (Noah 19.12.2026 «Button funktioniert nicht. Bitte alle release notes buttons prüfen»): «Ausprobieren» on the card
// of the newest update and «Zeig mir» in the update window exist only when the update has a place to lead to (know/newsgo.js tryOf), and
// every one of them really leads there. Before, a card whose points all had `go: null` showed a button that did nothing.
// Fictional data only (gesamttest fixture).
import { test, expect } from './clock.js';
import { start } from './gesamttest/lib.js';
import { settle } from './settle.js';
import { WHATS_NEW, DE_OLDER } from '../../src/lib/whatsnew-full.js';
import { GO } from '../../src/lib/know/newsgo-map.js';

// the specs cannot load know/newsgo.js (it reads the catalogue, which needs the Svelte runtime): the same rule in short
const goOf = (p) => (Object.hasOwn(p, 'go') ? p.go : Object.hasOwn(GO, p.text) ? GO[p.text] : p.href || p.action ? { href: p.href ?? null } : null);
const rowsOf = (e) => [...(e.points ?? []), ...(e.small ?? [])].map((p) => ({ p, g: goOf(p) })).filter((x) => x.g);
const tryOf = (e) => {
  const rows = rowsOf(e);
  return rows.find((x) => typeof x.g === 'string' || x.g.steps?.length || x.g.where) ?? rows[0] ?? null;
};
const hrefOf = (g) => (g && typeof g === 'object' ? g.href ?? null : null);

const FROM = WHATS_NEW[Math.min(4, WHATS_NEW.length - 1)].version; // the 4 newest updates are «new»
const CURRENT = WHATS_NEW[0].version;

async function seed(page, hash) {
  await page.goto('./#/');
  await page.evaluate(
    ([from, current]) => {
      localStorage.setItem('wasneu.update', JSON.stringify({ v: current, from, at: new Date().toISOString().slice(0, 10) }));
      localStorage.setItem('whatsnew.seen', current);
      localStorage.removeItem('wasneu.results');
      localStorage.removeItem('wasneu.mute');
      localStorage.removeItem('wasneu.later');
    },
    [FROM, CURRENT],
  );
  await page.goto(`./${hash}`);
  await page.reload();
  await page.locator('main').first().waitFor({ timeout: 10_000 });
  await settle(page);
}

test('the card of the newest update shows Try it only with a place, and the button leads there', async ({ page, context }, info) => {
  await start(page, context, info);
  await seed(page, '#/me/news');
  await page.evaluate(([c]) => localStorage.setItem('wasneu.mute', c), [CURRENT]);
  await page.reload();
  await settle(page);
  const row = tryOf(WHATS_NEW[0]);
  const btn = page.locator('.wn-top [data-news-try]');
  if (!row) {
    await expect(btn).toHaveCount(0);
    return;
  }
  await expect(btn).toBeVisible();
  const before = await page.evaluate(() => location.hash);
  await btn.click();
  await settle(page);
  const target = hrefOf(row.g);
  const hash = await page.evaluate(() => location.hash);
  // the button moved the app: to the page of the line, or (when that is this page) a line «New here: …» shows
  if (target && target !== before) expect(hash).toBe(target);
  else await expect(page.locator('.spot-note')).toBeVisible({ timeout: 5000 });
});

test('Show me in the update window shows only for updates with a place', async ({ page, context }, info) => {
  await start(page, context, info);
  await seed(page, '#/trips');
  const win = page.locator('dialog[open] [data-update-window]');
  await expect(win).toBeVisible({ timeout: 15_000 });
  const items = win.locator('[data-news-item]');
  const n = await items.count();
  for (let i = 0; i < n; i++) {
    const it = items.nth(i);
    const version = await it.getAttribute('data-news-item');
    const entry = WHATS_NEW.find((e) => e.version === version);
    await expect(it.locator('[data-test-show]')).toHaveCount(tryOf(entry) ? 1 : 0);
  }
});

// Noah 19.12.2026 «Zu jedem release note den richtigen link»: an older update whose line leads only to a page opens that page and says
// what is new there («New here: …»); the update is found by its title in the list of all versions.
test('a line of an older update opens its page and says New here', async ({ page, context }, info) => {
  await start(page, context, info);
  const exactOf = (g) => typeof g === 'string' || g?.steps?.length || g?.where;
  const entry = WHATS_NEW.slice(1).find((e) => e.id && e.points.length && (() => { const r = tryOf(e); return r && !exactOf(r.g) && typeof r.g === 'object' && r.g.href; })());
  expect(entry, 'an update with a page-only target').toBeTruthy();
  const row = tryOf(entry);
  await page.evaluate(([c]) => localStorage.setItem('wasneu.mute', c), [CURRENT]);
  await page.goto('./#/me/news');
  await page.reload();
  await settle(page);
  await page.locator('.wn-vfind input').fill(entry.title);
  await page.locator(`[data-row="${entry.version}"]`).click();
  const line = page.locator(`.wn-vopen a.vn-row`).filter({ hasText: /\S/ }).first();
  await expect(line).toBeVisible();
  const first = rowsOf(entry)[0];
  await line.click();
  await settle(page);
  await expect(page.locator('.spot-note')).toBeVisible({ timeout: 5000 });
  if (first && typeof first.g === 'object' && first.g.href && first.g.href !== '#/me/news') expect(await page.evaluate(() => location.hash)).toContain(first.g.href.replace(/\?.*$/, ''));
  expect(row).toBeTruthy();
});

// Noah 19.12.2026 «a» (die genaue Stelle für die Oktober-Neuigkeiten): a line of a hand-numbered update (0.1 to 0.234) with a place line
// opens its page and says, in German, where the new thing is (the test step written for it at the time, know/newsgo-map.js)
test('a line of an October update says in German where the new thing is', async ({ page, context }, info) => {
  await start(page, context, info);
  let entry = null;
  let line = null;
  for (const e of WHATS_NEW.filter((x) => !x.id)) {
    line = [...e.points, ...(e.small ?? [])].find((p) => GO[p.text]?.where && DE_OLDER[GO[p.text].where] && DE_OLDER[p.text]);
    if (line) { entry = e; break; }
  }
  expect(entry, 'an October update with a place line').toBeTruthy();
  const g = GO[line.text];
  await page.evaluate(([c]) => localStorage.setItem('wasneu.mute', c), [CURRENT]);
  await page.goto('./#/me/news');
  await page.reload();
  await settle(page);
  await page.locator('.wn-vfind input').fill(entry.version);
  await page.locator(`[data-row="${entry.version}"]`).first().click();
  await page.locator('.wn-vopen').getByRole('link', { name: DE_OLDER[line.text], exact: false }).first().click();
  await expect(page.locator('[data-spot-note]').first()).toContainText(DE_OLDER[g.where].slice(0, 40), { timeout: 5000 });
  expect(await page.evaluate(() => location.hash)).toContain(g.href.replace(/\?.*$/, ''));
});
