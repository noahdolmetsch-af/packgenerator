/**
 * Where a night is spent, as words (La-Gloria-Klicktest 29.12.2026, A10): «Only hotels» with no stops loaded said «Bivy on the way»
 * for every night; a hotel night without a known hotel now says so and where to get one. English keys for t().
 */
export function nightWhere(d, t) {
  if (d.bed === 'finish') return t('Finish');
  if (d.place) return d.place;
  if (d.bed === 'tent') return t('Wild camp');
  if (d.bed === 'hotel') return t('Hotel: none known yet');
  return t('Bivy on the way');
}
