// Wächter: the Konsistenz-Test (skill packgenerator-einheitlich, part 3). Every main page, on a phone
// at 320 and 390 px and on a computer at 1440 px, with the fictional data of home0460-fixture.js
// (test_data_gtp_ records; the clock stands on Friday 9 October 2026, 09:00; Open-Meteo mocked).
// Per page and width it counts:
//   hscroll   the page scrolls sideways
//   wordbreak a word is broken mid-letter (one word whose letters sit on two lines, «Di ch tm ilc h»)
//   target    phone: a button or link smaller than 44 × 44 px (inline text links in a sentence allowed)
//   h1        not exactly one page title (h1)
//   primary   more than one main button (.btn.hi) in the page: reported only, never red
// Today's counts live in tests/guard-baseline.json ("layout": route@width → rule → count). A test
// fails only when a page gets MORE than its baseline. Update after a planned change (and say why in
// the PR): GUARD_UPDATE=1 npx playwright test tests/e2e/guard.spec.js; node scripts/style-lint.mjs --merge-e2e
import { test, expect } from './clock.js';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { openHome } from './home0460-fixture.js';
import { STRICT_ROUTES } from '../../scripts/style-lint.mjs';
import { adressen } from './wege-lib.js';

const ROUTES = [
  ['#/', 'Heute'],
  ['#/trips', 'Touren'],
  ['#/pack', 'Packen'],
  ['#/pack/templates', 'Vorlagen'],
  ['#/pack/past', 'Vergangene Touren'],
  ['#/ride', 'Unterwegs'],
  ['#/debrief', 'Rückblick'],
  ['#/debrief/ride', 'Fahrten'],
  // v0.49.0 R1: #/review is part of the Rückblick now; its pages one level below are checked instead
  ['#/debrief/learnings', 'Erkenntnisse'],
  ['#/debrief/pace', 'Tempo'],
  ['#/debrief/logbook', 'Logbuch'], // v0.61.0 R2
  ['#/gear', 'Material'],
  ['#/gear?tab=weigh', 'Material wiegen'],
  ['#/gear?tab=wishlist', 'Wunschliste'],
  ['#/gear/import', 'Material-Liste importieren'],
  ['#/gear/supplies', 'Vorrat'], // Paket H
  ['#/gear/lend', 'Ausgeliehen'], // Paket H
  ['#/gear/power', 'Strom'], // Strombudget
  ['#/trips/fuel', 'Verpflegung'], // Verpflegung (Noah 19.10.2026 «1a»)
  ['#/favorites', 'Favoriten'],
  ['#/blocks', 'Bausteine'],
  ['#/wardrobe', 'Kleiderschrank'],
  ['#/bikes', 'Velos Setup'],
  ['#/bikes?tab=care', 'Velos Pflege'],
  ['#/bikes?tab=compare', 'Velos Ausstattung'], // v0.83.0 «Ausstattung» (was «Velos vergleichen»)
  ['#/bikes?tab=compare&view=all', 'Velos vergleichen'], // v0.48.0, v0.83.0 behind &view=all
  ['#/bikes?tab=compare&view=enter&bike=test_data_gtp_spark', 'Werte erfassen'], // Bugfix Dateneingabe D2
  ['#/bikes?tab=shop', 'Werkstatt & Belege'], // v0.48.0
  ['#/inbox', 'Eingang'],
  ['#/notes', 'Notizen'], // v0.48.0
  ['#/features', 'Funktionen'],
  ['#/me/docs', 'Dokumente'], // Dokumente-PDF: Ich › Dokumente
  ['#/me/docs/scan', 'Dokument fotografieren'],
  ['#/me/agenda', 'Termine und Aufgaben'], // GA: Google Kalender und Aufgaben
  ['#/me/mail', 'Mail'], // GM: Google Mail
  // v0.67.0 «Übergänge 1»: the Pack tab, a saved debrief and the three interstitials (strict, see below)
  ['#/pack?day', 'Packen (Tab)'],
  ['#/debrief/test_data_gtp_Napf', 'Rückblick einer Tour'],
  ['#/trip/test_data_gtp_Herbstrunde/packed', 'Zwischenseite Gepackt'],
  ['#/trip/test_data_gtp_Napf/ended', 'Zwischenseite Tour beendet'],
  ['#/trip/test_data_gtp_Napf/debriefed', 'Zwischenseite Rückblick fertig'],
  // v0.69.1 Gesamttest-Runde (G-Befund: the 0.68/0.69 screens were strict in the style lint only):
  // «Fahrten importieren» and the Velo-Blätter, strict like their files; «Im Flow» with its baseline
  ['#/bikes?tab=care&view=import&bike=test_data_gtp_spark', 'Fahrten importieren'],
  ['#/bikes?bike=test_data_gtp_spark&sheet=all', 'Velo-Mappe'],
  ['#/bikes?bike=test_data_gtp_spark&sheet=pass', 'Velo-Pass'],
  ['#/bikes?bike=test_data_gtp_spark&sheet=order', 'Werkstatt-Auftrag'],
  ['#/bikes?bike=test_data_gtp_spark&sheet=pickup', 'Abhol-Check'],
  ['#/flow', 'Im Flow'],
  ['#/week', 'Woche'], // «Woche planen» WP1
  ['#/week/plan', 'Woche planen'], // WP2
  ['#/week/away', 'Ferien'], // WP3
  // WG «Wi gaht's?» takes over the daily check: #/check/morning, …/evening and …/questions lead to #/me/abfragen (below)
  // hobby pages 1: Aktiv › Aktivität and Meilensteine, strict like their files
  ['#/flow/activity', 'Aktivität'],
  ['#/flow/milestones', 'Meilensteine'],
  // hobby pages 2 «Kissenzeit»: the meditation page and the intervals, strict like their files
  ['#/flow/act/meditation', 'Meditation'],
  ['#/flow/act/meditation/timer?new=1', 'Neue Sitzung'], // v0.93.0: «Intervalle» is «Neue Sitzung»
  // v0.86.0 «Meditation einfach»: «Mehr» of the meditation page, strict like its file
  ['#/flow/act/meditation/mehr', 'Meditation Mehr'],
  // hobby pages 3 «Nach dem Gong»: the log in its three views, strict like their files (B3 and B5 need a
  // session: tests/e2e/hobby-meditation.spec.js checks them)
  ['#/flow/act/meditation/log', 'Protokoll'],
  ['#/flow/act/meditation/log?view=cal', 'Protokoll Kalender'],
  ['#/flow/act/meditation/log?view=chart', 'Protokoll Grafik'],
  // «Meditation» (ME3) and «Timer» (Z2, Z3, Z5): all new, strict like their files
  ['#/flow/act/meditation/rueckblick', 'Meditation Rückblick'],
  ['#/timer', 'Timer'],
  ['#/timer/faces', 'Zifferblatt'],
  ['#/timer/log', 'Timer-Log'],
  ['#/routine', 'Das tut mir gut'], // Routine «Das tut mir gut» (mockup D2)
  ['#/me', 'Ich'], // v0.76.0 «Fünf Orte»: strict like its file
  // v0.110.0 Design-Refresh P10 (I11, I11d): Ich › Was ist neu and the whole list, strict like their files
  ['#/me/news', 'Was ist neu'],
  ['#/me/news?all&sort=best', 'Was ist neu Wichtigste 10'],
  // v0.116.0 «Strava-Verbindung»: Velo › Pflege › Strava (not connected on this device: S1) and «Zum Prüfen», strict like their files
  ['#/bikes?tab=care&view=strava', 'Strava'],
  ['#/bikes?tab=care&view=strava-check', 'Zum Prüfen'],
  // v0.111.0 (mockup V4): Ich › Checks pro Reiseart, strict like its file
  ['#/me/checks', 'Checks pro Reiseart'],
  ['#/me/push', 'Erinnerungen aufs Handy'],
  // AB «Deine Abfragen»: Ich › Deine Abfragen and Ich › Daten › Verlauf, strict like their files
  ['#/me/abfragen', "Wi gaht's?"], // Noah 14.10.2026 01:34:32: the page is called «Wi gaht's?»
  ['#/me/history', 'Verlauf'],
  ['#/me/analysis', 'Auswertung'],
  // «Inspiration» UC2-1: your own links (empty in this fixture), strict like its files
  ['#/inspiration', 'Inspiration'],
  // v0.134.0 «Listen und Typen» (LI1, LI2): the overview and the list Kategorien, strict like their files
  ['#/me/lists', 'Listen und Typen'],
  ['#/me/lists?categories', 'Kategorien'],
  // «Mehr selbst einstellen» (IS 254–258): Ich › Eigene Werte, strict like its file
  ['#/me/werte', 'Eigene Werte'],
  // v0.97.0 «Skitouren»: Touren › Skitouren and its four pages, strict like their files (the fixture has no
  // ski tour: the empty states; tests/e2e/ski.spec.js checks them filled)
  // «Reise-Links» (Noah 19.10.2026 «5b»): Touren › Reise-Links
  ['#/travel', 'Reise-Links'],
  ['#/ski', 'Skitouren'],
  ['#/ski/check', 'Rucksack-Check'],
  ['#/ski/start', 'Start-Check'],
  ['#/ski/care', 'Saison-Pflege'],
  ['#/ski/after', 'Nach der Tour'],
  // P3b «Daten sicher» (D3): Ich › Dokumente, strict like its file
  ['#/me/docs', 'Dokumente'],
  // «Quick Links» (Noah 28.10.2026): the new place
  ['#/quick', 'Quick Links'],
];
// The one list of addresses (tests/e2e/wege-lib.js, test plan step 3, 26.11.2026): this list of routes is written by hand with titles and a
// baseline, so it can rot. Every page here must still be an address the app's code names (a renamed page fails at once, not by «not found»);
// the pages that are not here are opened every night by the Gesamttest (alle-seiten.spec.js) and the Rundgang.
test('guard routes are addresses the app still names (the one list of addresses)', () => {
  const listed = new Set(adressen().map((h) => h.replace(/[?&].*$/, '')));
  const gone = ROUTES.map(([h]) => h.replace(/[?&].*$/, '')).filter((h) => h !== '#/' && !h.includes('test_data_') && !listed.has(h));
  expect(gone, 'guard routes the code does not name any more').toEqual([]);
  console.log(`Wächter: ${new Set(ROUTES.map(([h]) => h.replace(/[?&].*$/, ''))).size} of ${listed.size} addresses of the app are in the guard list; the rest runs at night`);
});
const FAIL_RULES = ['hscroll', 'wordbreak', 'target', 'h1'];
const REPORT_RULES = ['primary'];
const UPDATE = !!process.env.GUARD_UPDATE;
const root = fileURLToPath(new URL('../../', import.meta.url));
const baseline = JSON.parse(readFileSync(`${root}tests/guard-baseline.json`, 'utf8')).layout ?? {};

