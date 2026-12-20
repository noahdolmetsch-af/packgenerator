// «Ausprobieren» bei Neuigkeiten (Noah 27.10.2026 «1a 2a 3a 4a 5a»): a tap on a line of Me › What is new goes to the
// exact place (know/newsgo.js, newsRun.js): the spot glows and the line «New here: …» shows; a thing without a fixed
// place shows the line where it shows up. Every line of the news files and of know/newsgo-map.js is tapped once.
// Fictional data only (gesamttest fixture).
import { test, expect } from './clock.js';
import { start, tr, day } from './gesamttest/lib.js';
import { settle } from './settle.js';
import { NEWS, NEWS_DE } from '../../src/lib/news/index.gen.js';
import { GO } from '../../src/lib/know/newsgo-map.js';
import { WHATS_NEW, DE_OLDER } from '../../src/lib/whatsnew-full.js';

const T0 = tr('de');
// the hand-numbered versions (0.1 to 0.234) bring their German with the list of all versions (whatsnew-all.js addDe)
const T = (en) => NEWS_DE[en] ?? DE_OLDER[en] ?? T0(en);
const exact = (g) => g !== null && g !== undefined && (typeof g === 'string' || g.steps?.length || g.where);
// every line with an exact target: [version, text, go]
const ROWS = WHATS_NEW.flatMap((e) =>
  [...e.points, ...(e.small ?? [])]
    .map((p) => [e.version, p.text, Object.hasOwn(p, 'go') ? p.go : GO[p.text]])
    .filter(([, , g]) => exact(g)),
);
const NEWEST = WHATS_NEW[0].version;

// Noah 03.11.2026 «1a»: a pull request taps only the lines of its own news files (NEWS_ONLY = their names, set by
// deploy.yml from scripts/ci-scope.mjs; empty = none). Not set (the night run, locally) or «all»: every line.
// 25.11.2026 (Noah «a»): when a PR changes what the lines run on, NEWS_ONLY also has `newest:200` = the newest 200 lines
// (the first rows: the update list runs newest first); the rest is left to the night run.
const ONLY = process.env.NEWS_ONLY;
const mine = new Set();
let newest = 0;
if (ONLY && ONLY !== 'all') {
  for (const f of ONLY.split(/\s+/).filter(Boolean)) {
    const m = /^newest:(\d+)$/.exec(f);
    if (m) { newest = Number(m[1]); continue; }
    const e = (await import(`../../src/lib/news/${f}`)).default;
    for (const p of [...e.points, ...(e.small ?? [])]) mine.add(p.text);
  }
}
const LINES = ONLY === undefined || ONLY === 'all' ? ROWS : ROWS.filter(([, text], i) => i < newest || mine.has(text));

// The lines are tapped in parts of PART lines each, so that a part finishes well inside its time limit (one test over
// all ~500 lines ran into the 10-minute limit). Every line is still tapped once; the parts are counted from the source.
// 24.11.2026: about 1,400 lines now. 40 lines took up to 2 minutes on a quiet machine and 4 to 5 minutes on the loaded
// CI machines, so part 34 and 35 ran into the 5-minute limit of a part. 20 lines keep a part at about half of it.
const PART = 20;
const PARTS = Math.max(1, Math.ceil(LINES.length / PART));
test.setTimeout(300_000);

test('there are lines with an exact place', () => {
  expect(ROWS.length).toBeGreaterThan(0);
});

