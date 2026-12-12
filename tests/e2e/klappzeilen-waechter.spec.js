// Bereich: Ganze App
// Klappzeilen-Wächter (Thread «Guss», better-interface-Fund B-01 vom 07.12.2026, Noah «Freigeben»): ein Roboter öffnet jede Adresse der App-Karte
// (docs/app-stand.md) mit den erfundenen Daten, auf Handy und Computer, und prüft, dass jede zugeklappte Zeile (`details > summary`) ein sichtbares
// Zeichen hat, dass dahinter etwas liegt: den Pfeil der Zeile `KlappZeile` (src/lib/ui/KlappZeile.svelte, wie «Gut zu wissen» auf Heute), einen eigenen
// Pfeil im Inhalt (ein Symbol). Die kleine Pfeil-Marke des Browsers zählt seit dem Navigationstest vom 12.12.2026 nicht mehr (sie steht links, ist klein und sieht anders aus als alle anderen). Knöpfe in Form einer Zeile (`.btn`) und reine Symbole mit Namen zählen nicht.
// Die Liste unten hält, was heute noch offen ist, mit Grund. Sie wird nur kürzer: eine NEUE Zeile ohne Pfeil macht den Test sofort rot, eine behobene
// meldet sich nur als Hinweis. Wer eine Seite behebt, streicht ihre Zeile.
import { test, expect } from './clock.js';
import { readFileSync } from 'node:fs';
import { start } from './gesamttest/lib.js';
import { routen } from '../../scripts/impeccable-bericht.mjs';

const ALLE = routen(readFileSync(new URL('../../docs/app-stand.md', import.meta.url), 'utf8'));
const ROUTES = process.env.KLAPP_ONLY ? process.env.KLAPP_ONLY.split(',') : ALLE; // KLAPP_ONLY: a few addresses, to try the guard
test.describe.configure({ mode: 'serial' });
test.setTimeout(process.env.KLAPP_ONLY ? 2 * 60_000 : 40 * 60_000);

/** OFFEN: heute bekannte Zeilen ohne Pfeil, «Adresse»: Grund. Nur kürzer werden. */
export const KLAPP_OFFEN = [];

const messen = (page) =>
  page.evaluate(() => {
    const vis = (e) => { const b = e.getBoundingClientRect(); const cs = getComputedStyle(e); return b.width > 0 && b.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
    const has = (c) => !!c && c !== 'none' && c !== 'normal';
    const out = [];
    let alle = 0;
    for (const s of document.querySelectorAll('details > summary')) {
      if (!vis(s)) continue;
      if (s.classList.contains('btn') || s.hasAttribute('aria-label')) continue; // ein Knopf in Zeilenform oder ein Symbol mit Namen
      alle++;
      const symbol = !!s.querySelector('svg');
      const fuer = has(getComputedStyle(s, '::before').content) || has(getComputedStyle(s, '::after').content);
      if (!symbol && !fuer) out.push((s.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 50));
    }
    return { alle, ohne: out };
  });

test('Klappzeilen-Waechter: jede zugeklappte Zeile hat einen Pfeil auf jeder Adresse', async ({ page, context }, info) => {
  const errors = await start(page, context, info);
  errors.length = 0;
  const ohne = [];
  let gesehen = 0;
  expect(ALLE.length, 'a guard that reads nothing is no guard').toBeGreaterThan(150);
  for (const hash of ROUTES) {
    await page.goto(`./${hash}`);
    await page.reload();
    await page.locator('main').waitFor({ timeout: 20_000 });
    await page.waitForFunction(() => { const m = document.querySelector('main'); return !!m && m.innerText.trim().length > 0 && !m.querySelector('[aria-busy="true"]'); }, null, { timeout: 20_000 }).catch(() => {});
    await page.evaluate(() => scrollTo(0, 0));
    const m = await messen(page);
    gesehen += m.alle;
    if (process.env.KLAPP_BERICHT) console.log(`… ${hash} zeilen=${m.alle} ohne=${m.ohne.length}`);
    for (const t of m.ohne) ohne.push(`${hash}: «${t}»`);
  }
  expect(gesehen, 'the guard saw folded rows (else it measures nothing)').toBeGreaterThan(20);
  const neu = (liste, offen) => liste.filter((z) => !offen.some((o) => z.startsWith(`${o}: `)));
  const weg = (liste, offen) => offen.filter((o) => !liste.some((z) => z.startsWith(`${o}: `)));
  const phone = info.project.name === 'phone';
  if (process.env.KLAPP_BERICHT) console.log(JSON.stringify({ gesehen, ohne }, null, 1));
  const w = weg(ohne, KLAPP_OFFEN);
  if (w.length && phone) console.log(`KLAPP: behoben, bitte aus der Liste streichen: ${w.join(' | ')}`);
  expect(neu(ohne, KLAPP_OFFEN), 'KLAPP: neue Zeilen ohne Pfeil (nimm KlappZeile oder trag die Adresse mit Grund ein)').toEqual([]);
});
