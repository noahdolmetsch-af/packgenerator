/**
 * «Du sitzt oft länger» (Noah 23.12.2026 «4a»): when you often sit on after the gong, the start of the meditation says so once and offers the next longer duration.
 * It learns only from YOUR last sessions with a fixed time (never from others), says what was («meist etwa 3 Minuten länger»), and you decide: a tap picks the duration,
 * «Nicht jetzt» is quiet for 30 days. tests/laenger.test.js.
 */
import { extraSecOf, LONGER_SEC } from './laenger.js';

/** The last sessions looked at. */
export const LOOK_AT = 10;
/** At least this many of them sat longer before the line is said. */
export const MIN_LONGER = 3;
/** The setting that holds «Nicht jetzt»: { until: 'YYYY-MM-DD' }. */
export const HINT_KEY = 'flow.medLaenger';
export const QUIET_DAYS = 30;

const median = (l) => {
  const s = [...l].sort((a, b) => a - b);
  return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : null;
};

/**
 * How much longer you usually sit: { n (sessions looked at), longer (how many sat longer), min (the usual extra, whole minutes, at least 1) } or null when fewer
 * than MIN_LONGER of the last LOOK_AT sessions with a fixed time sat longer.
 */
export function usualExtra(sessions = [], actId = 'meditation') {
  const list = sessions
    .filter((s) => s?.actId === actId && !s.open && Number(s.sec) >= 60)
    .sort((a, b) => String(b.at ?? '').localeCompare(String(a.at ?? '')))
    .slice(0, LOOK_AT);
  const extras = list.map(extraSecOf).filter((x) => x >= LONGER_SEC);
  if (extras.length < MIN_LONGER) return null;
  return { n: list.length, longer: extras.length, min: Math.max(1, Math.round(median(extras) / 60)) };
}

/**
 * The duration to suggest for the one chosen now: the preset nearest to «chosen + usual extra» that is longer than the chosen one → minutes, or null.
 * presets: MED_DURATIONS.
 */
export function suggestMinutes(chosen, extraMin, presets = []) {
  const want = Number(chosen) + Number(extraMin);
  const bigger = presets.filter((p) => p > chosen);
  if (!bigger.length || !(extraMin >= 1)) return null;
  return bigger.reduce((best, p) => (Math.abs(p - want) < Math.abs(best - want) ? p : best), bigger[0]);
}

/** Is the line quiet now (the person said «Nicht jetzt»)? */
export const quietNow = (rec, today) => !!rec?.until && String(rec.until) >= String(today);