for (let part = 0; part < PARTS; part++) {
test(`every line of What is new goes to its exact place, part ${part + 1}`, async ({ page, context }, info) => {
  await start(page, context, info);
  // The ski suggestions ask Open-Meteo for several points at once and read a list; the shared mock answers one place with an
  // object, so the line «Fresh snow, sun, wind…» (skitouren-vorschlaege) found no numbers in a run without network.
  await page.route(/api\.open-meteo\.com\/v1\/forecast.*freezing_level_height/, (route) => {
    const n = (new URL(route.request().url()).searchParams.get('latitude') || '').split(',').length;
    const days = Array.from({ length: 10 }, (_, i) => day(i - 3));
    const one = () => ({
      elevation: 700,
      daily: { time: days, sunshine_duration: days.map(() => 7 * 3600), snowfall_sum: days.map((_, i) => (i === 4 ? 10 : 0)), temperature_2m_max: days.map(() => 2), temperature_2m_min: days.map(() => -5), wind_speed_10m_max: days.map(() => 18) },
      hourly: { time: days.flatMap((d) => [`${d}T00:00`, `${d}T12:00`]), freezing_level_height: days.flatMap(() => [1800, 2200]) },
    });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(Array.from({ length: n }, one)) });
  });
  const rows = LINES.slice(part * PART, (part + 1) * PART);
  // «Try it» on the newest update goes to its place and says «New here: …»
  // (only when the newest update has a line with an exact place: a fix release with no place has nothing to go to)
  await page.goto('./#/me/news');
  if (part === 0 && ROWS.some(([version]) => version === NEWEST)) {
    await page.locator('[data-news-try]').first().click();
    // a line with only `where` has no spot to light: the note then is its own text, not «New here: …»
    const first = ROWS.find(([version]) => version === NEWEST)[2];
    const only = typeof first === 'object' && first.where && !first.steps?.length;
    const neu = T('New here: {what}').split('{')[0].trim();
    // a line with steps AND `where` lights the spot when the page has it; a fixture without the data it needs (a ride with an
    // earlier ride, a recorded tour) shows `where` instead: both are right
    const either = typeof first === 'object' && first.where && first.steps?.length;
    const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    await expect(page.locator('[data-spot-note]').first()).toContainText(either ? new RegExp(`${esc(T(first.where))}|${esc(neu)}`) : only ? T(first.where) : neu);
  }
  const missing = [];
  for (const [version, text, g] of rows) {
    // the log names the line that is being tried: a part that runs into its 5 minutes then shows which line it stood on
    console.log(`part ${part + 1}: ${version} «${text.slice(0, 80)}»`);
    await page.goto('./#/');
    await page.goto('./#/me/news');
    await page.locator('main h1').first().waitFor({ timeout: 8000 }).catch(() => {});
    await settle(page);
    let box = page.locator(`[data-newest="${version}"]`);
    // A row whose update or line cannot be found says so within half a minute: a click without its own limit waits for the
    // 5 minutes of the whole part (24.11.2026: the last part ended with «Target page … has been closed» and no line named).
    try {
      if (version !== NEWEST) {
        await page.getByRole('searchbox', { name: T('Find an update') }).fill(version, { timeout: 30_000 });
        await page.locator(`[data-row="${version}"]`).first().click({ timeout: 30_000 });
        box = page.locator('.wn-vopen');
      }
    } catch {
      missing.push(`${version} «${text}»: the update ${version} could not be opened on ${page.url().split('#')[1]}`);
      continue;
    }
    // The line «New here» of the row before lives 8 s and survives page.goto (only the hash changes, the page is the same).
    // Left standing it would count as this row's own line, the row would pass at once, and the row before could still be
    // working (a ride line looks up the rides first, then opens Training): it then took the next row to Training right
    // after its goto («nothing lit on …», or the search box never came). Every row waits for its own line.
    await page.evaluate(() => document.querySelector('.spot-note')?.remove());
    try {
      await box.getByRole('link', { name: T(text), exact: false }).first().click({ timeout: 30_000 });
    } catch {
      missing.push(`${version} «${text}»: the line was not found in the update`);
      continue;
    }
    // a spot that lights up, or (a thing without a fixed place, or a function without a spot) the line at the bottom
    const lit = page.locator('[data-spot-on]').first();
    const said = page.locator('[data-spot-note]').first();
    const wantLit = typeof g === 'object' && g.steps?.length && !g.where;
    try {
      if (wantLit) await lit.waitFor({ state: 'visible', timeout: 10_000 });
      else await expect(lit.or(said).first()).toBeVisible({ timeout: 10_000 });
      if (wantLit) {
        await page.waitForTimeout(1000); // a window or edit mode that just opened settles first (spot.js looks again)
        // The scroll to the spot may still be running on a slow machine (0.334.0 «By moment»: once «lit but not on screen»,
        // green on the retry): give it up to 1.2 s more, still inside the 3 s glow. A spot that never gets on screen stays a finding.
        const viewH = page.viewportSize().height;
        let b = await lit.boundingBox();
        for (let i = 0; i < 6 && (!b || b.y + b.height < 0 || b.y > viewH); i++) {
          await page.waitForTimeout(200);
          b = await lit.boundingBox();
        }
        if (!b || b.y + b.height < 0 || b.y > page.viewportSize().height) missing.push(`${version} «${text}»: lit but not on screen`);
        // the line «New here» never covers a small lit spot
        const n = await said.boundingBox();
        // (a spot taller than 40 % of the screen, a whole card, can't help sharing the screen with it)
        if (b && n && b.height < 0.4 * page.viewportSize().height && n.y < b.y + b.height && n.y + n.height > b.y && n.x < b.x + b.width && n.x + n.width > b.x) missing.push(`${version} «${text}»: the line covers the spot`);
      }
    } catch {
      missing.push(`${version} «${text}»: nothing lit on ${page.url().split('#')[1]}`);
    }
    await page.keyboard.press('Escape');
    // the glow ends (3 s) before the next line, so the next check sees its own spot
    await expect(page.locator('[data-spot-on]')).toHaveCount(0, { timeout: 6000 }).catch(() => {});
  }
  expect(missing).toEqual([]);
});
}
