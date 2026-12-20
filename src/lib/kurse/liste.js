/**
 * «Kursblick» als Liste (Noah 01.12.2026 «A mit Veränderung gegenüber Vortag und mit Diagramm aus C»; Steckbrief PR 1):
 * one list of everything the person follows, each row with its close, a small line and the change since a day the
 * person chooses. Pure helpers (no screen, no database, no clock), tested in tests/kurse-liste.test.js; the page piece is Liste.svelte.
 *
 * The choice «Change since» is one setting (`kurse.ansicht`, no schema change). The change is always counted on the closes
 * of the series itself: the day before is the second-last close (a Monday counts against the Friday, not against a Sunday
 * without a close), the reference day is the last close on or before it, the periods count back from the last close.
 * «Purchase» is the profit or loss of what the person owns of that title (private, from `kurse.bestand`); without a
 * purchase the row shows a dash.
 */
import { vergleich, verglichenMit, ab, backBy } from './rechnen.js';
import { reihenId } from './maerkte.js';

export const ANSICHT_KEY = 'kurse.ansicht';

/** The choices of «Change since». `name` is the English text for t(); `period` is the span of a period. */
export const ANSICHTEN = [
  { key: 'vortag', name: 'Previous day' },
  { key: 'referenz', name: 'Reference day' },
  { key: 'quartal', name: '3 months', period: { n: 3, unit: 'm' } },
  { key: 'jahr', name: '12 months', period: { n: 12, unit: 'm' } },
  { key: 'einkauf', name: 'Purchase|kurs' },
];
export const ANSICHT_STANDARD = 'vortag';
export const ansichtOk = (k) => ANSICHTEN.some((a) => a.key === k);
/** What was saved (or nothing) → a choice that exists; anything else is the day before. */
export const liesAnsicht = (v) => (ansichtOk(v) ? v : ANSICHT_STANDARD);

/** The change from the second-last close to the last one, or null when the series has fewer than two closes. */
export function vortag(points) {
  if (!points || points.length < 2) return null;
  return vergleich(points, points[points.length - 2][0]);
}

/**
 * The change of one series for a choice. → { pct, abs, from, to, kurz } or null.
 * `einkauf` is `{ pct }` (what the person gained or lost on it) or null. For «purchase» there is no day to count from.
 */
export function aenderung(points, ansicht, { referenz = '', einkauf = null } = {}) {
  if (ansicht === 'einkauf') return einkauf && Number.isFinite(einkauf.pct) ? { pct: einkauf.pct, abs: null, from: null, to: points?.length ? points[points.length - 1] : null, kurz: false } : null;
  if (!points?.length) return null;
  if (ansicht === 'vortag') return vortag(points);
  if (ansicht === 'referenz') return referenz ? vergleich(points, referenz) : null;
  const a = ANSICHTEN.find((x) => x.key === ansicht);
  return a?.period ? verglichenMit(points, a.period) : null;
}

/** What the person gained or lost on each followed title: { 'gold' | 'y:SYMBOL': { pct } } from the values of the positions. */
export function einkaufProReihe(zeilen) {
  const sum = {};
  for (const { posten: p, b } of zeilen ?? []) {
    if (b?.gewinn == null || !(b.einstand > 0)) continue;
    const id = p.art === 'gold' ? 'gold' : p.art === 'titel' ? reihenId(p.symbol) : '';
    if (!id) continue;
    sum[id] = { gewinn: (sum[id]?.gewinn ?? 0) + b.gewinn, einstand: (sum[id]?.einstand ?? 0) + b.einstand };
  }
  const out = {};
  for (const [id, s] of Object.entries(sum)) out[id] = { pct: (s.gewinn / s.einstand) * 100 };
  return out;
}

/** The last 90 days of a series for the small line (at least the last two closes). */
export function spur(points, tage = 90) {
  if (!points?.length) return [];
  const part = ab(points, backBy(points[points.length - 1][0], { n: tage, unit: 'd' }));
  return part.length >= 2 ? part : points.slice(-2);
}

/**
 * The rows of the list. Gold and the SMI come first (only under «All»), then the titles of the groups.
 * in: { gold: points (CHF per kg), smi: points, titel: [{ id, name, symbol, gruppe, art, answer }], gruppe: '' (all) | group id }
 * → [{ id, name, kind: 'gold' | 'smi' | 'titel', reihe: 'gold' | 'smi' | 'y:SYMBOL', points, answer, symbol, einheit }]
 */
export function zeilen({ gold = [], smi = [], titel = [], gruppe = '' }) {
  const out = [];
  if (!gruppe) {
    out.push({ id: 'gold', kind: 'gold', reihe: 'gold', points: gold, symbol: '' });
    out.push({ id: 'smi', kind: 'smi', reihe: 'smi', points: smi, symbol: '' });
  }
  for (const x of titel) {
    if (gruppe && x.gruppe !== gruppe) continue;
    out.push({ id: x.id, kind: 'titel', reihe: reihenId(x.symbol), points: x.answer?.points ?? null, answer: x.answer, symbol: x.symbol, name: x.name, std: x.std, geladen: x.answer !== undefined });
  }
  return out;
}

/**
 * Your titles first (Kursblick Hintergrund, Befund K5, Noah «1a» 19.12.2026): under «All» the list shows gold, the SMI,
 * every title you added yourself and every title you hold; the suggestions of the app that you never touched wait in a
 * closed row below. A filter by group shows all its titles. Up to `rest` suggestions stay in the list (no fold for 3 rows).
 * in: the rows of zeilen(), gehalten: Set of symbols in your holdings, gruppe: '' (all) | id → { oben, vorschlaege }
 */
export function teilen(rows = [], { gehalten = new Set(), gruppe = '', rest = 3 } = {}) {
  if (gruppe) return { oben: rows, vorschlaege: [] };
  const vorschlag = (r) => r.kind === 'titel' && String(r.id).startsWith('std-') && !gehalten.has(r.symbol);
  const vorschlaege = rows.filter(vorschlag);
  if (vorschlaege.length <= rest) return { oben: rows, vorschlaege: [] };
  return { oben: rows.filter((r) => !vorschlag(r)), vorschlaege };
}
