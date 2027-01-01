/**
 * «Das sind Beispiele» (Noah «5a» 01.01.2027): what the band on top of Heute says, from the examples still in the data (examplesLeft).
 * Returns null when nothing of the first start is left, else { trip: { title, href, days } | null }. days: calendar days from today
 * to the start of the example tour (null when it lies in the past or has no date); arithmetic on the YYYY-MM-DD dates, never on milliseconds of «now».
 */
const ms = (iso) => Date.parse(`${iso}T00:00:00Z`);
const daysTo = (today, day) => Math.round((ms(day) - ms(today)) / 864e5);

export function exampleBand(left = {}, today) {
  const n = Object.entries(left).reduce((s, [k, rows]) => s + (k === 'flowLog' ? 0 : rows?.length ?? 0), 0);
  if (!n) return null;
  const trips = (left.trips ?? []).filter((x) => x.startDate);
  // the night out first (it is the one that explains the promise), else the ridden day ride
  const pick = trips.find((x) => x.id === 'ex-trip') ?? trips.find((x) => x.id === 'ex-past') ?? null;
  if (!pick) return { trip: null };
  const d = pick.startDate && today ? daysTo(today, pick.startDate) : null;
  return { trip: { title: pick.title, href: `#/tour/${encodeURIComponent(`t:${pick.id}`)}`, days: d != null && d >= 0 ? d : null } };
}
