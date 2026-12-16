// Bereich: Ganze App
// Sackgassen-Wächter (Noah «5a» 13.12.2026, kompletter Navigationstest, Vorschlag 1 «Als Nächstes» am Seitenende): ein Roboter öffnet jede
// Adresse der App-Karte (docs/app-stand.md) am Handy (390 px) mit den erfundenen Daten und schaut ans ENDE der Seite. Dort muss ein nächster
// Schritt stehen: die Zeile «Weiter zu» (src/lib/nav/weiter.js), «Hängt zusammen mit», «Als Nächstes» oder ein Link auf eine andere Seite der
// App im letzten Stück der Seite. Reiter, Pfadzeile und Kopf zählen nicht (sie stehen oben); ein Link in einer zugeklappten Zeile auch nicht.
// Eine kurze Seite (höchstens anderthalb Bildschirme) ist ganz «Ende»: dort zählt jeder Link im Inhalt.
// Die Altliste tests/sackgassen-basis.json hält, was heute noch offen ist, je Adresse mit Grund. Sie wird nur kürzer: eine NEUE Seite ohne nächsten Schritt macht den
// Test sofort rot («gib der Seite einen nächsten Schritt»), eine behobene meldet sich als Hinweis. Kürzen: SACKGASSEN_UPDATE=1 (streicht nur).
import { test, expect } from './clock.js';
import { readFileSync, writeFileSync } from 'node:fs';
import { start } from './gesamttest/lib.js';
import { routen } from '../../scripts/impeccable-bericht.mjs';

const BASIS_DATEI = new URL('../sackgassen-basis.json', import.meta.url);
const ALLE = routen(readFileSync(new URL('../../docs/app-stand.md', import.meta.url), 'utf8'));
const ROUTES = process.env.SACKGASSEN_ONLY ? process.env.SACKGASSEN_ONLY.split(',') : ALLE; // a few addresses, to try the guard
test.skip(({ isMobile }) => !isMobile, 'the end of the page is measured on the phone (Noah\'s main device); the computer has the sidebar');
test.describe.configure({ mode: 'serial' });
test.setTimeout(process.env.SACKGASSEN_ONLY ? 3 * 60_000 : 40 * 60_000);

/** Heute is the start: it has its own ways (the cards are the next steps). */
const OHNE = new Set(['#/']);

/** Is there a next step at the end of the page? */
const messen = (page) =>
  page.evaluate(() => {
    const vis = (e) => { const b = e.getBoundingClientRect(); const cs = getComputedStyle(e); return b.width > 0 && b.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
    const main = document.querySelector('main');
    if (!main) return { schritt: false, grund: 'kein Inhalt' };
    const unten = main.getBoundingClientRect().bottom + scrollY;
    const kurz = main.getBoundingClientRect().height <= 1.5 * innerHeight;
    const ab = kurz ? -Infinity : unten - 1.5 * innerHeight;
    const zeile = [...main.querySelectorAll('[data-weiter], [data-verbindung], [data-als-naechstes]')].find(vis);
    if (zeile) return { schritt: true, grund: zeile.hasAttribute('data-weiter') ? 'Weiter zu' : 'Zeile' };
    const oben = (a) => !!a.closest('nav.pcrumbs, nav.crumbs, nav.crumb, nav.pathline, nav[data-pfadzeile], nav.ptabs, nav.psubs, [data-subtabs], [role="tablist"], .vd-head, header, dialog');
    const own = (a) => { const h = a.getAttribute('href') ?? ''; return h.startsWith('#/') && h !== location.hash; };
    const link = [...main.querySelectorAll('a[href]')].find((a) => own(a) && !oben(a) && vis(a) && a.getBoundingClientRect().bottom + scrollY >= ab);
    return { schritt: !!link, grund: link ? link.getAttribute('href') : kurz ? 'kurz, kein Link' : 'lang, kein Link am Ende' };
  });

test('Sackgassen-Waechter: am Ende jeder Seite steht ein naechster Schritt', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  errors.length = 0;
  expect(ALLE.length, 'a guard that reads nothing is no guard').toBeGreaterThan(150);
  const basis = JSON.parse(readFileSync(BASIS_DATEI, 'utf8'));
  const offen = new Set(Object.keys(basis.offen));
  const fehlt = [];
  for (const hash of ROUTES) {
    if (OHNE.has(hash)) continue;
    await page.goto(`./${hash}`);
    await page.reload();
    await page.locator('main').waitFor({ timeout: 20_000 });
    await page.waitForFunction(() => { const m = document.querySelector('main'); return !!m && m.innerText.trim().length > 0 && !m.querySelector('[aria-busy="true"]'); }, null, { timeout: 20_000 }).catch(() => {});
    // the end of a page is only known when its data has come: a page that is short while it loads and long afterwards would pass on its back link at the top
    // (Wackler 13.12.: #/ski/start, #/ski/check). So wait for the state «the layout stands still» (the height of the main part stays the same for ten frames), never a fixed time.
    await page.waitForFunction(
      () =>
        new Promise((done) => {
          let last = -1;
          let same = 0;
          const frame = () => {
            const h = document.querySelector('main')?.scrollHeight ?? 0;
            same = h === last ? same + 1 : 0;
            last = h;
            if (same >= 10) done(true);
            else requestAnimationFrame(frame);
          };
          frame();
        }),
      null,
      { timeout: 20_000 },
    ).catch(() => {});
    let m = await messen(page);
    // the links of a page come with its data: look again a few times before saying «dead end» (state, never a fixed wait)
    for (let i = 0; i < 4 && !m.schritt; i++) {
      await page.waitForFunction(() => !!document.querySelector('main [data-weiter], main [data-verbindung]'), null, { timeout: 1_000 }).catch(() => {});
      m = await messen(page);
    }
    if (process.env.SACKGASSEN_BERICHT) console.log(`… ${hash} ${JSON.stringify(m)}`);
    if (!m.schritt) fehlt.push(hash);
  }
  const neu = fehlt.filter((h) => !offen.has(h));
  const weg = ROUTES === ALLE ? [...offen].filter((h) => !fehlt.includes(h)) : [];
  if (weg.length) console.log(`SACKGASSEN: behoben, bitte aus tests/sackgassen-basis.json streichen (SACKGASSEN_UPDATE=1): ${weg.join(' | ')}`);
  if (process.env.SACKGASSEN_UPDATE && weg.length) {
    // only ever shorter: a page leaves the list, none comes in
    writeFileSync(BASIS_DATEI, `${JSON.stringify({ ...basis, offen: Object.fromEntries(Object.entries(basis.offen).filter(([h]) => !weg.includes(h))) }, null, 2)}\n`);
  }
  expect(neu, 'SACKGASSE: neue Seiten ohne nächsten Schritt am Ende (gib der Seite «Weiter zu» in src/lib/nav/weiter.js oder einen Link am Ende)').toEqual([]);
});
