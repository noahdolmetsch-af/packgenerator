/**
 * «Freude nach jedem Training» (Noah «1-5a» 19.12.2026, Thread «Lücken in meinen Daten erfassen», Vorschlag 1a,
 * `docs/decisions/freude-wie-wars.md`): after «light, good, hard» on the card «How was it?» in Aktiv, the same row asks once
 * «And the fun?» with three faces (a little, good, a lot). One tap, optional, for every sport. Before, joy was only asked in the
 * debrief of a tour (freude.js, four scales), and Noah's real rides come from Strava and the watch without a debrief, so no answer
 * was ever kept.
 * Stored without a new table: on a Strava activity as `joy` (1–3, like `feelWord`), for a workout of the watch in the setting
 * training.healthfeel next to the word ({ w, joy }, healthfeel.js). Pure functions, no database, no clock.
 */

/** The three faces in the order shown: 1 = a little, 2 = good, 3 = a lot. `key` is an English key for t(). */
export const JOY_FACES = [
  { n: 1, face: '😐', key: 'a little|fun' },
  { n: 2, face: '🙂', key: 'good|fun' },
  { n: 3, face: '😄', key: 'a lot|fun' },
];
/** At least this many answers of one sport before a line names it. */
export const MIN_ANSWERS = 5;
/** At most this many sports in the line. */
const TOP = 3;

/** A kept joy value, made whole: 1, 2 or 3, else null. */
export const joyWhole = (v) => (Number.isInteger(v) && v >= 1 && v <= 3 ? v : null);

/** The change on a Strava activity for a tap on a face: the same face again takes the answer back. */
export function joyPatch(a, n) {
  const v = joyWhole(n);
  if (!v) return {};
  return { joy: joyWhole(a?.joy) === v ? null : v };
}

/**
 * Joy by sport: items [{ sport, joy }] (sport is the name shown) → [{ sport, n, mean }] for the sports with at least MIN_ANSWERS
 * answers, the highest mean first (then more answers, then the name).
 */
export function joyBySport(items = []) {
  const by = new Map();
  for (const it of items ?? []) {
    const j = joyWhole(it?.joy);
    const s = String(it?.sport ?? '').trim();
    if (!j || !s) continue;
    const cur = by.get(s) ?? { sport: s, n: 0, sum: 0 };
    cur.n += 1;
    cur.sum += j;
    by.set(s, cur);
  }
  return [...by.values()]
    .filter((x) => x.n >= MIN_ANSWERS)
    .map((x) => ({ sport: x.sport, n: x.n, mean: Math.round((x.sum / x.n) * 10) / 10 }))
    .sort((a, b) => b.mean - a.mean || b.n - a.n || a.sport.localeCompare(b.sport));
}

/** How many answers there are and how many sports have enough of them (for the line «still collecting»). */
export function joyCount(items = []) {
  const ok = (items ?? []).filter((it) => joyWhole(it?.joy) && String(it?.sport ?? '').trim());
  return { answers: ok.length, sports: joyBySport(ok).length };
}

/**
 * The line for «What the app knows about you» (group 'freude'): which sports give the most fun, or nothing while fewer than two sports
 * have enough answers (one sport alone compares with nothing). Observation only. t is passed in, num formats a number.
 * → [{ id, group, text, source }]
 */
export function joyLines(items, t, num = (n) => String(n)) {
  const list = joyBySport(items);
  if (list.length < 2) return [];
  const top = list.slice(0, TOP);
  const names = top.map((x) => t('{sport} ({mean} of 3)', { sport: x.sport, mean: num(x.mean) }));
  const total = list.reduce((s, x) => s + x.n, 0);
  return [
    {
      id: 'freude.top',
      group: 'freude',
      text: t('Most fun for you: {list}.', { list: names.join(', ') }),
      source: t('From your {n} answers «And the fun?» after a workout, sports with at least {min} answers.', { n: total, min: MIN_ANSWERS }),
    },
  ];
}
