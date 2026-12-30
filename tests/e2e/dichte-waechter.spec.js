// Bereich: Aussehen und Bedienung
// Wächter «Dichte» (Noah «1-5a» 01.12.2026, Frage 5a «rot im PR, wenn eine Seite weniger dicht wird»): am Computer (Maus, 1440×800, Noahs Mac mit
// Lesezeichenleiste) nutzen die Hauptseiten den Platz. Je Adresse, mit den erfundenen Daten des Gesamttests:
//   1. die Knöpfe haben die Höhe des Mausmodus (Mitte höchstens 40 px, nicht die 44 px des Fingers): wer wieder eine feste Höhe schreibt, fällt hier auf;
//   2. die Zeilen einer Liste sind höchstens 52 px hoch (Mitte);
//   3. tests/dichte-basis.json hält je Adresse den Stand (Wörter auf dem ersten Bildschirm, Knopf- und Zeilenhöhe): die Wörter dürfen nicht unter 90 %
//      ihres Werts fallen, Knopf und Zeile nicht über den Wert oder die Grenze (je nachdem, was höher ist: die Altlast darf bleiben, aber nicht wachsen).
//      Seiten, deren Inhalt schwankt (Heute, Packen), tragen den kleinsten gemessenen Wert ein. «Ratsche»: wer eine Seite dichter baut, trägt den neuen Stand ein: DICHTE_UPDATE=1 npx playwright test tests/e2e/dichte-waechter.spec.js.
// Die Stilprüfung (scripts/style-lint.mjs, Regeln `dichte` und `breite`) hält die Quelle sauber, dieser Test misst, was am Bildschirm ankommt.
// Das Handy hat keinen Mausmodus und wird hier nicht geprüft (Tippflächen: guard.spec.js, 44 px).
import { test, expect } from './clock.js';
import { readFileSync, writeFileSync } from 'node:fs';
import { start, view } from './gesamttest/lib.js';

const ADRESSEN = ['#/', '#/week', '#/trips', '#/auswerten', '#/bikes', '#/quick', '#/pack', '#/gear', '#/me', '#/flow', '#/wetter'];
const BASIS_DATEI = new URL('../dichte-basis.json', import.meta.url);
const BASIS = JSON.parse(readFileSync(BASIS_DATEI, 'utf8'));
const MAX_KNOPF = 40;
const MAX_ZEILE = 52;
const RATSCHE = 0.9;

/** Misst den ersten Bildschirm: Wörter, Mitte der Knopf- und der Zeilenhöhe (im Browser ausgeführt). */
const messen = () => {
  const VH = innerHeight;
  const main = document.querySelector('main');
  const hoehen = (sel) =>
    [...main.querySelectorAll(sel)]
      .filter((e) => {
        const r = e.getBoundingClientRect();
        return r.width > 8 && r.height > 8 && r.top < VH && r.bottom > 0 && getComputedStyle(e).visibility !== 'hidden';
      })
      .map((e) => Math.round(e.getBoundingClientRect().height))
      .sort((a, b) => a - b);
  const mitte = (a) => (a.length ? a[Math.floor(a.length / 2)] : 0);
  let woerter = 0;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = n.textContent.trim();
    const el = n.parentElement;
    if (!text || !el || el.closest('script,style,[aria-hidden="true"],.sr,.sr-only,.visually-hidden')) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    // the content of a closed fold (the ⋯ menu of the packing list) is skipped by the browser but may still report a place from an earlier
    // layout: only what is really drawn counts, else the same page counts 26 words more or less from one run to the next
    if (!el.checkVisibility()) continue;
    const r = el.getBoundingClientRect();
    if (r.top < VH && r.bottom > 0) woerter += text.split(/\s+/).length;
  }
  const knoepfe = hoehen('button, a.btn, [role=button]');
  const zeilen = hoehen('li, summary, [role=listitem]');
  return { woerter, knopf: mitte(knoepfe), knoepfe: knoepfe.length, zeile: mitte(zeilen), zeilen: zeilen.length };
};

test('Dichte am Computer: Knöpfe und Zeilen in Mausgrösse, dichte Seiten werden nicht lockerer', async ({ page, context }, info) => {
  test.skip(info.project.name === 'phone', 'Der Mausmodus gilt nur mit Maus; das Handy prüft guard.spec.js (44 px).');
  await page.setViewportSize({ width: 1440, height: 800 });
  await start(page, context, info);
  const fehler = [];
  const zahlen = {};
  for (const hash of ADRESSEN) {
    await view(page, hash);
    // wait until the numbers stand still (lists and cards fill in one after the other): four equal readings in a row
    let letzte = JSON.stringify(await page.evaluate(messen));
    let gleich = 0;
    await expect.poll(async () => {
      const jetzt = JSON.stringify(await page.evaluate(messen));
      gleich = jetzt === letzte ? gleich + 1 : 0;
      letzte = jetzt;
      return gleich >= 4;
    }, { timeout: 30_000, intervals: [300] }).toBe(true);
    const m = JSON.parse(letzte);
    zahlen[hash] = m;
    const alt = BASIS[hash] || {};
    const maxKnopf = Math.max(MAX_KNOPF, alt.knopf || 0);
    const maxZeile = Math.max(MAX_ZEILE, alt.zeile || 0);
    if (m.knoepfe >= 3 && m.knopf > maxKnopf) fehler.push(`${hash}: Knopfhöhe ${m.knopf} px (höchstens ${maxKnopf}, nur var(--tap) benutzen)`);
    if (m.zeilen >= 3 && m.zeile > maxZeile) fehler.push(`${hash}: Zeilenhöhe ${m.zeile} px (höchstens ${maxZeile}, var(--row) benutzen)`);
    const basis = alt.woerter;
    if (basis && m.woerter < basis * RATSCHE) fehler.push(`${hash}: ${m.woerter} Wörter auf dem ersten Bildschirm, Basis ${basis} (mindestens ${Math.floor(basis * RATSCHE)}); die Seite ist lockerer geworden`);
  }
  // Nach einem geplanten Umbau: den neuen Stand der dichten Seiten festhalten (und im PR sagen, warum)
  if (process.env.DICHTE_ZAHLEN) console.log(JSON.stringify(zahlen, null, 1));
  if (process.env.DICHTE_UPDATE) {
    const neu = Object.fromEntries(ADRESSEN.map((h) => [h, { woerter: zahlen[h].woerter, knopf: zahlen[h].knoepfe >= 3 ? zahlen[h].knopf : 0, zeile: zahlen[h].zeilen >= 3 ? zahlen[h].zeile : 0 }]));
    writeFileSync(BASIS_DATEI, `${JSON.stringify(neu, null, 2)}\n`);
    return;
  }
  expect(fehler, fehler.join('\n')).toEqual([]);
});
