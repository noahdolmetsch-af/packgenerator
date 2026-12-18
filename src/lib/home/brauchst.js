/**
 * «Das brauchst du heute» (Noah «1-5a» 13.12.2026, Idee 6, Leitsatz «Schluss mit vergessenen Regenjacken und leeren Akkus»):
 * up to three short chips under «Heute abhaken», only when something applies today. It makes no new calculation: it reads
 * what Heute already knows (the weather line `wx` of heute.js weatherLine, the rows of «Up now» `upRows`) and shows it as a glance.
 *   rain   : the day brings rain (`wx` for today, not dry)            → «Rain jacket»
 *   chain  : a row `chain:<bike>` (lube soon) or `care:<bike>` (due)  → the bike's text
 *   charge : the row `charge` (devices for the next trip not charged) → its text
 * Pure; tests/brauchst.test.js.
 */

export const MAX_CHIPS = 3;

/** «Gravel Bike: 4 due» → { head: 'Gravel Bike', tail: ': 4 due' }: the chip shortens the bike name and never the number behind it (Noah-Thread 18.12.2026) */
export function splitName(text) {
  const s = String(text ?? '');
  const i = s.lastIndexOf(': ');
  if (i <= 0) return { head: s, tail: '' };
  return { head: s.slice(0, i), tail: s.slice(i) };
}

/** → [{ key, kind: 'rain'|'chain'|'care'|'charge', text (English key or finished row text), raw?: true, bikeId? }] */
export function brauchstDu({ wx = null, upRows = [] } = {}) {
  const out = [];
  if (wx && wx.when === 'today' && wx.dry === false) out.push({ key: 'rain', kind: 'rain', text: 'Rain jacket today' });
  for (const r of upRows) {
    const key = String(r?.key ?? '');
    if (key.startsWith('chain:')) out.push({ key, kind: 'chain', text: r.text, ...splitName(r.text), raw: true, bikeId: key.slice(6) });
    else if (key.startsWith('care:')) out.push({ key, kind: 'care', text: r.text, ...splitName(r.text), raw: true, bikeId: key.slice(5) });
    else if (key === 'charge') out.push({ key, kind: 'charge', text: r.text, raw: true, href: r.act?.href ?? '#/pack?charge' });
  }
  return out.slice(0, MAX_CHIPS);
}
