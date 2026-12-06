/**
 * «Ziele in Worten» (Noah 05.12.2026 «1-5a» 3a, Paket 4): a goal that is less than once a week is no «0.2 a week» but «about 1 a month»
 * (0.2), «every 2 weeks» (0.5), «about 3 a month» (0.7). Pure: → { kind: 'week' | 'every' | 'month', n }; the page puts the words.
 */
export function goalWords(perWeek) {
  const x = Number(perWeek);
  if (!(x > 0)) return null;
  if (x >= 1) return { kind: 'week', n: Math.round(x * 10) / 10 };
  const k = 1 / x;
  if (Math.abs(k - Math.round(k)) < 0.05 && Math.round(k) <= 3) return { kind: 'every', n: Math.round(k) };
  return { kind: 'month', n: Math.max(1, Math.round(x * 4.33)) };
}
