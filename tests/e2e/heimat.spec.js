// «332 Use Cases sichtbar machen» (Noah 24.10.2026 «1a 2b 3a 4 nein 5b»): the robot opens the home page of every
// function (src/lib/know/heimat.js) on the phone and checks that the function can be seen there under its
// catalogue name: not inside a closed fold and within the first 2.5 screens. Functions in GAPS are not yet
// visible and are left out; the packages «Alltag sichtbar» and «Touren sichtbar» shorten that list.
import { test, expect } from './clock.js';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { HOME, GAPS } from '../../src/lib/know/heimat.js';
import { start, tr, day } from './gesamttest/lib.js';
import { core } from './hoehe-fixture.js';
import { settle } from './settle.js';
import { openCards } from './karte-auf.js';
import { activities, seedActivities } from './leistung-data.js';

const T = tr('de');
const SCREENS = 2.5;
// features.js and tips.js need Svelte (through i18n), so their titles are read as text: { id → English title }
// (the files of src/lib/featreg/ too: a new function adds its catalogue line there)
const src = (f) => readFileSync(fileURLToPath(new URL(`../../src/lib/${f}`, import.meta.url)), 'utf8');
const TITLE = Object.fromEntries([...(src('tips.js') + src('features.js') + readdirSync(fileURLToPath(new URL('../../src/lib/featreg/', import.meta.url))).filter((f) => f.endsWith('.js') && !f.startsWith('index')).map((f) => src(`featreg/${f}`)).join('\n')).matchAll(/\{ id: '([^']+)'[^\n]*?title: (?:'((?:[^'\\]|\\.)*)'|"([^"]*)")/g)].map((m) => [m[1], (m[2] ?? m[3]).replace(/\\'/g, "'")]));
/** The German name of a function as «What the app can do» shows it, without brackets and stars. */
const nameOf = (id) => T(TITLE[id]).replace(/\s*\(.*?\)\s*/g, ' ').replace(/[«»★]/g, '').trim();

test.use({ cardsOpen: false });
test.setTimeout(600_000);

test('every function is visible on its home page', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'phone', 'measured on the phone, where space is short');
  await start(page, context, info);
  const byPage = {};
  // «f.lastactivity» is looked for on Today with one finished activity (its card shows only with one), «f.fensterwoche» on Today with a home place (its line
  // needs one), the others on Today as it is
  for (const id of Object.keys(HOME)) if (!GAPS[id]) (byPage[id === 'f.lastactivity' ? '#/?letzte' : id === 'f.fensterwoche' ? '#/?fenster' : id === 'f.vorschlagtag' ? '#/?vorschlag' : HOME[id]] ??= []).push({ id, name: nameOf(id) });
  // «#/?vorschlag» changes the test data (no planned tour), so it is looked at last
  const last = byPage['#/?vorschlag'];
  if (last) {
    delete byPage['#/?vorschlag'];
    byPage['#/?vorschlag'] = last;
  }
  const missing = Object.keys(HOME).filter((id) => !GAPS[id] && !TITLE[id]).map((id) => `${id}: title not found in features.js or tips.js`);
  // «:trip»: the trip whose debrief is still open («Rückblick weiterschreiben» under Touren › Rückblick)
  let trip = null;
  if (Object.keys(byPage).some((h) => h.includes(':trip'))) {
    await page.goto('./#/debrief');
    await page.locator('main').waitFor();
    await settle(page);
    const href = await page.getByRole('link', { name: T('Continue the debrief') }).first().getAttribute('href');
    trip = decodeURIComponent(href.replace('#/debrief/', ''));
  }
  // «:race»: the first race under Touren › Rennen
  let race = null;
  if (Object.keys(byPage).some((h) => h.includes(':race'))) {
    await page.goto('./#/race');
    await page.locator('main').waitFor();
    await settle(page);
    race = decodeURIComponent((await page.locator('main a[href^="#/race/"]').first().getAttribute('href')).split('/')[2]);
  }
  // «:note»: the test data has no note, so the robot writes one fictional note (a note's own buttons show only in it)
  const note = 'test_data_gtp_note';
  if (Object.keys(byPage).some((h) => h.includes(':note') || h === '#/notes')) {
    await page.evaluate((id) => new Promise((ok, no) => {
      const r = indexedDB.open('pack-generator');
      r.onsuccess = () => {
        const now = new Date().toISOString();
        const tx = r.result.transaction('notes', 'readwrite');
        tx.objectStore('notes').put({ id, kind: 'note', status: 'kept', at: now, editedAt: now, title: 'test_data_gtp_ Notiz', text: 'test_data_gtp_ Text', topic: null, pinned: false, photo: null });
        tx.oncomplete = () => (r.result.close(), ok());
        tx.onerror = no;
      };
    }), note);
    await page.reload();
    await page.locator('main').waitFor();
  }
  // «:entry»: the test data has no diary entry, so the robot writes one fictional entry (its buttons show only in it)
  const entry = 'test_data_gtp_entry';
  if (Object.keys(byPage).some((h) => h.includes(':entry'))) {
    await page.evaluate((id) => new Promise((ok, no) => {
      const r = indexedDB.open('pack-generator');
      r.onsuccess = () => {
        const now = new Date().toISOString();
        const tx = r.result.transaction('frei', 'readwrite');
        tx.objectStore('frei').put({ id, kind: 'diary', day: now.slice(0, 10), time: '20:00', at: now, editedAt: now, title: 'test_data_gtp_ Eintrag', text: 'test_data_gtp_ Text', photos: [], tags: [], place: null, weather: null, star: false, mood: null, refs: [] });
        tx.oncomplete = () => (r.result.close(), ok());
        tx.onerror = no;
      };
    }), entry);
    await page.reload();
    await page.locator('main').waitFor();
  }
  for (const [href, list] of Object.entries(byPage)) {
    // «?open=»: a page reads it when it starts and takes it out of the address at once, so it must start with it: a cold start of the
    // address (a new document). goto and reload lost it whenever the page had drawn before the reload (PR 1868, f.richtext, twice red)
    if (href.includes('open=')) await page.goto('about:blank');
    // «#/?letzte»: Today's card «Last activity» shows only with a finished activity, so the robot writes one fictional ride first
    if (href === '#/?letzte') {
      await seedActivities(page, { acts: activities().slice(0, 1) });
      await page.reload(); // the slim copy of the activities is made when the app starts
    }
    // «#/?fenster»: the line «Window of the week» needs a home place (for the weather) and is put away by «Starte hier» on a new device: the robot gives both
    if (href === '#/?fenster') {
      await page.evaluate(() => new Promise((ok, no) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const tx = r.result.transaction('settings', 'readwrite');
          tx.objectStore('settings').put({ key: 'homePlace', value: { name: 'test_data_gtp_ Heimat', lat: 47.37, lon: 8.54 } });
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = no;
        };
      }));
      await page.evaluate(() => localStorage.removeItem('home.firstSteps'));
      // the weather of the window: dry and mild (the other answer of the test weather lacks the layers the forecast core reads)
      await page.route(/api\.open-meteo\.com\/v1\/forecast\?.*cape/, (r) => r.fulfill({ json: core(day(-1)) }));
      await page.reload(); // Today reads the place when it starts
    }
    // «#/?vorschlag»: the card «Suggestion of the day» stands only while no tour is planned and an idea fits: the robot takes the tours (and the activity of the page before) away, gives a home place and
    // a dream with a date in three days (calendar-day arithmetic), and puts «Starte hier» away
    if (href === '#/?vorschlag') {
      await page.evaluate(() => new Promise((ok, no) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const tx = r.result.transaction(['settings', 'trips', 'activities'], 'readwrite');
          const d = new Date(`${new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' })}T12:00:00Z`);
          d.setUTCDate(d.getUTCDate() + 3);
          tx.objectStore('trips').clear();
          tx.objectStore('activities').clear(); // the card «Last activity» of the page before would push the card down
          tx.objectStore('settings').put({ key: 'homePlace', value: { name: 'test_data_gtp_ Heimat', lat: 47.37, lon: 8.54 } });
          tx.objectStore('settings').put({ key: 'dreams', value: { dreams: [{ id: 'test_data_gtp_vt', title: 'test_data_gtp_ Traum', kind: 'race', days: 1, note: '', url: '', at: new Date().toISOString(), raceDate: d.toISOString().slice(0, 10) }] } });
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = no;
        };
      }));
      await page.evaluate(() => localStorage.removeItem('home.firstSteps'));
      await page.reload(); // Today reads the tours and the place when it starts
    }
    await page.goto(`./${href.replace(':trip', encodeURIComponent(trip)).replace(':race', encodeURIComponent(race)).replace(':note', note).replace(':entry', entry)}`);
    await page.locator('main').waitFor();
    // pages load later (lazy): wait for the page's own title before reading it (it sometimes came after settle)
    await page.locator('main h1').first().waitFor({ timeout: 5000 }).catch(() => {});
    await settle(page);
    // «?open=»: the page opens the note's window a moment later, when the note has come from the database: wait for the window itself
    // (state, not time), a slow runner needed longer than the two looks below (PR 1807, f.richtext)
    if (href.includes('open=')) await page.locator('dialog[open]').first().waitFor({ timeout: 15000 }).catch(() => {});
    // what the window looked like right after the wait (the Escape presses further down close it, so a later look says nothing)
    const winState = href.includes('open=') ? await page.evaluate(() => ({ dialogs: document.querySelectorAll('dialog[open]').length, bar: !!document.querySelector('dialog[open] [data-rt-bar]') })) : null;
    // on a phone the cards «Belongs to …» and «All here» start as one line (Etappe 2, 1a): open them, they hold the functions
    await openCards(page);
    // parts that come with the page's data (mosaic, packing rows) can render a moment after settle: look a second time
    const look = (from = false) => page.evaluate(
      ({ names, screens, from }) => {
        const vh = innerHeight;
        // an open card counts from its own top: it sits behind the title and holds the functions as a list
        const base = from ? (document.querySelector('[data-seiteninhalt]')?.getBoundingClientRect().top ?? 0) + scrollY : 0;
        const open = (el) => {
          for (let e = el; e; e = e.parentElement) {
            if (e.tagName === 'DETAILS' && !e.open && !e.querySelector(':scope > summary')?.contains(el)) return false;
            const s = getComputedStyle(e);
            if (s.display === 'none' || s.visibility === 'hidden') return false;
          }
          return el.getClientRects().length > 0;
        };
        const els = [...document.querySelectorAll('main *, header *, [role=dialog] *, dialog[open] *')].filter((e) => e.children.length === 0 || /^(BUTTON|A|SUMMARY|H\d|LABEL)$/.test(e.tagName));
        return names.map((n) => {
          const low = n.toLowerCase();
          return els.some((e) => (e.innerText || e.getAttribute('aria-label') || '').toLowerCase().replace(/[«»★]/g, '').replace(/\s+/g, ' ').includes(low) && open(e) && (e.getBoundingClientRect().top + scrollY - base) / vh <= screens);
        });
      },
      { names: list.map((x) => x.name), screens: SCREENS, from },
    );
    // the 22 switches of «Erinnerungen aufs Handy» sit in four folds (7b-08, Noah «alles»): one tap opens a fold, so each
    // fold is looked at on its own, opened alone (the others closed), like a person who taps it. The same for the menus «Ansicht» and «…»
    // on top of Material (Noah 23.11.2026 «Material aufräumen»): their tools show once the menu is tapped. The same for the line «Bereit für heute? … Mehr»
    // on Unterwegs (Noah 24.11.2026 «1-5a»): the listening tip sits behind its «Mehr»
    const lookAll = async () => {
      let all = await look();
      const folds = await page.locator('details[data-push-group], details.gmore, details.uw-fold').count();
      for (let g = 0; g < folds; g++) {
        await page.evaluate((i) => document.querySelectorAll('details[data-push-group], details.gmore, details.uw-fold').forEach((d, j) => (d.open = i === j)), g);
        const part = await look();
        all = all.map((f, k) => f || part[k]);
      }
      // the tools to add something to a note (Sketch, File, Photo …) sit behind one button «Add to the note» on a phone (Noah «alle» 01.01.2027):
      // one tap opens them, like the folds above
      const addFold = page.locator('dialog[open] [data-note-addfold][aria-expanded="false"]');
      if (await addFold.count()) {
        await addFold.first().click();
        const part = await look();
        all = all.map((f, k) => f || part[k]);
      }
      return all;
    };
    let found = await lookAll();
    // (state, not time: Heute draws its lower blocks through lazy imports, e.g. «Stops nearby»; on a slow runner they came after the old
    // fixed 1.5 s. The look is repeated until everything is seen or 6 s are over; what is then still missing goes on to the windows below.)
    if (found.includes(false)) {
      await expect
        .poll(
          async () => {
            const again = await lookAll();
            found = found.map((f, i) => f || again[i]);
            return !found.includes(false);
          },
          { timeout: 6000, intervals: [200, 400, 800, 1000] },
        )
        .toBe(true)
        .catch(() => {});
    }
    // since 09.11.2026 (Noah «ja, 1-3») the line «What you can do here» opens the «?» window, which holds the functions of the page too:
    // what the page itself does not show, the window shows once it is open
    if (found.includes(false)) {
      const card = page.locator('[data-seiteninhalt-line]');
      if (await card.count()) {
        await card.first().click();
        await page.locator('[data-seiteninhalt]').waitFor();
        await page.waitForTimeout(300);
        let more = await look(true);
        found = found.map((f, i) => f || more[i]);
        const all = page.locator('[data-seiteninhalt] .si-all');
        if (found.includes(false) && (await all.count())) {
          await all.click();
          await page.waitForTimeout(300);
          more = await look(true);
          found = found.map((f, i) => f || more[i]);
        }
      }
      // the «?» window is modal: close it, the next page must be reachable
      await page.keyboard.press('Escape');
      await page.locator('dialog[data-help][open]').waitFor({ state: 'detached', timeout: 3000 }).catch(() => {});
      await page.waitForFunction(() => !history.state?.pgDialog, null, { timeout: 3000 }).catch(() => {}); // its history entry goes away a moment later
    }
    // Tour-Seite: Hauptsache zuerst (Noah 24.11.2026 «1-5a»): the packing page shows four jump chips and «All n», which opens the window
    // «On this page» with every jump mark. What the page itself does not show, that window shows once it is open (like the «?» window above).
    if (found.includes(false)) {
      const jumpAll = page.locator('[data-jump-all]');
      if (await jumpAll.count()) {
        await jumpAll.first().click();
        await page.locator('[data-jump-sheet]').waitFor();
        await page.waitForTimeout(300);
        const inSheet = await look(true);
        found = found.map((f, i) => f || inSheet[i]);
        await page.keyboard.press('Escape');
        await page.locator('[data-jump-sheet]').waitFor({ state: 'detached', timeout: 3000 }).catch(() => {});
        await page.waitForFunction(() => !history.state?.pgDialog, null, { timeout: 3000 }).catch(() => {});
      }
    }
    // a page with «?open=» says when its window never opened: then the cause is the window, not the function
    const noWindow = winState ? (winState.dialogs ? '' : ' (its window did not open)') + (winState.dialogs && !winState.bar ? ' (the window was open but showed no format bar)' : '') : '';
    list.forEach((x, i) => found[i] || missing.push(`${x.id} «${x.name}» on ${href}${noWindow}`));
  }
  info.annotations.push({ type: 'checked', description: `${Object.values(byPage).flat().length} functions on ${Object.keys(byPage).length} pages` });
  expect(missing, 'not visible on the home page: fix the page, use the page name in the catalogue (2b), or add it to GAPS with why').toEqual([]);
});
