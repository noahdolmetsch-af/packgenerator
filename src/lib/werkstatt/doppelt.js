/**
 * «Sieht aus wie doppelt» (Noah «2a» 01.01.2027, Impeccable Werkstatt-Seite; rule «nichts doppelt» 16.12.2026):
 * the same job entered twice, once from the receipt and once by hand. A visit looks like a double of another one when it is
 * the same bike, the same amount and at most 7 days apart, and the two do not carry different invoice numbers. Of the pair,
 * the one with less in it (no invoice, no photo, no jobs) is the doubtful one; with the same content the later one.
 * Nothing is changed by itself: the window asks («Zusammenführen» or «Ist richtig», field `notDouble`).
 * Pure module: no imports of the app, so tests can use it.
 */
export const DOUBLE_DAYS = 7;

const total = (v) => {
  if (typeof v?.totalChf === 'number') return v.totalChf;
  const priced = (v?.parts ?? []).filter((p) => typeof p.chf === 'number');
  return priced.length ? priced.reduce((s, p) => s + p.chf, 0) : null;
};
const cents = (n) => Math.round(n * 100);
const dayNo = (s) => (/^\d{4}-\d{2}-\d{2}$/.test(s ?? '') ? Date.parse(`${s}T12:00:00Z`) / 864e5 : null);

/** How much a visit carries: an invoice number, a photo, jobs, the receipt lines. */
export function richness(v) {
  return (v?.invoice ? 4 : 0) + (v?.photos?.length ? 2 : 0) + ((v?.parts ?? []).length ? 2 : 0) + (v?.receipt ? 1 : 0);
}

/** The visit that `v` looks like a double of, or null (also when `v` is the fuller one of the pair or the user said «Ist richtig»). */
export function twinOf(visits = [], v) {
  if (!v || v.notDouble) return null;
  const tv = total(v);
  const dv = dayNo(v.date);
  if (!(tv > 0) || dv == null) return null;
  let best = null;
  for (const o of visits) {
    if (!o || o.id === v.id || o.bikeId !== v.bikeId) continue;
    const to = total(o);
    const dO = dayNo(o.date);
    if (!(to > 0) || dO == null || cents(to) !== cents(tv) || Math.abs(dO - dv) > DOUBLE_DAYS) continue;
    if (o.invoice && v.invoice && String(o.invoice) !== String(v.invoice)) continue;
    // `v` is the doubtful one when the other carries more, or the same and is earlier
    const fuller = richness(o) > richness(v) || (richness(o) === richness(v) && ((o.date ?? '') < (v.date ?? '') || ((o.date ?? '') === (v.date ?? '') && String(o.id) < String(v.id))));
    if (fuller && (!best || richness(o) > richness(best))) best = o;
  }
  return best;
}
