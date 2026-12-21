// Bereich: Ganze App
// Bausteine-Wächter (Thread «Guss», Noah «1-5a» 01.12.2026, Test «App aus einem Guss», Paket «Bausteine», F7 bis F10): ein Roboter öffnet jede Adresse der
// App-Karte (docs/app-stand.md) mit den erfundenen Daten, auf Handy und Computer, und prüft die gemeinsamen Bausteine:
//   VELO:    die Velo-Wahl ist eine Chip-Reihe (BikeChips), höchstens eine je Seite, im oberen Teil der Seite (kein zweites Muster).
//   KNOPF:   ein Knopf, der etwas Neues anlegt, heisst «Neue/r/s Sache»; «hinzufügen», «anlegen» und «erstellen» stehen nur im Eingabefeld einer Liste.
//   LEER:    jede leere Liste (der Baustein Empty) hat einen Knopf oder einen Link.
//   LOSE:    ein leerer Satz ohne den Baustein Empty (Klassen «…empty», «…none», Eintrag «data-…-empty/-none») hat einen Knopf oder einen Link.
//   TITEL:   Titel von Karten sind 18 px halbfett, Titel von Abschnitten 21 px fett (der Seitentitel 32 px); keine dritte Grösse.
// Die Listen unten halten, was heute noch offen ist, mit Grund. Sie werden nur kürzer: ein NEUES Problem macht den Test sofort rot, ein behobenes meldet sich
// nur als Hinweis. Wer eine Seite behebt, streicht ihre Zeile.
import { test, expect } from './clock.js';
import { readFileSync } from 'node:fs';
import { start } from './gesamttest/lib.js';
import { routen } from '../../scripts/impeccable-bericht.mjs';

const ALLE = routen(readFileSync(new URL('../../docs/app-stand.md', import.meta.url), 'utf8'));
const ROUTES = process.env.BAUSTEINE_ONLY ? process.env.BAUSTEINE_ONLY.split(',') : ALLE; // BAUSTEINE_ONLY: a few addresses, to try the guard
test.describe.configure({ mode: 'serial' });
test.setTimeout(process.env.BAUSTEINE_ONLY ? 2 * 60_000 : 40 * 60_000);

/** Die zwei Stufen der Titel (px, Gewicht). Überschriften unter 16 px sind kleine Beschriftungen und zählen nicht; ein Seitentitel (h1) ist nie ein Kartentitel. */
export const STUFEN = ['18/600', '21/700'];
export const TITEL_AB = 16;
/** Wörter, die nur im Eingabefeld einer Liste stehen dürfen. */
export const VERBOTEN = /hinzufügen|anlegen|erstellen/i;

