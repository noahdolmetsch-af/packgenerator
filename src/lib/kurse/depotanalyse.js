/**
 * «Kursblick» Dein Depot genauer (Noah «5 a b c d» 27.12.2026, Idee b und c): where the money is bunched up, how much the depot swung in the
 * last twelve months with the pieces of today, and what the funds cost per year. Pure, tested in tests/kurse-depotanalyse.test.js.
 * Everything looks back at prices and at what the person wrote down; nothing predicts a price and nothing is advice. PRIVATE: the cost
 * rates of the funds (TER) are one setting (`kurse.ter`, title → percent per year), on the devices.
 */
import { reihenId } from './maerkte.js';
import { waehrungVon } from './bestand.js';
import { schlussAm } from './preise.js';
import { rueckschlag } from './analysen.js';
import { addDays } from './rechnen.js';
import { zahlEin } from './bestand.js';

export const TER_KEY = 'kurse.ter';
const rund = (v, d = 2) => Math.round(v * 10 ** d) / 10 ** d;
const terOk = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 10;

/**
 * Where the money is bunched up. positionen: bewerteRechnung(...).positionen; reihen: the series the page has.
 * → { total, gross: { titel, anteil } (the biggest position, share in percent), waehrungen: [{ code, anteil }] biggest first } or null without value.
 * A title whose currency is not known counts as «?».
 */
export function klumpen(positionen, reihen = {}) {
  const pos = (positionen ?? []).filter((p) => p.wert > 0);
  const total = pos.reduce((s, p) => s + p.wert, 0);
  if (!(total > 0)) return null;
  const gross = pos.reduce((m, p) => (p.wert > m.wert ? p : m), pos[0]);
  const code = {};
  for (const p of pos) {
    const w = p.titel === 'gold' ? { code: 'Gold' } : waehrungVon(reihen[reihenId(p.titel)]?.currency, p.titel);
    const c = w?.code ?? '?';
    code[c] = (code[c] ?? 0) + p.wert;
  }
  return {
    total,
    gross: { titel: gross.titel, anteil: (gross.wert / total) * 100 },
    waehrungen: Object.entries(code).map(([c, w]) => ({ code: c, anteil: (w / total) * 100 })).sort((a, b) => b.anteil - a.anteil),
  };
}

/**
 * The depot of today looked at backwards: the value on each day of the last `monate` months if you had held today's pieces all along, from the
 * prices the page has (a day counts only when every title has a close that day or just before). → { punkte: [[day, francs]], … } or null.
 */
export function rueckwaerts(positionen, reihen = {}, heute, monate = 12) {
  const pos = (positionen ?? []).filter((p) => p.menge > 0 && p.titel !== 'gold');
  if (!pos.length || pos.length !== (positionen ?? []).filter((p) => p.menge > 0).length) return null;
  const von = addDays(heute, -Math.round(monate * 30.4));
  // the calendar: the days of the title with the most days in the period
  const kal = pos.map((p) => (reihen[reihenId(p.titel)]?.points ?? []).map((x) => x[0]).filter((d) => d >= von && d <= heute)).sort((a, b) => b.length - a.length)[0] ?? [];
  const punkte = [];
  for (const tag of kal) {
    let w = 0;
    let ok = true;
    for (const p of pos) {
      const s = schlussAm(p.titel, tag, reihen);
      if (!s) {
        ok = false;
        break;
      }
      w += p.menge * s.preis;
    }
    if (ok) punkte.push([tag, w]);
  }
  return punkte.length >= 20 ? { punkte, von: punkte[0][0] } : null;
}

/**
 * Swing of a value series: the yearly swing (standard deviation of the daily changes, times the square root of 250) and the deepest fall
 * below an earlier high. → { schwankung (percent per year), rueckschlag: { pct, hochTag, tiefTag, zurueckTag } | null, von, bis, tage } or null.
 */
export function schwankung(punkte) {
  if (!(punkte?.length >= 20)) return null;
  const r = [];
  for (let i = 1; i < punkte.length; i++) if (punkte[i - 1][1] > 0) r.push(punkte[i][1] / punkte[i - 1][1] - 1);
  if (r.length < 10) return null;
  const m = r.reduce((s, x) => s + x, 0) / r.length;
  const sd = Math.sqrt(r.reduce((s, x) => s + (x - m) ** 2, 0) / (r.length - 1));
  const fall = rueckschlag(punkte, 1);
  return {
    schwankung: rund(sd * Math.sqrt(250) * 100, 1),
    rueckschlag: fall ? { pct: rund(fall.pct, 1), hochTag: fall.hochTag, tiefTag: fall.tiefTag, zurueckTag: fall.zurueckTag } : null,
    von: punkte[0][0],
    bis: punkte[punkte.length - 1][0],
    tage: punkte.length,
  };
}

/** What was saved (or nothing) → { [titel]: percent per year } with every rate usable. */
export function liesTer(v) {
  const out = {};
  if (v && typeof v === 'object') for (const [k, p] of Object.entries(v)) if (k && k.length <= 24 && terOk(p)) out[k] = p;
  return out;
}

/** A rate as typed («0.19», «0,2»; empty = take it out) → a number, null (empty) or { error: true }. */
export function pruefeTer(s) {
  if (s == null || (typeof s === 'string' && !s.trim())) return null;
  const n = zahlEin(s);
  return terOk(n) ? n : { error: true };
}

export const setzeTer = (ter, titel, p) => {
  const next = { ...ter };
  if (p == null) delete next[titel];
  else next[titel] = p;
  return next;
};

/**
 * The running costs of the funds per year at today's value, and over `jahre` years if the value stayed as it is (no growth, no forecast).
 * ter: { titel: percent per year }. → { jahr, anteil (percent of the value), jahre: { n, summe }, fehlt: [titles without a rate], gezaehlt } or null without any rate.
 */
export function terKosten(positionen, ter, jahre = 20) {
  const pos = (positionen ?? []).filter((p) => p.wert > 0);
  const fehlt = pos.filter((p) => !(p.titel in ter)).map((p) => p.titel);
  const mit = pos.filter((p) => p.titel in ter);
  if (!mit.length) return null;
  const jahr = mit.reduce((s, p) => s + (p.wert * ter[p.titel]) / 100, 0);
  const wert = mit.reduce((s, p) => s + p.wert, 0);
  return { jahr: rund(jahr), anteil: wert > 0 ? (jahr / wert) * 100 : null, jahre: { n: jahre, summe: rund(jahr * jahre, 0) }, fehlt, gezaehlt: mit.length };
}
