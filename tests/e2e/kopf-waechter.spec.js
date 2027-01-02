// Bereich: Ganze App
// Kopf-Wächter (Thread «Guss», Noah «1-5a» 01.12.2026, Test «App aus einem Guss», Paket «Kopf», F1 bis F3 und F11): ein Roboter öffnet jede Adresse der
// App-Karte (docs/app-stand.md) mit den erfundenen Daten, auf Handy und Computer, und prüft den Kopf der Seite:
//   PFAD:   höchstens eine Pfadzeile, höchstens drei Stufen mit der Seite selbst, kein Wort doppelt, am Computer ist die erste Stufe der Ort der Seitenleiste.
//   TITEL:  zwei verschiedene Seiten tragen nie denselben grossen Titel (Adressen derselben Seite stehen in GLEICHE_SEITE).
//   HOEHE:  am Handy beginnt der Titel höchstens 200 px unter dem oberen Rand (Orte-Leiste, Reiter, Chips, dann der Titel).
//   STERN:  jede Seite mit eigener Adresse hat den Favoriten-Stern, rechts in der Titelzeile (Heute und Favoriten selbst ausgenommen).
// Die Listen unten halten, was heute noch offen ist. Sie werden nur kürzer: ein NEUES Problem macht den Test sofort rot («schreib die Seite richtig»),
// ein behobenes meldet sich nur als Hinweis. Wer eine Seite behebt, streicht ihre Zeile.
import { test, expect } from './clock.js';
import { readFileSync } from 'node:fs';
import { start } from './gesamttest/lib.js';
import { routen } from '../../scripts/impeccable-bericht.mjs';

const ALLE = routen(readFileSync(new URL('../../docs/app-stand.md', import.meta.url), 'utf8'));
const ROUTES = process.env.KOPF_ONLY ? process.env.KOPF_ONLY.split(',') : ALLE; // KOPF_ONLY: a few addresses, to try the guard
test.describe.configure({ mode: 'serial' });
test.setTimeout(process.env.KOPF_ONLY ? 2 * 60_000 : 40 * 60_000);

