// Bereich: Ganze App
// Hilfe-Wächter (Thread «Guss», Noah «1-5a» 01.12.2026, Test «App aus einem Guss», Paket «Hilfe und Inhalt zuerst», F4 bis F6): ein Roboter öffnet jede
// Adresse der App-Karte (docs/app-stand.md) mit den erfundenen Daten, auf Handy und Computer, und prüft, dass der Inhalt zuerst steht:
//   HILFE:   höchstens eine Hilfezeile «Was du hier tun kannst» je Seite, und nie eine Einstiegskarte «So geht's» auf der Seite (die Hilfe steht im «?»-Fenster).
//   ABSATZ:  im ersten Bildschirm steht kein Absatz über 160 Zeichen zwischen Titel und Inhalt (ein Satz unter dem Titel; der Rest ans Seitenende).
//   AUSGANG: jede Seite hat einen Weg weiter: «Weiter zu», einen Reiter, eine Liste mit Zielen oder einen Link auf eine andere Seite im Inhalt.
// Die Listen unten halten, was heute noch offen ist, mit Grund. Sie werden nur kürzer: ein NEUES Problem macht den Test sofort rot, ein behobenes meldet sich
// nur als Hinweis. Wer eine Seite behebt, streicht ihre Zeile.
import { test, expect } from './clock.js';
import { readFileSync } from 'node:fs';
import { start } from './gesamttest/lib.js';
import { routen } from '../../scripts/impeccable-bericht.mjs';

const ALLE = routen(readFileSync(new URL('../../docs/app-stand.md', import.meta.url), 'utf8'));
const ROUTES = process.env.HILFE_ONLY ? process.env.HILFE_ONLY.split(',') : ALLE; // HILFE_ONLY: a few addresses, to try the guard
test.describe.configure({ mode: 'serial' });
test.setTimeout(process.env.HILFE_ONLY ? 2 * 60_000 : 40 * 60_000);

/** Ein Absatz im ersten Bildschirm ist höchstens so lang (Zeichen). */
export const ABSATZ_MAX = 160;

const ROUTEN_OHNE_LINK = new Set(); // a page that is known to have no link: the guard does not wait for one

/** OFFEN: heute bekannte Fälle je Art, mit Grund. Nur kürzer werden. */
export const HILFE_OFFEN = [];
export const ABSATZ_OFFEN = [
  '#/trips/dreams', // Träume: der Hilfetext steht schon am Seitenende («Träume zuerst», 24.11.2026); nur auf der leeren Seite liegt er im ersten Bildschirm
];
export const AUSGANG_OFFEN = [
  '#/me/mini/abfahrt', // kleine App mit eigenem Symbol auf dem Startbildschirm: bewusst eine Seite für sich, der Weg zurück ist die Pfadzeile
  '#/me/mini/los', // dasselbe: kleine App, eine Seite für sich
  '#/pack', // Tour-Seite: ihre Wege sind die Reiter (Knöpfe), keine Links; Paket 3 «Bausteine» ordnet den Tour-Kopf
  '#/tour/t', // Tour-Seite ohne Tour in der Prüfung: die Seite zeigt den Hinweis «Tour nicht gefunden»
];

