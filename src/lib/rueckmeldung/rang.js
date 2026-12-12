/**
 * «Eine ruhige Rückmeldung pro Ereignis» (Noah «1a 2a 3a 4a 5a» 07.12.2026, Thread «App reagiert auf jeden Haken», `docs/decisions/app-reagiert-haken.md`):
 * the ONE place that decides which line the app says after something was done (a tick, a Strava ride, a workout of the watch). Every part that has
 * something to say hands in a candidate { kind, text }; the strongest kind wins and only that one line is shown, never two. Pure: no database, no clock,
 * no language (the text is already written by the part that offers it). Observation only: nothing is graded.
 *
 * The order, strongest first. A kind that no part offers yet simply never wins; a part that comes later (the weekly goal, a challenge milestone, «Fast
 * geschafft», a motivating sentence, «Neu für dich») only adds its kind here, so the places never have to agree among themselves.
 */
export const RANG = [
  'stern', // a new star (flow/stars)
  'wochenziel', // the weekly goal is reached with this one
  'challenge', // a milestone of a challenge (halfway, 7, 14, 21 days in a row)
  'serie', // a series of days in a row, with the record
  'rekord', // a record of your own numbers (the longest distance, the most climbing) in the last 4 months
  'neu', // «Neu für dich»: an evaluation has enough data for the first time, said once (Schritt 4)
  'fast', // «Fast geschafft»: a goal is within reach
  'erstes', // the first time you tick this
  'pause', // a long pause, against your usual distance
  'satz', // a calm sentence from your own numbers (the 4th day of the month, the 3rd week in a row), Schritt 3
  'haeufig', // how often this week, against your usual
  'vergleich', // the time before of the same sport
];

/** The place of a kind in the order (0 = strongest); an unknown kind comes last. */
export const rangOf = (kind) => {
  const i = RANG.indexOf(kind);
  return i < 0 ? RANG.length : i;
};

/**
 * The candidates { kind, text }, empty texts left out → the strongest one, or null. At the same strength the one offered first stays (the order of the
 * offers is the order of the parts), so the result never flips between two runs.
 */
export function waehle(kandidaten = []) {
  let best = null;
  for (const k of kandidaten) {
    if (!k || !String(k.text ?? '').trim()) continue;
    if (!best || rangOf(k.kind) < rangOf(best.kind)) best = k;
  }
  return best;
}