/** Adressen, die dieselbe Seite zeigen (eine alte oder eine Ansicht): sie dürfen denselben Titel tragen. */
export const GLEICHE_SEITE = [
  ['#/auswerten/sportjahr', '#/flow/auswertung'],
  ['#/day/abhaken', '#/flow'],
  ['#/flow/sport/act', '#/flow/sports'],
  ['#/flow/wochenplan', '#/flow/wochenplan?view=std'],
  ['#/gear?tab=wishlist', '#/gear?view=wish'],
  ['#/gear', '#/gear?view=home', '#/gear?tab=tidy'], // «view=home» zeigt nur die Ansicht «Bleibt zu Hause» derselben Material-Seite (Rückblick-Frage «Darf das zu Hause bleiben?», PR 2516); «tab=tidy» ist die Hilfe «Material in Ordnung bringen» auf derselben Seite unter ihrem Titel (PR 2580, wie Wiegen und Inventur)
  ['#/me', '#/me?wohnort'],
  ['#/auswerten/woche', '#/flow/review', '#/auswerten/woche?teil=verlauf'], // «teil=verlauf» springt nur zur Karte «Haken-Verlauf» derselben Seite (Link nach dem Abhaken)
  ['#/pack/templates', '#/pack/templates?von=mitnehmen'], // «von=mitnehmen» merkt nur, unter welchem Reiter die Seite steht (Velos und Material › Mitnehmen)
  ['#/flow/act/meditation/log', '#/flow/act/meditation/log?view=protokoll'], // «view=protokoll» ist nur der Reiter «Protokoll» (Tabelle aller Meditationen) derselben Seite «Sitzungen»; «Übersicht» und «Liste» sind die anderen Reiter (PR 2680)
  ['#/hoeren', '#/hoeren?tab=radio', '#/hoeren?tab=buecher', '#/hoeren?tab=videos', '#/hoeren?tab=uebungen', '#/hoeren?tab=favoriten'], // Hören: die Reiter «Favoriten · Podcasts · Radio · Videos · Hörbücher · Übungen» (Favoriten: Noah 20.12.2026) sind dieselbe Seite (Noah «5a» 19.12.2026), der Titel bleibt «Hören»
  ['#/notes', '#/notes?cleanup=1'], // «cleanup=1» öffnet nur das Fenster «Notizen aufräumen» über derselben Seite Notizen (Notizen-Nachrunde, Paket «Aufräumen»)
  ['#/inspiration', '#/inspiration?thema=ski'], // «thema=» öffnet nur die Ansicht «Vorschläge der App» zu einem Thema, die Seite bleibt dieselbe
  ['#/assistent', '#/assistent?von=fragen'], // «von=fragen» merkt nur, woher man kam
  ['#/me/wohl', '#/me/wohl?offen=jahr'], // «offen=» klappt nur eine Gruppe der Seite auf (Foto-Gruss, Neuland-Zeile, Fundliste verlinken so, PR 2101), die Seite bleibt dieselbe
  ['#/kurse/anlagen', '#/kurse/anlagen/depot', '#/kurse/anlagen/wunschliste', '#/kurse/anlagen/zahlen', '#/kurse/portfolio', '#/kurse/wunschliste', '#/kurse/bestand'], // «Meine Anlagen» (Noah 06.12.2026 «3a»): eine Seite mit drei Teilen; die alten Adressen zeigen denselben Teil
  ['#/kurse/gold', '#/kurse/entscheidung'], // die Entscheidung steht am Ende der Seite Gold; die alte Adresse springt dorthin
  ['#/me/ruhig', '#/me/ruhig/weniger', '#/me/ruhig/versuche', '#/me/ruhig/herkunft', '#/me/ruhig/spaeter', '#/me/ruhig/bedeutung', '#/me/ruhig/koennen', '#/me/ruhig/teilen', '#/me/ruhig/zahlen', '#/me/ruhig/belege', '#/me/ruhig/aus'], // «Ruhig und persönlich» (Navigationstest 13.12.2026, Vorschlag 5): eine Seite mit zehn Zeilen; die alten Adressen öffnen sie mit der Zeile offen
  ['#/features', '#/me/handbook', '#/me/karte'], // «Funktionsverzeichnis eine Seite» (Noah «1a» 19.12.2026): Handbuch und Karte der App sind Ansichten von «Hilfe und Funktionen»
  ['#/me/ideen', '#/trips/dreams'], // «Träume und Wünsche» ist eine Seite mit Reitern (Noah «1a» 30.12.2026, PR 2790): «Alle · Wunschliste · Ideen» (#/me/ideen) und «Träume» (#/trips/dreams) tragen dieselbe Reiterzeile und denselben Titel
  ['#/me/reminders', '#/me/push', '#/me/hinweise'], // «Erinnerungen eine Seite» (Noah «2a» 19.12.2026): In der App, Aufs Handy und Hinweise sind Zeilen derselben Seite
  ['#/trips/vorschlaege', '#/trips/vorschlaege/ski', '#/trips/vorschlaege/sk-', '#/trips/vorschlaege/own-'], // eine Seite, zwei Sportarten: der Umschalter «Mountainbike | Skitouren» wechselt die Ansicht, der Titel bleibt (PR 2001); «sk-» ist die Ski-Route, die es nicht mehr gibt; «own-» ist die Seite der eigenen Route einer Tour (PR 2419), dieselbe Seite wie ein Vorschlag
];
/** Seiten ohne Stern: Heute, Favoriten selbst, eine Seite, die es ohne Tour nicht gibt. */
export const OHNE_STERN = new Set(['#/', '#/quick', '#/tour/t']);
/** Am Handy liegt der Titel höchstens so tief (px). */
export const TITEL_MAX_HANDY = 200;

/** OFFEN: heute bekannte Fälle je Art. Nur kürzer werden. */
export const PFAD_OFFEN = [];
export const TITEL_OFFEN = [];
export const HOEHE_OFFEN = [
  '#/jahr', // Vollbild-Bildgeschichte (dunkle Fläche, kein Seitenkopf): der Titel steht mitten im Bild, so gewollt
  '#/ride', // Unterwegs: Zustandszeile und die Knöpfe «Tour beenden» und «Notfall» stehen bewusst über dem Tournamen (Tour-Seite, Paket 3 «Bausteine»)
];
export const STERN_OFFEN = [
  '#/debrief/technik', // Handy: der Titel ist so lang, dass er die ganze Zeile füllt (Text bis 369 von 374 px); der Stern hat dort keinen Platz ohne Buchstaben zu decken und sitzt darüber (Noah «1a» 01.01.2027)
  '#/trips/compare', // Handy: dasselbe, der Titel füllt die Zeile
  '#/ride', // Unterwegs: dasselbe Tour-Kopf-Bauteil (je nach Zustand der Tour sitzt der Stern schon richtig, darum nur ein Hinweis, wenn er behoben scheint)
];

