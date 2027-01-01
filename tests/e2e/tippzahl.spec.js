// «Versteckte Funktionen» (Noah 03.11.2026 «2a 5a»): the robot starts on Heute and taps links like a person.
// A link you see costs 1 tap, a link inside a closed fold or window («Alle n», the + menu) costs 2. Every
// function's page (HOME in src/lib/know/heimat.js) must be at most MAX_TAPS away, except TAP_GAPS.
import { test, expect, shiftDate, noonToday } from './clock.js';
import { HOME } from '../../src/lib/know/heimat.js';
import { MAX_TAPS, FINDERS, TAP_GAPS, TAP_GAPS_BY_DATA } from '../../src/lib/know/tipps.js';
import { start } from './gesamttest/lib.js';
import { settle } from './settle.js';
import { readFileSync } from 'node:fs';

// «Keine Seite mehr Tipps als heute» (Noah «1-5a» 07.12.2026, docs/decisions/menue-blatt-handy.md): tests/tipps-basis.json holds the taps of every page on 07.12.2026.
// A page that needed 0, 1 or 2 taps may not need more now (a page that gets nearer: write its new number into the file, never a bigger one).
const BASIS = JSON.parse(readFileSync(new URL('../tipps-basis.json', import.meta.url), 'utf8'));

test.use({ cardsOpen: false });
test.setTimeout(900_000);

// 01.01.2027 (red since the year change): the links on Heute change with the day. The short way to «Look back on the bike year» exists only
// in December (SEASON_RULES in src/lib/season.js) and the «impulse of the day» (src/lib/frei.js, impulseOfDay) leads to another
// collection every day. The basis file was counted on Wed 16.12.2026 (the mid-month day the test clock showed in December), so the
// robot counts on that day again, in the page and in the test: the same day gives the same links in every month of the year.
const BASIS_DAY = new Date('2026-12-16T12:00:00Z');

const isFinder = (h) => FINDERS.some((f) => h === f || h.startsWith(f + '?') || h.startsWith(f + '/'));
const split = (h) => { const [p, q = ''] = h.split('?'); return { p: decodeURIComponent(p), q: [...new URLSearchParams(q).entries()] }; };
/** Does the link href lead to the home page target? «:trip» and the like stand for any id. */
function reaches(href, target) {
  const a = split(href), b = split(target);
  const re = new RegExp('^' + b.p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/:(trip|race|note|entry)/g, '[^/?]+') + '$');
  if (!re.test(a.p)) return false;
  const m = new Map(a.q);
  return b.q.every(([k, v]) => m.has(k) && (v === '' || v.startsWith(':') || m.get(k) === v));
}

