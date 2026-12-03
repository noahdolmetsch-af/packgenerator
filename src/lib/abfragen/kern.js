/**
 * «Frage des Moments» (Noah 30.11.2026 «1-5a», Thread «Wie geht's-Fragen täglich sichtbar machen»): the four questions that the analyses
 * need most, asked with one tap straight on Heute. Morning: how you slept and how full the battery is; evening: the mood and how
 * happy you are with the day. Only the rules, nothing is read or written here (tests/abfragen-kern.test.js); the strip is
 * src/lib/home/heute/bausteine/FrageDesMoments.svelte.
 *
 * Everything is a suggestion: a question that is switched off in «Wi gaht's?» stays away, a question put away today (skip, «Heute nicht»)
 * stays away, nothing is counted or reminded. The same four questions also come first in the window of the round (coreFirst).
 */
import { QUESTION, settingOf, configOf, fromChecks, dayOf, isQuiet, roundsOf } from '../abfragen.js';
import { dailyValues } from '../abauswertung.js';
import { partOfDay } from '../dayclock.js';
import { addDays } from '../flow.js';

/** The core questions by part of the day. */
export const CORE = {
  morning: ['erholung.schlaf', 'erholung.akku'],
  evening: ['spass.stimmung', 'erreicht.zufrieden'],
};
export const CORE_IDS = new Set([...CORE.morning, ...CORE.evening]);
/** A short name for the line after an answer (English source for t()). */
export const SHORT = {
  'erholung.schlaf': 'Sleep|short',
  'erholung.akku': 'Battery|short',
  'spass.stimmung': 'Mood|short',
  'erreicht.zufrieden': 'Satisfaction|short',
};
/** From this many days with an answer the line names your usual value. */
export const MIN_USUAL = 5;

/**
 * The window of the round asks the core questions first (Noah «1-5a», 4a): the evening window starts with the mood and the
 * satisfaction, the morning window with sleep and battery. Stable: the rest keeps its order. part: 'morning' | 'rest' | 'evening'
 * (windowPart in abfragen.js). rows: dueList / dataDue rows (`q.id`). → the rows, core first.
 */
export function coreFirst(rows = [], part = 'morning') {
  const first = part === 'evening' ? [...CORE.evening, 'erholung.akku'] : CORE.morning;
  const rank = (d) => {
    const i = first.indexOf(d?.q?.id);
    return i < 0 ? first.length : i;
  };
  return rows.map((d, i) => [d, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(([d]) => d);
}

/** The usual value of a question: the mean of the daily values of the 30 days before today, with the number of days; null under MIN_USUAL days. */
export function usualOf(rows = [], qid, today) {
  const per = dailyValues(rows, qid);
  const from = addDays(today, -30);
  const vals = Object.entries(per).filter(([d]) => d >= from && d < today).map(([, v]) => v);
  if (vals.length < MIN_USUAL) return null;
  return { mean: Math.round((vals.reduce((s, v) => s + v, 0) / vals.length) * 10) / 10, n: vals.length };
}

/**
 * The part of the day the strip belongs to: 'morning' (05:00 to 17:59), 'evening' (18:00 to 23:59) or null after midnight.
 * `now` is a stamp 'YYYY-MM-DDTHH:MM'. Also tells when the door «More questions» may stand without questions (momentDoor in the strip).
 */
export function momentPart(now) {
  if (!now) return null;
  const hour = Number(String(now).slice(11, 13));
  const dayPart = partOfDay(hour);
  return dayPart === 'evening' ? 'evening' : dayPart === 'night' ? (hour >= 22 ? 'evening' : null) : 'morning';
}

/**
 * What the strip on Heute shows now. `now` is a stamp 'YYYY-MM-DDTHH:MM'; answers / checks as abQuery gives them; snooze the «put away» record.
 * Morning and daytime (05:00 to 17:59): sleep and battery; evening (18:00 to 23:59): mood and satisfaction; after midnight nothing.
 * → null (nothing to show) or { part, items: [{ q, done, value, skipped, usual }], next, left }
 *   next: the first item that is neither answered nor put away (one question at a time); left: how many are not answered and not put away.
 */
export function momentOf({ now, today, cfg = null, answers = [], checks = [], snooze = {} } = {}) {
  if (!now || !today) return null;
  const c = configOf(cfg);
  const part = momentPart(now);
  if (!part) return null;
  if (isQuiet(snooze, now, roundsOf(c.rounds))) return null;
  const rows = [...answers, ...fromChecks(checks)];
  const items = CORE[part]
    .map((id) => QUESTION[id])
    .filter((q) => q && settingOf(c, q).on)
    .map((q) => {
      const mine = rows.filter((r) => r.day === today && r.qid === q.id && r.value != null).sort((a, b) => String(a.at ?? '').localeCompare(String(b.at ?? ''))).at(-1);
      const put = snooze?.[q.id];
      return {
        q,
        done: !!mine,
        value: mine?.value ?? null,
        skipped: !mine && !!put && dayOf(put) >= today,
        usual: usualOf(rows, q.id, today),
      };
    });
  if (!items.length) return null;
  const open = items.filter((x) => !x.done && !x.skipped);
  return { part, items, next: open[0] ?? null, left: open.length };
}

/**
 * «Sofort sehen, was die Antwort bringt» (Noah 30.11.2026 «1-5a», Teil C): the series key of each core question in «Zusammenhänge»
 * (erkenntnisse.js) and the names of the values a waiting link can have. The names are the English sources the page Erkenntnisse already
 * translates; the own number questions (`own:<id>`) are named by their text, which the user typed.
 */
export const SERIES_KEY = {
  'erholung.schlaf': 'sleepFelt',
  'erholung.akku': 'battery',
  'spass.stimmung': 'mood',
  'erreicht.zufrieden': 'sat',
};
export const WAIT_NAME = {
  hrv: 'HRV',
  sleepH: 'Sleep (Fitbit)',
  sleepFelt: 'Sleep felt',
  battery: 'Battery',
  mood: 'Mood',
  sat: 'Satisfaction',
  km: 'Bike km',
  med: 'Meditation',
  steps: 'Steps',
  rhr: 'Resting pulse',
  azm: 'Active zone minutes',
};

/**
 * The link that is nearest to showing and that your answers feed: of the waiting pairs (`soonOf(...).waiting`: { x, y, n }, not yet
 * ready) those that have one of the answered questions on one side, and of those the one with the most days already.
 * qids: the questions answered today. minDays: the days a pair needs (MIN_DAYS). → { x, y, n, left } or null.
 * A pair whose other side has no name is left out (a weather or appointment value the strip cannot name in one word).
 */
export function waitFor(waiting = [], qids = [], minDays = 14, own = {}) {
  const mine = new Set(qids.map((q) => SERIES_KEY[q]).filter(Boolean));
  const named = (k) => !!WAIT_NAME[k] || (String(k).startsWith('own:') && !!own[k]);
  let best = null;
  for (const w of waiting) {
    if (!w || w.n >= minDays) continue;
    if (!(mine.has(w.x) || mine.has(w.y)) || !named(w.x) || !named(w.y)) continue;
    if (!best || w.n > best.n) best = w;
  }
  return best ? { x: best.x, y: best.y, n: best.n, left: minDays - best.n } : null;
}
