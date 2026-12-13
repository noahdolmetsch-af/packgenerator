/**
 * «Kursblick» Ideen (Noah «1-4a 5b» 13.12.2026): pure helpers for the branches page, tested in tests/kurse-ideen.test.js.
 *
 *  - the average development of a branch (every firm counts the same),
 *  - «Ideen aus den Kursen»: plain observations from the prices (a firm far ahead of its branch, far below its high, at a
 *    new high). Fixed rules, no model, no cost; every sentence is an observation, never advice,
 *  - «Merken»: put a firm into the Märkte list, in a group named like the branch (so the person can rename, move and delete
 *    it there like everything else; no new data format),
 *  - «Ins Beispielkonto»: write a practice purchase of a firm into the example portfolio (the portfolio of Noah's wish list).
 */
import { verglichenMit } from './rechnen.js';
import { gruppenName, neueGruppe, neuerTitel, loescheTitel } from './maerkte.js';
import { neuesDepot, neuerEintrag, BEISPIEL } from './journal.js';

export const M1 = { n: 1, unit: 'm' };
export const Y1 = { n: 12, unit: 'm' };

/** The change in percent of a series over a period, or null. */
export const prozent = (points, spec) => (points?.length ? verglichenMit(points, spec)?.pct ?? null : null);

/** The average of the numbers that are there (every firm counts the same), or null when none is. */
export function schnitt(werte) {
  const v = (werte ?? []).filter((x) => Number.isFinite(x));
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
}

/** The highest close of the last 12 months. */
export function hoch12(points) {
  if (!points?.length) return null;
  const von = verglichenMit(points, Y1)?.from?.[0] ?? points[0][0];
  let h = -Infinity;
  for (const [d, v] of points) if (d >= von && v > h) h = v;
  return Number.isFinite(h) ? h : null;
}

/** How many percent the last close is below the 12-month high (0 at the high). */
export function abstandHoch(points) {
  const h = hoch12(points);
  const l = points?.[points.length - 1]?.[1];
  return h > 0 && l > 0 ? (1 - l / h) * 100 : null;
}

export const VORNE = 10; // percentage points above the average of the branch
export const WEIT_UNTEN = 15; // percent below the 12-month high
export const AM_HOCH = 1; // percent: «at the high»
export const HOCH_MIN = 10; // a firm at its high is named only when it also rose by this many percent in 12 months

/**
 * The observations of a branch. zeilen: [{ symbol, name, points }]. → [{ symbol, name, art, y1, avg, abstand }] sorted by strength,
 * at most `max`. art: 'hoch' (at the 12-month high), 'vorne' (clearly above the branch's average), 'unten' (far below the high).
 * A firm gets only its strongest observation.
 */
export function beobachtungen(zeilen, max = 4) {
  const y = zeilen.map((z) => prozent(z.points, Y1));
  const avg = schnitt(y);
  const out = [];
  zeilen.forEach((z, i) => {
    if (!z.points?.length || z.points.length < 60) return;
    const abstand = abstandHoch(z.points);
    const y1 = y[i];
    const basis = { symbol: z.symbol, name: z.name, y1, avg, abstand };
    if (abstand != null && abstand <= AM_HOCH && y1 != null && y1 >= HOCH_MIN) out.push({ ...basis, art: 'hoch', staerke: 3 });
    else if (y1 != null && avg != null && y1 > 0 && y1 - avg >= VORNE) out.push({ ...basis, art: 'vorne', staerke: 2 + (y1 - avg) / 100 });
    else if (abstand != null && abstand >= WEIT_UNTEN) out.push({ ...basis, art: 'unten', staerke: 1 + abstand / 100 });
  });
  return out.sort((a, b) => b.staerke - a.staerke).slice(0, max);
}

/* ---------- Merken ---------- */

export const istGemerkt = (st, symbol) => st.titel.some((x) => x.symbol === symbol);

/**
 * Put a firm into the Märkte list, in the group named like its branch (the group is made when there is none).
 * → { state, gruppeNeu } or { error: 'dup' | 'symbol' }. `tr` is t; `brancheName` the shown name of the branch.
 */
export function merke(st, brancheName, x, tr) {
  if (istGemerkt(st, x.symbol)) return { error: 'dup' };
  let next = st;
  let g = next.gruppen.find((y) => gruppenName(y, tr).toLowerCase() === brancheName.toLowerCase());
  let gruppeNeu = false;
  if (!g) {
    const r = neueGruppe(next, brancheName, tr);
    if (r.error) return r;
    next = r.state;
    g = r.gruppe;
    gruppeNeu = true;
  }
  const r = neuerTitel(next, { name: x.name, symbol: x.symbol, art: x.art, gruppe: g.id });
  return r.error ? r : { state: r.state, gruppeNeu };
}

export { loescheTitel };

/* ---------- the example portfolio ---------- */

/** The example portfolio of the journal, or null. */
export const beispielVon = (jr) => jr?.depots?.find((d) => d.beispiel === true) ?? null;

/** The pieces that an amount in francs buys at a price in francs (four decimals; a piece may be a fraction in a practice portfolio). */
export const stueck = (betrag, preis) => (betrag > 0 && preis > 0 ? Math.floor((betrag / preis) * 1e4) / 1e4 : 0);

/**
 * Write a practice purchase into the example portfolio (made when there is none: a practice portfolio with the start capital).
 * kauf: { symbol, tag, betrag (francs), preis (francs per piece) }. → { state, depot, eintrag, neuesDepot } or { error }.
 */
export function kaufeBeispiel(jr, kauf, depotName, idFn) {
  let state = jr;
  let depot = beispielVon(state);
  let neu = false;
  if (!depot) {
    const r = neuesDepot(state, { name: depotName, art: 'uebung', start: BEISPIEL.start }, idFn?.('d'));
    if (r.error) return r;
    depot = { ...r.depot, beispiel: true };
    state = { ...r.state, depots: r.state.depots.map((d) => (d.id === depot.id ? depot : d)) };
    neu = true;
  }
  const menge = stueck(kauf.betrag, kauf.preis);
  if (!(menge > 0)) return { error: 'menge' };
  const r = neuerEintrag(state, depot.id, { art: 'kauf', titel: kauf.symbol, tag: kauf.tag, menge, preis: kauf.preis, gebuehr: 0 }, idFn?.('e'));
  if (r.error) return r;
  return { state: r.state, depot: r.state.depots.find((d) => d.id === depot.id), eintrag: r.eintrag, neuesDepot: neu, menge };
}