const norm = (s) => (s ?? '').replace(/\s+/g, ' ').trim().toLowerCase();

const messen = (page) =>
  page.evaluate(() => {
    const txt = (e) => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();
    const vis = (e) => { const b = e.getBoundingClientRect(); const cs = getComputedStyle(e); return b.width > 0 && b.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
    const main = document.querySelector('main');
    const navs = [...main.querySelectorAll('nav.pcrumbs, nav.crumbs, nav.crumb, nav.pathline, nav[data-pfadzeile]')].filter(vis);
    const paths = navs.map((n) => ({
      back: !!n.querySelector('[data-crumb-back]'),
      steps: [...n.querySelectorAll('a, [aria-current]')].filter((a) => vis(a) && !a.hasAttribute('data-crumb-back') && !a.closest('[data-verbindung]')).map((a) => txt(a)),
    }));
    const h1 = [...main.querySelectorAll('h1')].find(vis);
    const side = document.querySelector('aside.side');
    const me = side?.querySelector('a.mecard[aria-current="page"]');
    const place = txt(side?.querySelector('.pl.on .pn')) || (me ? txt(me.querySelector('.tx b')) : '');
    const hb = h1?.getBoundingClientRect();
    // a page can hold several stars (one per card): the one that counts is the one nearest to the title
    const mid = (e) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; };
    const stars = [...document.querySelectorAll('[data-pinview], [data-pinmark], [data-fav-star]')].filter((e) => vis(e));
    const star = hb ? stars.sort((a, b) => Math.abs(mid(a) - (hb.top + hb.height / 2)) - Math.abs(mid(b) - (hb.top + hb.height / 2)))[0] : stars[0];
    const sb = star?.getBoundingClientRect();
    return {
      paths,
      place,
      title: txt(h1),
      titelY: hb ? Math.round(hb.top + scrollY) : null,
      stern: sb ? { x: Math.round(sb.left + sb.width / 2), y: Math.round(sb.top + sb.height / 2 + scrollY) } : null,
      titel: hb ? { l: Math.round(hb.left), t: Math.round(hb.top + scrollY), b: Math.round(hb.bottom + scrollY) } : null,
      breite: document.documentElement.clientWidth,
    };
  });

