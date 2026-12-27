/**
 * «Kursblick» eine Zeile auf Heute, wenn sich das Depot klar bewegt hat (Noah «5d» 27.12.2026, `docs/decisions/kursblick-bank.md`):
 * the real portfolios together, the pieces of today, at the last close against the close before it. The line speaks only when
 * that move reaches SCHWELLE percent, otherwise Heute stays quiet. It reads the journal on the device and the prices kept on the
 * device (Cache API); Heute asks the price service nothing and imports nothing of Kursblick at the start (the component loads this
 * file with import()). What happened, never advice. Tested in tests/kurse-heutedepot.test.js.
 */
import { cacheStore } from './laden.js';
import { lies, rechne, GOLD } from './journal.js';
import { schlussAm } from './preise.js';
import { reihenId } from './maerkte.js';
import { waehrungVon, kursId } from './bestand.js';
import { zahl, tagText } from './format.js';

/** From this move (in percent, up or down) the line speaks. A broad fund that moves 2 % in one day is not an everyday day. */
export const SCHWELLE = 2;
/** The last close may be this many days old; after a longer pause the line would tell old news. */
export const MAX_ALT_TAGE = 4;

const tageZwischen = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 864e5);
const tagDavor = (tag) => new Date(Date.parse(`${tag}T12:00:00Z`) - 864e5).toISOString().slice(0, 10);

/** The titles (with pieces) of all real portfolios together: { titel: menge }. */
export function echteStuecke(saved) {
  const jr = lies(saved);
  const es = jr.depots.filter((d) => d.art === 'echt').flatMap((d) => d.eintraege);
  const pos = rechne(es).positionen;
  const out = {};
  for (const [t, p] of Object.entries(pos)) if (p.menge > 0) out[t] = p.menge;
  return out;
}

/** The series ids the move needs: each title, gold and the dollar for gold, and the exchange rates of the titles. */
export function benoetigteReihen(stuecke, reihen = {}) {
  const ids = new Set();
  for (const t of Object.keys(stuecke)) {
    if (t === GOLD) {
      ids.add('gold');
      ids.add('usdchf');
      continue;
    }
    ids.add(reihenId(t));
    const w = waehrungVon(reihen[reihenId(t)]?.currency, t);
    const id = w && kursId(w.code);
    if (id) ids.add(id);
  }
  return [...ids];
}

/**
 * saved: the setting `kurse.journal`; reihen: { id: answer } as kept; heute: today (YYYY-MM-DD).
 * → { tag, von, aender, pct, wert } (francs; tag: the last close, von: the close before) or null: no real portfolio with pieces, a price
 * missing on one of the two days, the last close older than MAX_ALT_TAGE. This does not look at SCHWELLE: see `klar`.
 */
export function depotBewegung(saved, reihen, heute) {
  const stuecke = echteStuecke(saved);
  const titel = Object.keys(stuecke);
  if (!titel.length) return null;
  const jetzt = titel.map((t) => schlussAm(t, heute, reihen));
  if (jetzt.some((p) => !p)) return null;
  const tag = jetzt.map((p) => p.tag).sort().at(-1);
  if (tageZwischen(tag, heute) > MAX_ALT_TAGE) return null;
  const davor = titel.map((t) => schlussAm(t, tagDavor(tag), reihen));
  if (davor.some((p) => !p)) return null;
  const nun = titel.reduce((s, t, i) => s + stuecke[t] * schlussAm(t, tag, reihen).preis, 0);
  const vorher = titel.reduce((s, t, i) => s + stuecke[t] * davor[i].preis, 0);
  if (!(vorher > 0) || !(nun > 0)) return null;
  const von = davor.map((p) => p.tag).sort().at(-1);
  return { tag, von, aender: nun - vorher, pct: (nun / vorher - 1) * 100, wert: nun };
}

/** Has it moved clearly? */
export const klar = (b, schwelle = SCHWELLE) => !!b && Math.abs(b.pct) >= schwelle;

/** The line for Heute: { kopf, text, pct } or null when nothing clear happened. t: the translator (the component passes its own). */
export function depotZeile(b, t, schwelle = SCHWELLE) {
  if (!klar(b, schwelle)) return null;
  const vars = { pct: zahl(Math.abs(b.pct), 1), chf: zahl(Math.abs(b.aender), 0) };
  return {
    kopf: tagText(b.tag),
    text: b.pct > 0 ? t('Your portfolio gained {pct} % at the last close, CHF {chf}.', vars) : t('Your portfolio lost {pct} % at the last close, CHF {chf}.', vars),
    pct: b.pct,
  };
}

/** Reads the device and gives the move (if it is clear) for depotZeile, or null. lese: () → the saved journal (the component passes the database). */
export async function heuteDepot({ lese, heute, store = cacheStore() } = {}) {
  const saved = await lese();
  const stuecke = echteStuecke(saved);
  if (!Object.keys(stuecke).length) return null;
  const reihen = {};
  for (const id of benoetigteReihen(stuecke, {})) reihen[id] = await store.get(id);
  for (const id of benoetigteReihen(stuecke, reihen)) if (!(id in reihen)) reihen[id] = await store.get(id);
  const b = depotBewegung(saved, reihen, heute);
  return klar(b) ? b : null;
}
