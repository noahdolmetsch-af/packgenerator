/**
 * «Das fällt der App bei dir auf» (Noah «3a» 01.01.2027, Paket 3): the calm card after the first trips says what the app noticed, in two or three
 * plain sentences, once. Only what is counted from the person's own finished trips; no guessing below three trips. Pure, tested in tests/erste-karten.test.js.
 * The card itself stands in ErsteKarte.svelte; whether it stands is decided in karten.js (nextCard).
 */
export const LEARN_MIN_TRIPS = 3; // fewer finished trips say nothing
export const LEARN_FROM_DAY = 14; // or from this many days after the first start
export const LEARN_FROM_TRIPS = 10; // or from this many finished trips, whichever comes first
export const LEARN_REST_DAYS = 365; // «once»: «Not now» and the main button both rest the card for a year

const isExample = (id) => String(id ?? '').startsWith('ex-');
/** The finished trips of your own (not the examples, not cancelled, started before today). */
export const finishedOwn = (trips, today) => (trips ?? []).filter((x) => !isExample(x.id) && x.status !== 'cancelled' && x.startDate && x.startDate < today);
const weekdayOf = (day) => new Date(`${day}T12:00:00Z`).getUTCDay(); // 0 = Sunday

/**
 * What can be said about these trips: { n, weekday (0..6 or null), days (the middle length, or null) }.
 * weekday only when at least half of the trips (and at least two) start on the same day of the week.
 */
export function learned(trips, today) {
  const done = finishedOwn(trips, today);
  const n = done.length;
  if (n < LEARN_MIN_TRIPS) return { n, weekday: null, days: null };
  const count = new Map();
  for (const x of done) count.set(weekdayOf(x.startDate), (count.get(weekdayOf(x.startDate)) ?? 0) + 1);
  const [wd, c] = [...count.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0];
  const lens = done.map((x) => Math.max(1, Number(x.days) || 1)).sort((a, b) => a - b);
  return { n, weekday: c >= 2 && c / n >= 0.5 ? wd : null, days: lens[Math.floor((lens.length - 1) / 2)] };
}
