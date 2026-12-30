/**
 * The one sentence under the title of a tour (Noah «1a» 29.12.2026, Impeccable «Worth thinking about» 1): the answer in two seconds,
 * before the numbers. Only the parts are decided here (what kind of tour, what is the one thing that speaks against it); the page
 * puts them into words with t().
 *
 * rows: the lines of «Does the tour fit me?» (whyOf); verdict: 'none' | 'less' | 'fits' | 'more' | 'big' (passtMir).
 * → { kind: 'easy' | 'medium' | 'hard' | null, concern: { k, state?, level? } | null, fits: boolean }
 */
const KIND = { easy: 'easy', medium: 'medium', difficult: 'hard' };
/** What speaks against a tour, most important first. */
const ORDER = ['snow', 'weather', 'form', 'free', 'time', 'trip'];

export function sentenceParts({ cond = null, rows = [], verdict = 'none' } = {}) {
  const kind = KIND[cond] ?? null;
  let concern = null;
  for (const k of ORDER) {
    const r = rows.find((x) => x.k === k && x.tone === 'warn');
    if (r) {
      concern = { k, state: r.state ?? null, level: r.level ?? null };
      break;
    }
  }
  return { kind, concern, fits: !concern && (verdict === 'less' || verdict === 'fits') };
}