test('Kopf-Waechter: Pfad, Titel, Hoehe und Stern auf jeder Adresse', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  errors.length = 0;
  const phone = info.project.name === 'phone';
  const pfad = [];
  const hoehe = [];
  const stern = [];
  const titel = new Map();

  expect(ALLE.length, 'a guard that reads nothing is no guard').toBeGreaterThan(150);
  for (const hash of ROUTES) {
    await page.goto(`./${hash}`);
    await page.reload(); // what a link or a bookmark shows: the place of the page, not «where you came from»
    await page.locator('main').waitFor({ timeout: 20_000 });
    await page.waitForFunction(() => { const m = document.querySelector('main'); return !!m && m.innerText.trim().length > 0 && !m.querySelector('[aria-busy="true"]'); }, null, { timeout: 20_000 }).catch(() => {});
    // the title and (after it) the star are drawn a moment after the page (PinMarks): wait for the state, never for a fixed time
    await page.waitForFunction(() => [...document.querySelectorAll('main h1')].some((h) => h.getBoundingClientRect().height > 0), null, { timeout: 3_000 }).catch(() => {});
    if (!OHNE_STERN.has(hash)) await page.waitForFunction(() => [...document.querySelectorAll('[data-pinview], [data-pinmark], [data-fav-star]')].some((e) => e.getBoundingClientRect().width > 0), null, { timeout: 4_000 }).catch(() => {});
    await page.evaluate(() => scrollTo(0, 0)); // some pages jump down to a card; the title and its star stand at the top
    let m = await messen(page);
    for (let i = 0; i < 6 && !m.stern && !OHNE_STERN.has(hash); i++) {
      await page.waitForFunction(() => [...document.querySelectorAll('[data-pinview], [data-pinmark], [data-fav-star]')].some((e) => e.getBoundingClientRect().top >= 0 && e.getBoundingClientRect().width > 0), null, { timeout: 1_500 }).catch(() => {});
      m = await messen(page);
    }
    if (process.env.KOPF_BERICHT) console.log(`… ${hash}`);
    // PFAD
    const fehler = [];
    if (m.paths.length > 1) fehler.push(`${m.paths.length} Pfadzeilen`);
    for (const p of m.paths) {
      if (p.steps.length > 3) fehler.push(`${p.steps.length} Stufen: ${p.steps.join(' › ')}`);
      const seen = new Set();
      for (const s of p.steps) {
        if (seen.has(norm(s))) fehler.push(`«${s}» doppelt: ${p.steps.join(' › ')}`);
        seen.add(norm(s));
      }
      if (!phone && m.place && !p.back && p.steps[0] && norm(p.steps[0]) !== norm(m.place)) fehler.push(`beginnt mit «${p.steps[0]}», die Leiste sagt «${m.place}»`);
    }
    if (fehler.length) pfad.push(`${hash}: ${fehler.join(' · ')}`);
    // TITEL
    if (m.title) titel.set(hash, m.title);
    // HOEHE
    if (phone && m.titelY != null && m.titelY > TITEL_MAX_HANDY) hoehe.push(`${hash}: Titel bei ${m.titelY} px`);
    // STERN
    if (!OHNE_STERN.has(hash)) {
      if (!m.stern) stern.push(`${hash}: kein Stern`);
      else if (m.titel && (m.stern.y < m.titel.t - 30 || m.stern.y > m.titel.b + 30)) stern.push(`${hash}: Stern nicht in der Titelzeile (Stern ${m.stern.y}, Titel ${m.titel.t} bis ${m.titel.b})`);
      else if (m.titel && m.stern.x < m.titel.l + 24) stern.push(`${hash}: Stern links vom Titel (${m.stern.x})`);
      // Noah «1a» 01.01.2027 (Impeccable-Test Vorlagen): am Handy steht der Stern auf der Titelzeile, nie in der Zeile darunter (vorher bis 30 px daneben erlaubt)
      else if (phone && m.titel && (m.stern.y < m.titel.t - 6 || m.stern.y > m.titel.b + 6)) stern.push(`${hash}: Stern am Handy nicht auf der Titelzeile (Stern ${m.stern.y}, Titel ${m.titel.t} bis ${m.titel.b})`);
    }
  }

  // TITEL: derselbe Titel auf zwei Seiten
  const nach = new Map();
  for (const [hash, t] of titel) nach.set(norm(t), [...(nach.get(norm(t)) ?? []), hash]);
  const gleich = [];
  for (const [t, hashes] of nach) {
    if (hashes.length < 2) continue;
    const eine = GLEICHE_SEITE.some((g) => hashes.every((h) => g.includes(h)));
    if (!eine) gleich.push(`«${t}»: ${hashes.join(', ')}`);
  }

  const bericht = { pfad, titel: gleich, hoehe, stern };
  if (process.env.KOPF_BERICHT) console.log(JSON.stringify(bericht, null, 1));
  const neu = (liste, offen) => liste.filter((z) => !offen.some((o) => z.startsWith(`${o}: `)));
  const weg = (liste, offen) => offen.filter((o) => !liste.some((z) => z.startsWith(`${o}: `)));
  for (const [name, liste, offen] of [['PFAD', pfad, PFAD_OFFEN], ['TITEL', gleich, TITEL_OFFEN], ['HOEHE', hoehe, HOEHE_OFFEN], ['STERN', stern, STERN_OFFEN]]) {
    const w = weg(liste, offen);
    if (w.length && phone) console.log(`${name}: behoben, bitte aus der Liste streichen: ${w.join(' | ')}`);
    expect(neu(liste, offen), `${name}: neue Probleme (schreib die Seite richtig oder trag sie mit Grund ein)`).toEqual([]);
  }
});
