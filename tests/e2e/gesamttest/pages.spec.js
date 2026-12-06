// Gesamttest round 1, part 1: every page and the main open states, with the big fictional data set
// (tests/fixtures/gesamttest/make.mjs: 700 items, 4 bikes, 30 trips, 25 debriefs …), in German and
// English, on a phone (390 and 320 px) and a computer (1366 px). On every page:
//   no console errors, no sideways scroll, nothing cut off (no hidden overflow, no word broken in
//   the middle of a control), every control has a name, no untranslated English in German
//   (English UI keys that have a German text), and the time until the page is ready.
// The fixture is imported once per worker through the app's own "Import backup" and kept as the
// browser state (IndexedDB included), so each test starts from the same data.
// Failing checks that are real findings are marked with test.fail and the G-ID of
// /mnt/project-files/design/gesamttest/befunde-runde1.md.
import { test, expect } from '@playwright/test';
import { createHash } from 'node:crypto';
import { existsSync, statSync, mkdirSync, renameSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { settle } from '../settle.js';
import { fixture, prepare, importBackup, view, quiet, sideways, cutOff, brokenWords, unnamed, untranslated, record, tr, table, shot } from './lib.js';
import { newButton } from '../newbutton.js';

const { summary } = fixture();
const TRIP = summary.tripIds;

/** Ready-time budget per page (ms, fresh load with 700 items). In CI (shared, slower runners) a
 * generous budget, so load never flips the check; it still catches a page that takes many seconds. */
const BUDGET = process.env.CI ? 10_000 : 4000;

const tap = async (loc) => {
  await loc.first().click();
  await loc.page().waitForTimeout(250);
};
/** The pages and main open states. trip: the trip Pack and Ride open; act: what a person opens. */
const CASES = [
  { id: 'today', hash: '#/' },
  // v0.76.0: on a phone the round + steps aside while Today's 8 buttons are on the screen (newbutton.js)
  { id: 'today-new-sheet', hash: '#/', act: async (page, T) => tap(await newButton(page, T('New'))) },
  // v0.76.0 «Fünf Orte»: «Ich» (top right) took the place of the «More» sheet
  { id: 'me', hash: '#/me' },
  // Impeccable (18.10.2026): the shortcuts are one tap deeper, under the row «Help»
  // v0.186.0 «Alles finden»: the Ich fold Hilfe moved to «Hilfe und Funktionen» (#/features), on purpose
  { id: 'keys', hash: '#/features', act: async (page) => tap(page.locator('main [data-help-row="keys"]')) },
  {
    id: 'today-search',
    hash: '#/',
    act: async (page, T) => {
      // v0.46.0: the search is the "What do you want to do?" command line (search or say an action)
      const box = page.getByRole('searchbox', { name: T('What do you want to do? Search or say an action') });
      if (!(await box.isVisible())) await tap(page.getByRole('button', { name: T('Search everything') }));
      await box.fill('jacke');
      await page.waitForTimeout(400);
    },
  },
  // v0.94.0 «Kachel-Wand» (Noah 5a): «Data and backup» lives under Me
  // Design-Refresh P9 (I2): its own page, opened from the row on Ich; B35 «To the phone» below it
  { id: 'me-data', hash: '#/me', act: async (page, T) => tap(page.locator('main').getByRole('link', { name: new RegExp(T('Data and backup')) })) },
  { id: 'me-phone', hash: '#/me/phone' },
  // v0.110.0 Design-Refresh P10 (I11, I11c): Ich › Was ist neu and the whole list by «Your top 10»
  { id: 'me-news', hash: '#/me/news' },
  { id: 'me-news-top', hash: '#/me/news?all&sort=top' },
  // v0.111.0 (mockup V4): Ich › Checks pro Reiseart, and its editor open
  { id: 'me-checks', hash: '#/me/checks?ski' },
  { id: 'me-checks-edit', hash: '#/me/checks?ski', act: async (page, T) => tap(page.locator('main').getByRole('button', { name: T('Adjust: {name}', { name: T('The evening before') }) })) },
  // v0.134.0 «Listen und Typen» (LI1–LI3): the overview, the list Kategorien and the window of one entry
  { id: 'me-lists', hash: '#/me/lists' },
  { id: 'me-lists-categories', hash: '#/me/lists?categories' },
  { id: 'me-lists-entry', hash: '#/me/lists?categories', act: async (page, T) => tap(page.locator('main li[data-id]').first().getByRole('button', { name: new RegExp(`^${T('Edit: {name}', { name: '' })}`) })) },
  // v0.153.0 Termine buchen (BU5): Ich › Angebote
  { id: 'me-offers', hash: '#/me/offers' },
  { id: 'features', hash: '#/features' },
  // «Inspiration» UC2-1: your own links (empty in the big data set) and «Link hinzufügen» with a recognised link (UC2-4)
  { id: 'inspiration', hash: '#/inspiration' },
  {
    id: 'inspiration-add',
    hash: '#/inspiration',
    act: async (page, T) => {
      await page.locator('form.if-add input').fill('https://bikepacking.com/plog/complete-guide-to-bikepacking-bags/');
      await tap(page.locator('form.if-add').getByRole('button', { name: T('Add link|field') }));
    },
  },
  // v0.76.0 «Fünf Orte»: New trip opens from Trips («+ New trip»), no longer from the list's ••• menu.
  {
    // v0.114.0 «Rahmenbedingungen»: no helper in New trip any more; the window with «Vorlage wählen» open.
    id: 'new-trip',
    hash: '#/trips',
    act: async (page, T) => {
      // v0.102.0 Design-Refresh P4 (T1): the dashed tile «Neue Tour oder aus einer Vorlage» in the planning group
      await tap(page.locator('main').getByRole('button', { name: new RegExp(`^${T('New trip')}`) }));
      await tap(page.getByRole('dialog', { name: T('Conditions|newtrip') }).getByRole('button', { name: new RegExp(T('Choose a template')) }));
    },
  },
  { id: 'plan-event', hash: '#/pack', trip: TRIP.event },
  { id: 'plan-event-before', hash: '#/pack', trip: TRIP.event, act: async (page, T) => tap(page.locator('summary, button').filter({ hasText: T('Before the trip') })) },
  { id: 'plan-ski', hash: '#/pack', trip: TRIP.ski },
  { id: 'plan-world', hash: '#/pack', trip: TRIP.travel },
  { id: 'pack-tent', hash: '#/pack?day', trip: TRIP.tent },
  // «Grösse» (06.12.2026): the evening look (Abendblick) shows two rows more for a moment; the app is now ready before it settles, so the measure waits
  { id: 'ride-running', hash: '#/ride', trip: TRIP.running, act: (page) => quiet(page) },
  { id: 'templates', hash: '#/pack/templates' },
  { id: 'past', hash: '#/pack/past' },
  { id: 'debriefs', hash: '#/debrief' }, // v0.49.0 R1: also the old #/review and #/debrief/compare
  { id: 'debrief-past', hash: `#/debrief/${TRIP.past}` },
  { id: 'debrief-running', hash: `#/debrief/${TRIP.running}` },
  { id: 'learnings', hash: '#/debrief/learnings' },
  { id: 'pace', hash: '#/debrief/pace' },
  // v0.97.0 «Skitouren»: Touren › Skitouren and its pages, with the fixture's ski trip
  { id: 'ski', hash: '#/ski' },
  { id: 'ski-check', hash: `#/ski/check/${TRIP.ski}` },
  { id: 'ski-start', hash: `#/ski/start/${TRIP.ski}` },
  { id: 'ski-care', hash: '#/ski/care' },
  { id: 'ski-after', hash: `#/ski/after/${TRIP.ski}` },
  { id: 'logbook', hash: '#/debrief/logbook' },
  { id: 'rides', hash: '#/debrief/ride' },
  { id: 'ride-detail', hash: '#/debrief/ride/ride-gtp-01' },
  { id: 'gear', hash: '#/gear' },
  { id: 'gear-wishlist', hash: '#/gear?view=wish' }, // Impeccable (18.10.2026): the tab «Einkauf», no row in «Ansichten» any more
  {
    id: 'gear-item',
    hash: '#/gear?q=Multitool',
    act: async (page) => {
      await page.waitForTimeout(300);
      await tap(page.getByRole('button', { name: /Multitool/ }));
    },
  },
  { id: 'gear-import', hash: '#/gear/import' },
  // Paket H «Packen leichter»: supplies and what is lent out
  { id: 'gear-supplies', hash: '#/gear/supplies' },
  { id: 'gear-lend', hash: '#/gear/lend' },
  { id: 'trips-fuel', hash: '#/trips/fuel' }, // Verpflegung (Noah 19.10.2026 «1a»)
  { id: 'gear-power', hash: '#/gear/power' }, // Strombudget (Noah 19.10.2026 «2a»)
  { id: 'favorites', hash: '#/favorites' },
  { id: 'wardrobe', hash: '#/wardrobe' },
  { id: 'blocks', hash: '#/blocks' },
  { id: 'bikes', hash: '#/bikes' },
  { id: 'bike-gravel', hash: `#/bikes?bike=${encodeURIComponent(summary.bikeIds[2])}` },
  { id: 'care', hash: '#/care' },
  { id: 'care-hardtail', hash: `#/bikes?tab=care&bike=${encodeURIComponent(summary.bikeIds[0])}&open=1` },
  { id: 'inbox', hash: '#/inbox' },
  // v0.69.1 Gesamttest-Runde: the screens of 0.68 «Q1», 0.69 «Velo-Blätter» and «Im Flow»
  { id: 'km-import', hash: `#/bikes?tab=care&view=import&bike=${encodeURIComponent(summary.bikeIds[2])}` },
  { id: 'sheets-all', hash: `#/bikes?bike=${encodeURIComponent(summary.bikeIds[2])}&sheet=all` },
  { id: 'flow', hash: '#/flow' },
  { id: 'flow-new', hash: '#/flow/new' },
  // hobby pages 1: Aktiv › Aktivität and Meilensteine (mockups A, A2)
  { id: 'flow-activity', hash: '#/flow/activity' },
  { id: 'flow-milestones', hash: '#/flow/milestones' },
  // hobby pages 2 «Kissenzeit» (mockups B1, B2)
  { id: 'flow-meditation', hash: '#/flow/act/meditation' },
  { id: 'flow-med-timer', hash: '#/flow/act/meditation/timer?new=1' },
  // v0.86.0 «Meditation einfach»: «Mehr» (mockup C)
  { id: 'flow-med-more', hash: '#/flow/act/meditation/mehr' },
  // hobby pages 3 «Nach dem Gong» (mockups B4, B6): the log as list, calendar and chart
  { id: 'flow-med-log', hash: '#/flow/act/meditation/log' },
  { id: 'flow-med-cal', hash: '#/flow/act/meditation/log?view=cal' },
  { id: 'flow-med-chart', hash: '#/flow/act/meditation/log?view=chart' },
  // «Meditation» (mockup ME3) and «Timer» (mockups Z2, Z3, Z5)
  { id: 'flow-med-review', hash: '#/flow/act/meditation/rueckblick' },
  { id: 'timer', hash: '#/timer' },
  { id: 'timer-faces', hash: '#/timer/faces' },
  { id: 'timer-log', hash: '#/timer/log' },
  { id: 'notes', hash: '#/notes' },
];

/** Findings that make a case fail today (G-IDs of the findings list); keyed "case" or "case/lang". */
// Keys: "case/lang/project", "case/lang" or "case" (the most exact one wins).
const KNOWN = {};
const known = (gid, project, langs, ids) => {
  for (const id of ids) for (const l of langs) KNOWN[`${id}/${l}/${project}`] = gid;
};
// G004–G009 fixed in 0.45.1 (break-word instead of anywhere); G003 (Today) fixed by the new start page in 0.46.0.

/* ---------- one import per worker, kept as the browser state ---------- */

let statePath = null;
/** The context options of this project (only what a context takes). */
const ctxOpts = (info, extra = {}) => {
  const u = info.project.use;
  return { baseURL: u.baseURL, viewport: u.viewport, isMobile: u.isMobile, hasTouch: u.hasTouch, timezoneId: u.timezoneId, serviceWorkers: 'block', ...extra };
};
// A failing test restarts its worker (and so this beforeAll): the imported state is kept on disk for
// 30 minutes per project and fixture, so the 700 items are imported a few times per run, not per failure.
const HASH = createHash('sha1').update(JSON.stringify(fixture().data)).digest('hex').slice(0, 10);
test.beforeAll(async ({ browser }, info) => {
  const dir = `${tmpdir()}/gesamttest-state/`;
  mkdirSync(dir, { recursive: true });
  // the stored IndexedDB belongs to one origin: the port is part of the name (several checkouts run at once)
  const port = new URL(info.project.use.baseURL).port;
  statePath = `${dir}state-${info.project.name}-${port}-${HASH}.json`;
  if (existsSync(statePath) && Date.now() - statSync(statePath).mtimeMs < 30 * 60_000) return;
  const ctx = await browser.newContext(ctxOpts(info));
  const page = await ctx.newPage();
  await prepare(page, ctx, 'de');
  await page.goto('./');
  await importBackup(page, info, fixture().data, { lang: 'de', name: 'gesamttest.json' });
  await expect.poll(async () => (await table(page, 'settings')).some((s) => s.key === 'update.templatesLinked2026'), { timeout: 30_000 }).toBe(true);
  await page.waitForTimeout(500);
  const tmp = `${statePath}.${info.workerIndex}.tmp`;
  await ctx.storageState({ path: tmp, indexedDB: true });
  renameSync(tmp, statePath);
  await ctx.close();
});

for (const lang of ['de', 'en']) {
  test.describe(`pages ${lang}`, () => {
    for (const c of CASES) {
      test(`${c.id} ${lang}`, async ({ browser }, info) => {
        const gid = KNOWN[`${c.id}/${lang}/${info.project.name}`] ?? KNOWN[`${c.id}/${lang}`] ?? KNOWN[c.id];
        if (gid) test.fail(true, gid);
        const T = tr(lang);
        const phone = info.project.name === 'phone';
        const widths = phone ? [390, 320] : [1366];
        const ctx = await browser.newContext(ctxOpts(info, { storageState: statePath, viewport: { width: widths[0], height: phone ? 844 : 900 } }));
        const page = await ctx.newPage();
        const errors = await prepare(page, ctx, lang);
        await page.addInitScript(([l]) => localStorage.setItem('lang', l), [lang]);
        try {
          await page.goto('./');
          // v0.80.0: in the evening Today opens Unterwegs once a day; let it decide before the page is opened
          await settle(page);
          if (c.trip) await page.evaluate((id) => localStorage.setItem('pack.currentTrip', id), c.trip);
          for (const w of widths) {
            await page.setViewportSize({ width: w, height: phone ? 844 : 900 });
            const before = errors.length;
            const ms = await view(page, c.hash);
            if (c.act) await c.act(page, T);
            const where = `${c.id} ${lang} ${w}px`;
            record('ready', { case: c.id, lang, w, ms });
            const side = await sideways(page);
            const cut = await cutOff(page);
            const broken = await brokenWords(page);
            const noName = await unnamed(page.locator('body'));
            const words = lang === 'de' ? await untranslated(page) : { exact: [], words: [] };
            if (words.words.length) record('english-hints', { case: c.id, w, words: words.words });
            if (process.env.GTP_PAGE_SHOTS) await shot(page, `${c.id}-${lang}-${w}`, { fullPage: false });
            expect.soft(errors.slice(before), `${where}: console errors`).toEqual([]);
            expect.soft(side.sw, `${where}: sideways scroll; sticking out: ${side.wide.join(', ')}`).toBeLessThanOrEqual(side.w);
            expect.soft(cut, `${where}: cut off`).toEqual([]);
            expect.soft(broken, `${where}: words broken in the middle`).toEqual([]);
            expect.soft(noName, `${where}: controls without a name`).toEqual([]);
            expect.soft(words.exact, `${where}: English UI text in German`).toEqual([]);
            expect.soft(ms, `${where}: ready time (ms)`).toBeLessThan(BUDGET);
            if (c.act) await page.keyboard.press('Escape');
          }
        } finally {
          await ctx.close();
        }
      });
    }
  });
}
