/**
 * «Kursblick» Was wäre, wenn (Noah «4a» 27.12.2026): how the whole picture would look after a buy of a given amount in one group, and which
 * amount would bring a group to its goal. Pure, tested in tests/kurse-waswaere.test.js. A calculation on what the person wrote down,
 * never a tip to buy: nothing is saved and nothing is bought.
 * gruppen: [{ id, name, ziel }] (ziel in percent, 0 = none); werte: { groupId: francs }.
 */

const total = (werte) => Object.values(werte).reduce((s, v) => s + (v > 0 ? v : 0), 0);

/**
 * The picture after buying for `betrag` francs in group `gruppe`. aus: the group the money comes from (its value falls by the amount; its
 * cash is a group like any other), or '' when the money is not part of the picture (the total grows).
 * → { total, danachTotal, zeilen: [{ id, name, ziel, jetzt, danach, wertJetzt, wertDanach, abstand }], zuViel } or null for a bad input.
 *  - zuViel: the group `aus` holds less than the amount.
 */
export function wasWaere(gruppen, werte, { gruppe, betrag, aus = '' }) {
  if (!(betrag > 0) || !gruppen.some((g) => g.id === gruppe) || (aus && !gruppen.some((g) => g.id === aus)) || aus === gruppe) return null;
  const T0 = total(werte);
  const nachher = { ...werte };
  nachher[gruppe] = (nachher[gruppe] ?? 0) + betrag;
  const zuViel = !!aus && (werte[aus] ?? 0) < betrag - 1e-9;
  if (aus) nachher[aus] = Math.max(0, (nachher[aus] ?? 0) - betrag);
  const T1 = total(nachher);
  const zeilen = gruppen.map((g) => {
    const w0 = Math.max(0, werte[g.id] ?? 0);
    const w1 = Math.max(0, nachher[g.id] ?? 0);
    const jetzt = T0 > 0 ? (w0 / T0) * 100 : 0;
    const danach = T1 > 0 ? (w1 / T1) * 100 : 0;
    return { id: g.id, name: g.name, ziel: g.ziel ?? 0, jetzt, danach, wertJetzt: w0, wertDanach: w1, abstand: g.ziel > 0 ? danach - g.ziel : null };
  });
  return { total: T0, danachTotal: T1, zeilen, zuViel };
}

/**
 * The amount that brings group `gruppe` to its goal: bought with money from group `aus` (the total stays), or with money from outside the
 * picture (the total grows). null when the group has no goal, is already at or above it, or no amount can get it there.
 */
export function betragBisZiel(gruppen, werte, gruppe, aus = '') {
  const g = gruppen.find((x) => x.id === gruppe);
  const T = total(werte);
  if (!g || !(g.ziel > 0) || g.ziel >= 100 || !(T > 0) || aus === gruppe) return null;
  const w = Math.max(0, werte[gruppe] ?? 0);
  const z = g.ziel / 100;
  const x = aus ? z * T - w : (z * T - w) / (1 - z);
  if (!(x > 0.5)) return null;
  if (aus && x > (werte[aus] ?? 0) + 1e-9) return { betrag: Math.round(x), zuViel: true };
  return { betrag: Math.round(x), zuViel: false };
}
