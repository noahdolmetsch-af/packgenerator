/**
 * «Kursblick» ruhiger Wochensatz (Noah «1a 2a 3a 4a 5b» 19.12.2026, thread «Kursblick mit ruhigem Wochensatz», `docs/decisions/kursblick-wochensatz.md`):
 * once a week one calm sentence «what moved», by fixed rules, worked out on the device. No AI, no text about events (Noah «nein»
 * 07.12.2026), no message to the phone (Noah «nein» 23.11.2026). Pure helpers (no screen, no database, no clock), tested in
 * tests/kurse-wochensatz.test.js; the words are in satztext.js, the page piece is Wochensatz.svelte.
 *
 * The week is the fixed Friday-to-Friday week of woche.js (the same numbers as the card «The week in numbers»). The market sentence
 * takes the first rule that fits:
 *   1. a move of more than 5 % (the biggest one);
 *   2. a close as high or as low as not for a year (SMI, world ETF, gold);
 *   3. three weeks or more in a row up or down (the longest run);
 *   4. else «a calm week»: the biggest move, or «everything stayed under 1 %».
 * Rules 2 and 3 skip a value that stood in the same rule in one of the two weeks before, so the same thing does not stand there week
 * after week. The person's sentence (only for the week now, only on the device): a goal that is reached or less than 3 % away,
 * else gold against the reference day. Only observations, no advice.
 */
import { addDays, closeOnOrBefore } from './rechnen.js';
import { WOCHE_ZEILEN, WOCHE_SCHWELLE, woche, bis } from './woche.js';

/** The rows whose year high or low is named (the broad values; the metals and the dollar only through moves and runs). */
export const JAHR_ZEILEN = ['smi', 'welt', 'gold'];
/** From this many weeks in a row a run is named. */
export const FOLGE_AB = 3;
/** Below this many percent every move counts as «very calm». */
export const SEHR_RUHIG = 1;
/** A goal this close (percent of the number now) is named. */
export const ZIEL_NAH = 3;
/** How many weeks a value rests after it stood in rule 2 or 3. */
export const PAUSE_WOCHEN = 2;

const pctBis = (pts, ende) => woche(pts, ende)?.pct ?? null;

/** How many weeks in a row up (+n) or down (−n), counted back from the week that ends on `ende`; 0 for a flat week. */
export function folge(points, ende, max = 26) {
  const erste = pctBis(points, ende);
  const s = Math.sign(erste ?? 0);
  if (!s) return 0;
  let n = 0;
  for (let k = 0; k < max; k++) {
    const p = pctBis(points, addDays(ende, -7 * k));
    if (Math.sign(p ?? 0) !== s) break;
    n++;
  }
  return n * s;
}

/** +1 when the close of `ende` is the highest of the year up to it, −1 when the lowest, 0 otherwise or with less than about a year of closes. */
export function jahresRand(points, ende) {
  const pts = bis(points, ende);
  if (!pts.length || pts[0][0] > addDays(ende, -350)) return 0;
  const jahr = pts.filter((p) => p[0] > addDays(ende, -365)).map((p) => p[1]);
  const jetzt = pts[pts.length - 1][1];
  if (jahr.length < 2) return 0;
  if (jetzt >= Math.max(...jahr)) return 1;
  if (jetzt <= Math.min(...jahr)) return -1;
  return 0;
}

/**
 * The market sentence of the week that ends on the Friday `ende`. punkte: { [reihe]: points } as in woche.js (gold in francs per kg).
 * vorher: the keys of the two weeks before (for the rest of rules 2 and 3). → { ende, key, art, id, name, pct, n, rand } or null (no row has a week).
 * art: 'stark' | 'jahr' | 'folge' | 'ruhig' | 'sehrruhig'; `name` is the English text of the row for t().
 */