/** OFFEN: heute bekannte Fälle je Art, mit Grund. Nur kürzer werden. */
export const VELO_OFFEN = [
  '#/debrief/logbook', // Tourenbuch: die Velo-Reihe ist ein Filter zwischen Suche, Jahr und Stand und steht darum etwas tiefer
];
export const KNOPF_OFFEN = [
  '#/pack/vorschlag', // ein Knopf je vorgeschlagenem Teil («Poncho hinzufügen»): er legt nichts Neues an, er nimmt das Teil in die Liste; Wort wird mit der Seite «Vorschlag» geprüft
];
export const LEER_OFFEN = [
  '#/flow/act/meditation', // «Noch keine Playlist.»: der Knopf «+ Playlist» steht in derselben Zeile (Zeile statt Karte); wird auf Empty (klein) umgestellt
];
export const LOSE_OFFEN = [
  '#/flow/act/meditation/mehr', // Sterne-Block (MsBlock): «Noch kein Stern …» und «Noch nichts bei 80 %» als ruhige Sätze ohne Knopf; die Seite stand bisher in keiner Zeile von app-stand.md und wird erst jetzt gemessen (BewusstseinsSchule); wird mit MsBlock auf Empty (klein) umgestellt
  '#/flow/act/meditation', // «Noch keine Sitzung …»: ein ruhiger Satz über der Serie; wird auf Empty (klein) umgestellt
  '#/bikes?tab=care&view=wear', // «In dieser Zeit geht kein Teil zu Ende»: ein ruhiger Satz unter der Zeitwahl, die Handlung (anderen Zeitraum wählen) steht direkt darüber
  '#/gear/import', // Karte mit Satz und dem Knopf «Material-Liste wählen» (ein Datei-Feld, kein Link); wird auf Empty mit Knopf umgestellt
  '#/flow/week', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/me/ruhig/teilen', // dasselbe
  '#/me/alltag/kochen', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/me/alltag/menschen', // dasselbe
  '#/me/alltag/einkauf', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/tagebuch', // dasselbe: die erste Zeile des Tagebuchs
  '#/auswerten/woche', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/bikes?tab=care', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/calendar', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/debrief/pace', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/flow/challenges', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/flow/form', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/flow/ideen', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/flow/review', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/flow/training', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/gear/supplies', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/inbox/vorgaenge', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/live', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/me/abfragen', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/me/alltag/abos', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/me/data', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/me/insights', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/me/ki-projekte', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/me/mini', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/me/mini/abfahrt', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/me/mini/los', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/me/next', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/me/pros', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/me/regeln', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/me/reminders', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/stopps', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/trips/dreams', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/week', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
  '#/wetter', // leerer Satz ohne den Baustein Empty; wird Seite für Seite auf Empty mit Knopf oder Link umgestellt
];
/** Titel, die heute nicht in einer der zwei Stufen stehen: «Tag.Klasse Grösse/Gewicht», mit Grund. Nur kürzer werden. */
export const TITEL_OFFEN = [
  'h2.sk-title 21/800', // Ski-Plan: Titel einer Lawinenkarte in der eigenen Skitour-Schrift
  'h2.svelte-11lr02w 23/700', // Rennen: grosser Name im Kopf der nächsten Rennkarte (Titel einer Heldenkarte, nicht einer Karte)
  'h2.sentence 18/500', // Pace: ein Satz als Titel, kein Kartentitel
  'h2.rh-h 16/400', // Ruhig: Titel einer ganzen Zeile mit Erklärung
  'h2.rh-sub 16/600', // Ruhig: Untertitel einer Zeile
  'h3.uw-h3 16/600', // Unterwegs: Hör-Tipp im Livebildschirm (kommt mit Paket «Computer-Breite»/Unterwegs)
  'h3.ls-gh-w 16/400', // Gruppenkopf einer Liste auf dem Handy (ListGroup): der ganze Kopf ist ein Knopf, die Schrift erbt von ihm
  'h2.pa-title 32/600', // Was kommt: Name der App als Seitentitel-Zeile
  'h2.sh 24/600', // Abfahrt: Abschnittsköpfe im eigenen Blatt der kleinen App «Abfahrt» (24 px)
  'h2.sh 21/600', // Ideen: Abschnittskopf `.sh` der Seite Ideen, halbfett statt fett
  'h2.sh 16/600', // Challenges: Abschnittskopf `.sh` der Seite Challenges, 16 px
  'h3.sh 16/700', // Daten: Abschnittskopf `.sh` von Daten abgleichen, 16 px
  'h2.mh 16/600', // Ski: Kopf der Saison-Karten (`.mh`), 16 px
  'h2.h2 18/700', // Timer: Kopf der Schnellstarts und des Protokolls, fett
  'h2.title 18/700', // `.title` mit eigener Grösse 18 px (Packliste, Strom, Verpflegung): fett statt halbfett
  'h2.title 18/500', // Pflege: Titel «Vor …» einer Tour, mittel
  'h2 16/600', // Velo-Seiten Verkauf, Packen im Zug, Jahr: Überschrift mit 16 px
  'h2.svelte-pvfxz2 24/600', // Daten-Abfragen: Kopf mit 24 px
  'h2.svelte-11fy05v 24/600', // Alte Fitbit-Daten: Kopf der Einfuhr-Karte mit 24 px
  'h2 24/600', // Ich › Aussehen: Kopf «Seiten und Menü» mit 24 px
  'h2.lv 21.6/600', // Auswerten: Kopf «Bereitschaft», 21,6 px halbfett
  'h2.ovh 16/600', // Block-Prüfung: Kopf «Was sich geändert hat», 16 px
  'h2.pa-title 40/600', // Was kommt: Name der App als Seitentitel-Zeile (am Computer 40 px)
  'h2.ph 16/600', // Ski-Start: Kopf der Entscheidungspunkte, 16 px
  'h2.svelte-11ctakz 21/600', // Vergangene Touren: Kopf «In Zahlen», halbfett statt fett
  'h2.vn-t 21/600', // Neuigkeiten: Titel einer Neuigkeit
  'h2.wr-h 21/600', // Wochenrückblick: Kopf, halbfett statt fett
  'h3.gh 16/400', // Vergangene Touren: Gruppenkopf (ganzer Kopf ist ein Knopf, die Schrift erbt)
  'h3.nl-h3 16/600', // Neuland: Kopf des Kantons-Bingos, 16 px
  'h3.sub 16/600', // Blöcke aufräumen: Zwischenkopf, 16 px
  'h2.svelte-11lr02w 32/700', // Rennen: grosser Name im Kopf der nächsten Rennkarte (am Computer 32 px)
  'h2.as-h 21/600', // Assistent: Kopf «Frag die App», halbfett
  'h2.ag-h 21/600', // Assistent Gemini: Kopf «Frag Gemini», halbfett
  'h2.lh 18/400', // Kleiderschrank: Kopf einer Schicht, dünn
  'h2.svelte-v3nw0b 24/600', // Apple Health: Kopf der Einfuhr-Karte mit 24 px
];