/** Runs in the page: the findings of the view as it is now. */
function measure(phone) {
  const W = window.innerWidth;
  const out = { hscroll: [], wordbreak: [], target: [], h1: [], primary: [] };
  const visible = (el) => {
    if (!el.isConnected || el.closest('[hidden], [inert]')) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    const s = getComputedStyle(el);
    return s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0;
  };
  const name = (el) => `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${[...el.classList].filter((c) => !c.startsWith('svelte-')).slice(0, 2).map((c) => `.${c}`).join('')}`;
  const where = (el) => {
    const p = el.parentElement?.closest('[class], [id]');
    return p ? `${name(p)} > ${name(el)}` : name(el);
  };
  // the page lives in <main>, open dialogs on top of it count too; the bars are the App's own
  const scopes = [document.querySelector('main'), ...document.querySelectorAll('dialog[open]')].filter(Boolean);

  const sw = document.documentElement.scrollWidth;
  if (sw > W + 1) out.hscroll.push(`page is ${sw} px wide at ${W} px`);

  // a word broken mid-letter: its characters sit on more than one line
  const rows = (rects) => {
    const tops = [...rects].filter((r) => r.width > 0.5).map((r) => r.top).sort((a, b) => a - b);
    let n = 0;
    let last = -1e9;
    for (const top of tops) if (top - last > 4) (n++, (last = top));
    return n;
  };
  const range = document.createRange();
  for (const scope of scopes) {
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent;
      if (!/\S{2}/.test(text)) continue;
      const el = node.parentElement;
      if (!el || !visible(el) || el.closest('.sr, svg, script, style')) continue;
      range.selectNodeContents(node);
      if (rows(range.getClientRects()) < 2) continue; // one line: nothing can be broken
      // words: split where a browser may break on its own (space, hyphen, slash, dash, soft hyphen)
      const re = /[^\s\-‐–—/­​]{2,}/g;
      for (let m = re.exec(text); m; m = re.exec(text)) {
        range.setStart(node, m.index);
        range.setEnd(node, m.index + m[0].length);
        if (rows(range.getClientRects()) > 1) out.wordbreak.push(`«${m[0].slice(0, 40)}» in ${where(el)} (${Math.round(el.getBoundingClientRect().width)} px wide)`);
      }
    }
  }

  if (phone) {
    // touch targets: buttons, links, summaries and [role=button] at least 44 × 44 px
    const inlineLink = (el) => {
      if (el.tagName !== 'A' || getComputedStyle(el).display !== 'inline') return false;
      const block = el.parentElement?.closest('p, li, dd, td, small, span, div, label');
      if (!block) return false;
      const own = el.textContent.trim().length;
      return block.textContent.trim().length > own + 3; // a link inside a sentence
    };
    for (const scope of scopes) {
      for (const el of scope.querySelectorAll('button, a[href], summary, [role="button"], select')) {
        if (!visible(el) || inlineLink(el)) continue;
        // v0.67.0: the real tap area: the box, grown by an invisible ::after tap area (position absolute
        // with negative insets, the app's pattern since v0.27.0 AP21 / v0.45.0) when there is one.
        // v0.72.0 (D3a): ::before counts like ::after, a fixed height or min-width of the tap area too
        // (top: 50%; height: 44px, the .tap pattern), and a «stretched» area (inset 0 on an unpositioned
        // button: the whole row it sits in is the tap area, as in Care's bike headers).
        const b = el.getBoundingClientRect();
        const grow = (v) => Math.max(0, -(parseFloat(v) || 0));
        const positioned = getComputedStyle(el).position !== 'static';
        let r = b;
        for (const which of ['::after', '::before']) {
          const ps = getComputedStyle(el, which);
          if (ps.content === 'none' || ps.position !== 'absolute') continue;
          let box;
          if (positioned) {
            box = { width: b.width + grow(ps.left) + grow(ps.right), height: b.height + grow(ps.top) + grow(ps.bottom) };
            if (parseFloat(ps.height)) box.height = Math.max(box.height, parseFloat(ps.height));
            if (parseFloat(ps.minWidth)) box.width = Math.max(box.width, parseFloat(ps.minWidth));
          } else if (['left', 'right', 'top', 'bottom'].every((k) => parseFloat(ps[k]) === 0) && el.offsetParent) {
            box = el.offsetParent.getBoundingClientRect();
          }
          if (box && box.width >= r.width && box.height >= r.height) r = box;
        }
        if (r.width < 43.5 || r.height < 43.5) out.target.push(`${where(el)} «${(el.getAttribute('aria-label') || el.textContent).trim().replace(/\s+/g, ' ').slice(0, 30)}» ${Math.round(r.width)} × ${Math.round(r.height)} px`);
      }
    }
  }

  const h1 = [...document.querySelectorAll('h1')].filter((h) => h.getClientRects().length > 0 && getComputedStyle(h).visibility !== 'hidden');
  if (h1.length !== 1) out.h1.push(`${h1.length} page titles (h1)${h1.length ? `: ${h1.map((h) => `«${h.textContent.trim().slice(0, 30)}»`).join(', ')}` : ''}`);
  // at most one main button: the extra ones are counted
  const hi = scopes.flatMap((s) => [...s.querySelectorAll('.btn.hi')]).filter(visible);
  for (const el of hi.slice(1)) out.primary.push(`${where(el)} «${el.textContent.trim().slice(0, 30)}» (${hi.length} main buttons)`);
  return out;
}