const messen = (page, max) =>
  page.evaluate((limit) => {
    const txt = (e) => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();
    const vis = (e) => { const b = e.getBoundingClientRect(); const cs = getComputedStyle(e); return b.width > 0 && b.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
    const main = document.querySelector('main');
    const h1 = [...main.querySelectorAll('h1')].find(vis);
    const screenH = window.innerHeight;
    // an Absatz = a <p> straight in the page (not in a card, a list, a button, a dialog, a details or a table), long, and in the first screen
    const absaetze = [...main.querySelectorAll('p')]
      .filter((p) => vis(p) && !p.closest('li, button, dialog, details, table, nav, label, [role="dialog"], [data-seiteninhalt-line], [data-empty], [data-help-more], .src, .card, .tile, section[class]') && txt(p).length > limit)
      .filter((p) => p.getBoundingClientRect().top + scrollY < screenH && (!h1 || p.getBoundingClientRect().top >= h1.getBoundingClientRect().top))
      .map((p) => txt(p).slice(0, 60));
    const own = (a) => { const h = a.getAttribute('href') ?? ''; return h.startsWith('#/') && h !== location.hash; };
    const crumb = (a) => !!a.closest('nav.pcrumbs, nav.crumbs, nav.crumb, nav.pathline, nav[data-pfadzeile], .vd-head, header');
    // «Eine Ebene» (Noah 06.12.2026 «ja»): on a computer the pages of the open tab stand nested in the sidebar (data-side-subs) and no row of chips stands in the page any more: that list is the way on
    // the row of the tab itself counts too: on the last page of a tab (Velos › Pflege › Werkstatt) the nested list holds only the open page, and «Pflege» above it is the way on
    const side = [...document.querySelectorAll('.side [data-side-subs] a, .side li:has(> [data-side-subs]) > a')].filter((a) => vis(a) && own(a)).length;
    const links = [...main.querySelectorAll('a')].filter((a) => vis(a) && own(a) && !crumb(a)).length + side;
    const buttons = [...main.querySelectorAll('button')].filter((b) => vis(b)).length;
    return {
      zeilen: main.querySelectorAll('[data-seiteninhalt-line]').length,
      karten: main.querySelectorAll('section[data-intro]').length,
      absaetze,
      weiter: main.querySelectorAll('[data-weiter], [data-verbindung]').length,
      links,
      buttons,
    };
  }, max);

test('Hilfe-Waechter: eine Hilfezeile, kein Absatz vor dem Inhalt, ein Ausgang auf jeder Adresse', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  errors.length = 0;
  const hilfe = [];
  const absatz = [];
  const ausgang = [];
  expect(ALLE.length, 'a guard that reads nothing is no guard').toBeGreaterThan(150);
  for (const hash of ROUTES) {
    await page.goto(`./${hash}`);
    await page.reload();
    await page.locator('main').waitFor({ timeout: 20_000 });
    await page.waitForFunction(() => { const m = document.querySelector('main'); return !!m && m.innerText.trim().length > 0 && !m.querySelector('[aria-busy="true"]'); }, null, { timeout: 20_000 }).catch(() => {});
    await page.evaluate(() => scrollTo(0, 0));
    let m = await messen(page, ABSATZ_MAX);
    // the links of a page come with its data: look a few times before saying «no way on» (state, never a fixed wait)
    for (let i = 0; i < 6 && !m.weiter && m.links === 0 && !ROUTEN_OHNE_LINK.has(hash); i++) {
      await page.waitForFunction(() => [...document.querySelectorAll('main a')].some((a) => (a.getAttribute('href') ?? '').startsWith('#/') && a.getAttribute('href') !== location.hash && !a.closest('nav.pcrumbs, nav.crumbs, nav.crumb, nav.pathline, nav[data-pfadzeile], .vd-head, header') && a.getBoundingClientRect().width > 0), null, { timeout: 1_500 }).catch(() => {});
      m = await messen(page, ABSATZ_MAX);
    }
    if (process.env.HILFE_BERICHT) console.log(`… ${hash} ${JSON.stringify(m)}`);
    if (m.zeilen > 1) hilfe.push(`${hash}: ${m.zeilen} Hilfezeilen`);
    if (m.karten > 0) hilfe.push(`${hash}: Einstiegskarte auf der Seite`);
    if (m.absaetze.length) absatz.push(`${hash}: «${m.absaetze[0]}…»`);
    if (!m.weiter && m.links === 0 && hash !== '#/') ausgang.push(`${hash}: kein Weg weiter`);
  }
  const neu = (liste, offen) => liste.filter((z) => !offen.some((o) => z.startsWith(`${o}: `)));
  const weg = (liste, offen) => offen.filter((o) => !liste.some((z) => z.startsWith(`${o}: `)));
  const bericht = { hilfe, absatz, ausgang };
  if (process.env.HILFE_BERICHT) console.log(JSON.stringify(bericht, null, 1));
  const phone = info.project.name === 'phone';
  for (const [name, liste, offen] of [['HILFE', hilfe, HILFE_OFFEN], ['ABSATZ', absatz, ABSATZ_OFFEN], ['AUSGANG', ausgang, AUSGANG_OFFEN]]) {
    const w = weg(liste, offen);
    if (w.length && phone) console.log(`${name}: behoben, bitte aus der Liste streichen: ${w.join(' | ')}`);
    expect(neu(liste, offen), `${name}: neue Probleme (schreib die Seite richtig oder trag sie mit Grund ein)`).toEqual([]);
  }
});