test('every function is at most 3 taps from Heute', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'phone' && !process.env.TIPPS_DESKTOP, 'counted on the phone, where the bar has the least room (TIPPS_DESKTOP=1 counts the computer too)');
  const offset = noonToday(BASIS_DAY).getTime() - (globalThis.__realDate ?? Date).now();
  globalThis.__pgShift = offset;
  // the fixture's own init scripts (prepare() in gesamttest/lib.js) set the shift again on every load: this one holds it
  await page.addInitScript((o) => Object.defineProperty(globalThis, '__pgShift', { get: () => o, set() {}, configurable: true }), offset);
  await page.addInitScript(shiftDate, offset);
  await start(page, context, info);
  const dist = { '#/': 0 };
  const via = {};
  const done = new Set();
  // shortest first: a page is opened only while a link on it can still be within MAX_TAPS
  for (;;) {
    const next = Object.keys(dist).filter((h) => !done.has(h) && dist[h] < MAX_TAPS && !(isFinder(h) && h !== '#/')).sort((a, b) => dist[a] - dist[b])[0];
    if (!next) break;
    done.add(next);
    await page.goto('./' + next);
    const start0 = Date.now();
    await page.locator('main').first().waitFor();
    await settle(page);
    // a page that still shows its loading card has not drawn its links yet (Rückblick: «Mehr» comes with the data)
    await page.locator('[data-skeleton]').first().waitFor({ state: 'detached', timeout: 15_000 }).catch(() => {});
    // the tile «New» shows the newest merge, so its «Try it» link changes with every PR: it never counts as a way
    const scan = () => page.evaluate(() => [...document.querySelectorAll('a[href^="#/"]')].filter((a) => !a.closest('[data-news]')).map((a) => {
      if (a.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return [a.getAttribute('href'), 1];
      return a.closest('details:not([open]), dialog:not([open])') ? [a.getAttribute('href'), 2] : null;
    }).filter(Boolean));
    // 21.11.2026: a page keeps drawing after «settle» and the loading card are gone (Aktiv went 28 → 40 → 49 links within
    // half a second, Meditation 27 → 35, Ski 32 → 43). One early look made whole areas «further than 3 taps», a different set
    // on every run. So wait until the list of links stays the same for three looks, 250 ms apart.
    for (let same = 0, prev = ''; same < 3 && Date.now() < start0 + 15_000;) {
      const now = JSON.stringify(await scan());
      same = now === prev ? same + 1 : 0;
      prev = now;
      await page.waitForTimeout(250);
    }
    const links = await scan();
    // a card that starts as one line on the phone (Etappe 2, 1a) is a closed fold: its links cost 2 (the line, then the link)
    const lines = page.locator('[data-card-line]');
    if (await lines.count()) {
      for (let n = await lines.count(); n > 0; n = await lines.count()) {
        await lines.first().click();
        await expect(lines).toHaveCount(n - 1);
      }
      const seen = new Set(links.map(([h]) => h));
      for (const [h] of await scan()) if (!seen.has(h)) links.push([h, 2]);
      // fold them again: the choice is kept, and the next page must start from the same state
      const folds = page.locator('[data-card-fold]');
      for (let n = await folds.count(); n > 0; n = await folds.count()) {
        await folds.first().click();
        await expect(folds).toHaveCount(n - 1);
      }
    }
    for (const [href, cost] of links) if (dist[href] === undefined || dist[next] + cost < dist[href]) { dist[href] = dist[next] + cost; via[href] = next; }
  }
  const taps = (target) => Math.min(Infinity, ...Object.keys(dist).filter((h) => reaches(h, target)).map((h) => dist[h]));
  const pages = [...new Set(Object.values(HOME))];
  const far = pages.filter((p) => taps(p) > MAX_TAPS);
  console.log(`Tipps: ${pages.length} pages, ${far.length} further than ${MAX_TAPS} taps, ${done.size} pages opened`);
  if (process.env.TIPPS_LIST) console.log(JSON.stringify(far.sort()));
  if (process.env.TIPPS_VIA) for (const h of Object.keys(dist).filter((x) => reaches(x, process.env.TIPPS_VIA))) console.log(`VIA ${h} = ${dist[h]} from ${via[h]} (${dist[via[h]]})`);
  const side = info.project.name === 'phone' ? 'handy' : 'computer';
  const longer = Object.entries(BASIS).filter(([pg, b]) => Number.isFinite(b[side]) && b[side] <= 2 && !(taps(pg) <= b[side])).map(([pg, b]) => `${pg}: ${b[side]} → ${taps(pg)}`);
  expect(longer, `A page needs more taps from Heute than on 07.12.2026 (tests/tipps-basis.json): give it its link back`).toEqual([]);
  const fns = (p) => Object.keys(HOME).filter((id) => HOME[id] === p).join(', ');
  expect(far.filter((p) => !TAP_GAPS.includes(p)).map((p) => `${p} (${fns(p)})`), `Further than ${MAX_TAPS} taps from Heute: give it a link on its area page (or add it to «Alles hier»)`).toEqual([]);
  expect(TAP_GAPS.filter((p) => !far.includes(p) && !TAP_GAPS_BY_DATA.includes(p)), 'Near enough now: take it off TAP_GAPS in src/lib/know/tipps.js').toEqual([]);
});
