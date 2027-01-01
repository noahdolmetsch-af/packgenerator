// Bereich: Aussehen und Bedienung
// Wächter «Handy-Dichte» (Noah «1-5a» 06.12.2026, Frage 3a «rot im PR, wenn eine Seite lockerer wird»): am Handy (390 und bei grosser Schrift 330) bleibt der
// erste Bildschirm voll. Je Adresse, mit den erfundenen Daten des Gesamttests, in Streifen zu 4 px über dem Inhalt (ohne Kopf und Reiterleiste):
//   1. «leer» = Streifen ohne Text, Knopf, Bild oder Symbol (Leerzeilen);
//   2. «halbleer» = Streifen, deren Inhalt vor 60 % der Breite endet (der Platz rechts bleibt ungenutzt);
//   3. Wörter auf dem ersten Bildschirm.
// tests/handy-dichte-basis.json hält je Adresse und Breite den Stand: leer und halbleer dürfen höchstens 4 Prozentpunkte über den Wert steigen, die Wörter nicht unter
// 90 % fallen. Wer eine Seite dichter baut, trägt den neuen Stand ein («Ratsche»): HANDY_DICHTE_UPDATE=1 npx playwright test tests/e2e/handy-dichte-waechter.spec.js --project=phone.
// Eine Seite, die hier fehlt, hat keine Grenze: neue Seiten gehören in ADRESSEN. Bausteine: src/lib/ui/ActionRow.svelte (Aktionsreihe), src/lib/ui/LinkRow.svelte (Linkreihe).
// Die Tippfläche bleibt am Handy 44 px (guard.spec.js); gespart wird an Leerzeilen und halbleeren Zeilen, nicht an der Fingergrösse.
import { test, expect } from './clock.js';
import { readFileSync, writeFileSync } from 'node:fs';
import { start, view } from './gesamttest/lib.js';

const ADRESSEN = [
  '#/', '#/week', '#/trips', '#/auswerten', '#/bikes', '#/quick', '#/pack', '#/gear', '#/me', '#/flow', '#/wetter',
  // die schlechtesten laut Messung vom 06.12.2026 (Ich › Telefon, Tourenpass, Ich › Tennis, Blöcke, Velo-Inspektion)
  '#/me/phone', '#/debrief/tourenpass', '#/me/tennis', '#/blocks', '#/bikes?tab=care&view=inspect',
  // «Meine ideale Woche» (Noah «1-5a» 19.12.2026)
  '#/me/idealwoche',
  // «Rennsetups» und «Bestes Material» (Noah «1a 2a 3a 4a 5a» 01.01.2027; die Basis folgt beim nächsten HANDY_DICHTE_UPDATE)
  '#/rennsetups', '#/bestes-material',
];
const BREITEN = [390, 330];
const BASIS_DATEI = new URL('../handy-dichte-basis.json', import.meta.url);
const BASIS = JSON.parse(readFileSync(BASIS_DATEI, 'utf8'));
const SPIELRAUM = 0.04;
const RATSCHE = 0.9;

/** Misst den ersten Bildschirm in Streifen zu 4 px (im Browser ausgeführt). */
const messen = () => {
  const W = innerWidth;
  const H = innerHeight;
  const main = document.querySelector('main');
  if (!main) return null;
  const top = Math.max(0, main.getBoundingClientRect().top);
  const tab = document.querySelector('nav.tabbar, nav.bottom, .bottombar, footer nav');
  const bottom = Math.min(H, tab ? tab.getBoundingClientRect().top : H - 64);
  const tinte = [];
  let woerter = 0;
  const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = n.textContent.trim();
    const el = n.parentElement;
    if (!text || !el || el.closest('script,style,[aria-hidden="true"],.sr,.sr-only,.visually-hidden')) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    let sichtbar = false;
    for (const r of range.getClientRects()) {
      if (r.width > 2 && r.height > 4 && r.bottom > top && r.top < bottom) {
        tinte.push([r.right, r.top, r.bottom]);
        sichtbar = true;
      }
    }
    if (sichtbar) woerter += text.split(/\s+/).length;
  }
  for (const e of main.querySelectorAll('button, a.btn, [role=button], input, select, textarea, img, svg, canvas')) {
    const cs = getComputedStyle(e);
    if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    const r = e.getBoundingClientRect();
    if (r.width > 6 && r.height > 6 && r.bottom > top && r.top < bottom && r.width < W) tinte.push([r.right, r.top, r.bottom]);
  }
  let streifen = 0;
  let leer = 0;
  let halb = 0;
  for (let y = top; y < bottom; y += 4) {
    streifen++;
    const treffer = tinte.filter((r) => r[1] < y + 4 && r[2] > y);
    if (!treffer.length) leer++;
    else if (Math.max(...treffer.map((r) => r[0])) < W * 0.6) halb++;
  }
  return { woerter, leer: +(leer / streifen).toFixed(3), halb: +(halb / streifen).toFixed(3) };
};

test('Handy-Dichte: leere und halbleere Zeilen am ersten Bildschirm werden nicht mehr', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'phone', 'Misst nur das Handy; der Computer hat dichte-waechter.spec.js.');
  test.setTimeout(10 * 60_000);
  await start(page, context, info);
  const fehler = [];
  const zahlen = {};
  for (const breite of BREITEN) {
    await page.setViewportSize({ width: breite, height: 844 });
    for (const hash of ADRESSEN) {
      await view(page, hash);
      await page.evaluate(() => scrollTo(0, 0));
      // wait until the numbers stand still (cards fill in one after the other): four equal readings in a row
      let letzte = JSON.stringify(await page.evaluate(messen));
      let gleich = 0;
      await expect.poll(async () => {
        const jetzt = JSON.stringify(await page.evaluate(messen));
        gleich = jetzt === letzte ? gleich + 1 : 0;
        letzte = jetzt;
        return gleich >= 4;
      }, { timeout: 30_000, intervals: [300] }).toBe(true);
      const m = JSON.parse(letzte);
      const schluessel = `${hash}@${breite}`;
      zahlen[schluessel] = m;
      const alt = BASIS[schluessel];
      if (!alt) continue;
      if (m.leer > alt.leer + SPIELRAUM) fehler.push(`${schluessel}: ${Math.round(m.leer * 100)} % Leerzeilen (Basis ${Math.round(alt.leer * 100)} %); die Seite ist lockerer geworden`);
      if (m.halb > alt.halb + SPIELRAUM) fehler.push(`${schluessel}: ${Math.round(m.halb * 100)} % halbleere Zeilen (Basis ${Math.round(alt.halb * 100)} %); Aktionsreihe oder Linkreihe benutzen`);
      if (m.woerter < alt.woerter * RATSCHE) fehler.push(`${schluessel}: ${m.woerter} Wörter auf dem ersten Bildschirm, Basis ${alt.woerter} (mindestens ${Math.floor(alt.woerter * RATSCHE)})`);
    }
  }
  if (process.env.HANDY_DICHTE_ZAHLEN) console.log(JSON.stringify(zahlen, null, 1));
  if (process.env.HANDY_DICHTE_UPDATE) {
    writeFileSync(BASIS_DATEI, `${JSON.stringify(zahlen, null, 2)}\n`);
    return;
  }
  expect(fehler, fehler.join('\n')).toEqual([]);
});