export function satzDerWoche(punkte, ende, { vorher = [] } = {}) {
  if (!ende) return null;
  const rows = WOCHE_ZEILEN.map((z) => ({ ...z, pts: Array.isArray(punkte?.[z.reihe]) ? punkte[z.reihe] : null }))
    .filter((z) => z.pts)
    .map((z) => ({ ...z, pct: pctBis(z.pts, ende) }))
    .filter((z) => Number.isFinite(z.pct));
  if (!rows.length) return null;
  const ruht = new Set(vorher);
  const satz = (art, r, extra = {}) => ({ ende, key: r ? `${art}:${r.id}` : art, art, id: r?.id ?? null, name: r?.name ?? null, pct: r?.pct ?? null, n: 0, rand: 0, ...extra });
  const nachGroesse = [...rows].sort((a, b) => Math.abs(b.pct) - Math.abs(a.pct));

  const stark = nachGroesse.find((r) => Math.abs(r.pct) > WOCHE_SCHWELLE);
  if (stark) return satz('stark', stark);

  for (const id of JAHR_ZEILEN) {
    const r = rows.find((x) => x.id === id);
    const rand = r ? jahresRand(r.pts, ende) : 0;
    if (rand && !ruht.has(`jahr:${id}`)) return satz('jahr', r, { rand });
  }

  const folgen = rows.map((r) => ({ r, n: folge(r.pts, ende) })).filter((x) => Math.abs(x.n) >= FOLGE_AB && !ruht.has(`folge:${x.r.id}`));
  folgen.sort((a, b) => Math.abs(b.n) - Math.abs(a.n));
  if (folgen.length) return satz('folge', folgen[0].r, { n: folgen[0].n });

  const top = nachGroesse[0];
  return Math.abs(top.pct) < SEHR_RUHIG ? satz('sehrruhig', null) : satz('ruhig', top);
}

/**
 * The sentence of this week and of the `n` weeks before it, newest first. Worked out again each time from the series (nothing is
 * saved); the weeks are counted from the oldest on, so the rest of rules 2 and 3 holds across the list too.
 */
export function wochenKette(punkte, ende, n = 8) {
  if (!ende) return [];
  const out = [];
  for (let k = n + PAUSE_WOCHEN; k >= 0; k--) {
    const vorher = out.slice(-PAUSE_WOCHEN).map((x) => x.key);
    const s = satzDerWoche(punkte, addDays(ende, -7 * k), { vorher });
    if (s) out.push(s);
  }
  return out.slice(-(n + 1)).reverse();
}

/**
 * The person's sentence of the week (only on the device). goldChf: gold in francs per kg; referenz: the reference day;
 * ziele: [{ ziel, jetzt }] with `jetzt` the number on the Friday (see zielStand). → { art: 'erreicht' | 'nah', ziel, pct }
 * | { art: 'referenz', referenz, pct } | null.
 */
export function duSatz({ goldChf = [], referenz = null, ziele = [], ende = null } = {}) {
  const geprueft = ziele
    .filter((x) => x?.ziel && Number.isFinite(x.jetzt) && x.jetzt !== 0)
    .map(({ ziel, jetzt }) => {
      const erreicht = ziel.richtung === 'unter' ? jetzt <= ziel.wert : jetzt >= ziel.wert;
      return { ziel, erreicht, pct: erreicht ? 0 : (Math.abs(ziel.wert - jetzt) / Math.abs(jetzt)) * 100 };
    });
  const erreicht = geprueft.find((x) => x.erreicht);
  if (erreicht) return { art: 'erreicht', ziel: erreicht.ziel, pct: 0 };
  const nah = geprueft.filter((x) => x.pct <= ZIEL_NAH).sort((a, b) => a.pct - b.pct)[0];
  if (nah) return { art: 'nah', ziel: nah.ziel, pct: nah.pct };
  if (!referenz || !ende || !goldChf.length || referenz > ende) return null;
  const a = closeOnOrBefore(goldChf, referenz)?.[1];
  const b = closeOnOrBefore(goldChf, ende)?.[1];
  if (!a || !b) return null;
  return { art: 'referenz', referenz, pct: (b / a - 1) * 100 };
}

/** The number a goal is checked against on the Friday `ende`: gold (francs per kg), the SMI or a title by its series; else null («My holdings» needs many prices and stays out). */
export function zielAmFreitag(ziel, { goldChf = [], smi = [], titel = {} } = {}, ende) {
  const pts = ziel.was === 'gold' ? goldChf : ziel.was === 'smi' ? smi : ziel.was === 'titel' ? titel[ziel.symbol] : null;
  const p = pts?.length && ende ? closeOnOrBefore(pts, ende) : null;
  return p ? p[1] : null;
}
