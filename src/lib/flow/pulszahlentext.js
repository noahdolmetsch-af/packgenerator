/**
 * The words for the numbers of pulszahlen.js, in one place so every page says them the same way (Noah 08.12.2026):
 *   compactLine  «Max 157 · Z2 18 Min (62 %)»        (lists, cards)
 *   partsLine    «Locker (Z1–Z2) 11 % · Tempo (Z3) 79 % · Hart (Z4–Z5) 10 %»
 * z: the result of pulsZahlen(); t: the translation function of the page.
 */
export function compactLine(z, t) {
  if (!z) return '';
  const bits = [];
  if (z.max != null) bits.push(t('Max {n}', { n: z.max }));
  if (z.total) bits.push(t('Z2 {m} min ({p} %)', { m: z.z2.min, p: z.z2.pct }));
  return bits.join(' · ');
}

export function partsLine(z, t) {
  if (!z) return '';
  return t('Easy (Z1–Z2) {a} % · Tempo (Z3) {b} % · Hard (Z4–Z5) {c} %', { a: z.parts.locker, b: z.parts.tempo, c: z.parts.hart });
}