const messen = (page) =>
  page.evaluate(() => {
    const txt = (e) => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();
    const vis = (e) => { const b = e.getBoundingClientRect(); const cs = getComputedStyle(e); return b.width > 0 && b.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
    const imFeld = (b) => { let e = b.parentElement; for (let i = 0; i < 3 && e; i++, e = e.parentElement) if (e.querySelector('input:not([type=checkbox]):not([type=radio]):not([type=file]), textarea, select')) return true; return false; };
    const main = document.querySelector('main');
    const h1 = [...main.querySelectorAll('h1')].find(vis);
    const h1b = h1?.getBoundingClientRect();
    const chips = [...main.querySelectorAll('[data-bike-chips]')].filter(vis);
    const knoepfe = [...main.querySelectorAll('button, a.btn, a[class*="btn"]')]
      .filter((b) => vis(b) && !b.closest('dialog, [role="dialog"]'))
      .map((b) => ({ t: txt(b) || b.getAttribute('aria-label') || '', a: b.getAttribute('aria-label') ?? '', feld: imFeld(b) }));
    const leer = [...main.querySelectorAll('[data-empty]')].filter(vis).map((e) => ({ t: txt(e).slice(0, 50), aktion: !!e.querySelector('a, button') }));
    const lose = [...main.querySelectorAll('p, div, li, span')]
      .filter((e) => vis(e) && !e.closest('[data-empty], dialog, [role="dialog"], .vd, [class*="sheet"]') && txt(e).length > 8 && txt(e).length < 400
        && (/(^|[-_ ])(empty|none)$/i.test([...e.classList].join(' ')) || [...e.attributes].some((a) => /^data-.*-(empty|none)$/.test(a.name)) || [...e.classList].some((c) => /(^|-)(empty|none)(-|$)/.test(c))))
      .filter((e) => !e.parentElement.closest('[data-empty]') && !e.querySelector('a, button'))
      .map((e) => ({ t: txt(e).slice(0, 50), k: `${e.tagName.toLowerCase()}.${[...e.classList].join('.')}` }));
    const titel = [...main.querySelectorAll('h2, h3')]
      .filter((h) => vis(h) && !h.matches('.sr, .sr-only') && h.getBoundingClientRect().height > 4 && !h.closest('dialog, [role="dialog"], [data-empty], .vd, .vd-head, [class*="sheet"]'))
      .map((h) => { const cs = getComputedStyle(h); return { t: txt(h).slice(0, 40), g: `${Math.round(parseFloat(cs.fontSize) * 10) / 10}/${cs.fontWeight}`, k: `${h.tagName.toLowerCase()}${h.className && typeof h.className === 'string' ? '.' + h.className.trim().split(/\s+/)[0] : ''}` }; });
    return {
      chips: chips.map((c) => ({ y: Math.round(c.getBoundingClientRect().top + scrollY), hoch: Math.round(c.getBoundingClientRect().height) })),
      titelY: h1b ? Math.round(h1b.bottom + scrollY) : null,
      knoepfe,
      leer,
      lose,
      titel,
      breite: document.documentElement.clientWidth,
    };
  });

test('Bausteine-Waechter: Velo-Wahl, Knopfwort, leere Listen und Titel auf jeder Adresse', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  errors.length = 0;
  const velo = [];
  const knopf = [];
  const leer = [];
  const lose = [];
  const titel = [];
  expect(ALLE.length, 'a guard that reads nothing is no guard').toBeGreaterThan(150);
  const verteilung = {};
  for (const hash of ROUTES) {
    await page.goto(`./${hash}`);
    await page.reload();
    await page.locator('main').waitFor({ timeout: 20_000 });
    await page.waitForFunction(() => { const m = document.querySelector('main'); return !!m && m.innerText.trim().length > 0 && !m.querySelector('[aria-busy="true"]'); }, null, { timeout: 20_000 }).catch(() => {});
    // A page that fetches its data later first shows «Lädt …» (Sammlung, Packen): measure only once no such line stands any more (at most 15 s, a page that never stops loading is measured as it stands).
    await page.waitForFunction(() => ![...document.querySelectorAll('main *')].some((e) => !e.children.length && e.getBoundingClientRect().height > 0 && getComputedStyle(e).visibility !== 'hidden' && e.textContent.trim().length < 80 && /^(Lädt|Lade[n]? |.*\b(wird|werden) geladen|.*lädt\b)/.test(e.textContent.trim())), null, { timeout: 15_000 }).catch(() => {});
    // Packen draws its sections one after the other without any «Lädt …»: measure once nothing has been added to or taken from the page for 1.5 s (state of the page, at most 15 s; a clock that only changes a text does not count).
    await page.evaluate(() => new Promise((done) => {
      const main = document.querySelector('main');
      let quiet; let limit;
      const end = () => { mo.disconnect(); clearTimeout(quiet); clearTimeout(limit); done(); };
      const mo = new MutationObserver(() => { clearTimeout(quiet); quiet = setTimeout(end, 1500); });
      mo.observe(main, { childList: true, subtree: true });
      quiet = setTimeout(end, 1500);
      limit = setTimeout(end, 15_000);
    }));
    await page.evaluate(() => scrollTo(0, 0));
    const m = await messen(page);
    if (m.chips.length > 1) velo.push(`${hash}: ${m.chips.length} Velo-Reihen`);
    for (const c of m.chips) {
      if (m.titelY != null && c.y - m.titelY > 420) velo.push(`${hash}: Velo-Reihe weit unten (${c.y - m.titelY} px unter dem Titel)`);
    }
    for (const b of m.knoepfe) if (!b.feld && VERBOTEN.test(`${b.t} ${b.a}`)) knopf.push(`${hash}: «${b.t || b.a}»`);
    for (const e of m.leer) if (!e.aktion) leer.push(`${hash}: «${e.t}» ohne Knopf oder Link`);
    for (const e of m.lose) lose.push(`${hash}: ${e.k} «${e.t}»`);
    for (const h of m.titel) {
      verteilung[h.g] = (verteilung[h.g] ?? 0) + 1;
      if (parseFloat(h.g) >= TITEL_AB && !STUFEN.includes(h.g)) titel.push(`${h.k} ${h.g}: ${hash} «${h.t}»`);
    }
    if (process.env.BAUSTEINE_BERICHT) console.log(`… ${hash} chips=${m.chips.length} knoepfe=${m.knoepfe.length} leer=${m.leer.length} titel=${m.titel.length}`);
  }
  if (process.env.BAUSTEINE_BERICHT) console.log(JSON.stringify({ verteilung, velo, knopf, leer, lose, titel }, null, 1));
  // KNOPF, VELO, LEER: «Adresse: Text»; TITEL: «Tag.Klasse Grösse/Gewicht: Adresse …» (die Liste hält Tag, Klasse und Stufe)
  const neu = (liste, offen) => liste.filter((z) => !offen.some((o) => z.startsWith(`${o}: `)));
  const weg = (liste, offen) => offen.filter((o) => !liste.some((z) => z.startsWith(`${o}: `)));
  const phone = info.project.name === 'phone';
  for (const [name, liste, offen] of [['VELO', velo, VELO_OFFEN], ['KNOPF', knopf, KNOPF_OFFEN], ['LEER', leer, LEER_OFFEN], ['LOSE', lose, LOSE_OFFEN], ['TITEL', titel, TITEL_OFFEN]]) {
    const w = weg(liste, offen);
    if (w.length && phone) console.log(`${name}: behoben, bitte aus der Liste streichen: ${w.join(' | ')}`);
    expect.soft(neu(liste, offen), `${name}: neue Probleme (schreib die Seite richtig oder trag sie mit Grund ein)`).toEqual([]);
  }
});