/** Measure until two readings agree (the page may still fill from the database). */
async function settle(page, phone) {
  // Wait for the state, not the clock: a page that is still empty reads the same twice
  // («0 page titles (h1)» once under load on Packen). Soft: a page with no title still gets reported.
  await page.locator('h1:visible').first().waitFor({ timeout: 10_000 }).catch(() => {});
  await expect(page.locator('main'), 'no loading text left').not.toContainText(/Lädt …|Loading …/, { timeout: 10_000 }).catch(() => {});
  let last = null;
  for (let i = 0; i < 6; i++) {
    await page.waitForTimeout(i ? 250 : 400);
    const now = await page.evaluate(measure, phone);
    const sig = JSON.stringify(Object.fromEntries(Object.entries(now).map(([k, v]) => [k, v.length])));
    if (last === sig) return now;
    last = sig;
  }
  return page.evaluate(measure, phone);
}

const widthsOf = (project) => (project === 'phone' ? [320, 390] : [1440]);
// eight groups per device (the phone runs two widths per route), so each stays well under the timeout
const GROUPS = 8;
for (let g = 0; g < GROUPS; g++) {
  const routes = ROUTES.filter((_, i) => i % GROUPS === g);
  test(`guard layout group ${g + 1}`, async ({ page, context }, info) => {
    test.setTimeout(150_000);
    const phone = info.project.name === 'phone';
    page.on('dialog', (d) => d.dismiss());
    await openHome(page, context, info);
    const height = page.viewportSize().height;
    const found = {};
    const failures = [];
    const reports = [];
    const listed = []; // GUARD_UPDATE: every finding, the cleanup list
    for (const w of widthsOf(info.project.name)) {
      await page.setViewportSize({ width: w, height });
      for (const [hash, label] of routes) {
        await page.goto(`./${hash}`);
        await page.reload();
        await expect(page.locator('main'), `${label} (${hash}) opens`).not.toBeEmpty();
        const now = await settle(page, phone);
        const key = `${hash}@${w}`;
        found[key] = Object.fromEntries([...FAIL_RULES, ...REPORT_RULES].map((r) => [r, now[r].length]));
        for (const rule of [...FAIL_RULES, ...REPORT_RULES]) {
          if (UPDATE && now[rule].length) listed.push(`${label} ${key} ${rule}: ${now[rule].length}`, ...now[rule].map((x) => `    ${x}`));
          // v0.67.0 (Ü2a): the trip pages and interstitials are strict: no baseline, at most one main button
          const strict = STRICT_ROUTES.includes(hash);
          const was = strict ? 0 : baseline[key]?.[rule] ?? 0;
          if (now[rule].length <= was) continue;
          const lines = [`${label} ${key}: ${now[rule].length} ${rule} (${strict ? 'strict' : `baseline ${was}`})`, ...now[rule].map((x) => `    ${x}`)];
          (FAIL_RULES.includes(rule) || strict ? failures : reports).push(...lines);
        }
      }
    }
    if (UPDATE) {
      mkdirSync(`${root}test-results/guard`, { recursive: true });
      writeFileSync(`${root}test-results/guard/${info.project.name}-${g}.json`, JSON.stringify(found));
    }
    const total = Object.values(found).reduce((s, c) => s + FAIL_RULES.reduce((n, r) => n + c[r], 0), 0);
    console.log(`Wächter ${info.project.name} group ${g + 1}: ${Object.keys(found).length} views, ${total} findings (baseline ${Object.keys(found).reduce((s, k) => s + FAIL_RULES.reduce((n, r) => n + (baseline[k]?.[r] ?? 0), 0), 0)})`);
    if (listed.length) console.log(listed.join('\n'));
    if (reports.length) console.log(`More main buttons than the baseline (report only):\n${reports.join('\n')}`);
    if (!UPDATE) expect(failures, `New layout findings (fix the page, or update the baseline with a reason in the PR):\n${failures.join('\n')}`).toEqual([]);
  });
}
