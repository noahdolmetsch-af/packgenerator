/**
 * «Eine Wochenansicht» (Noah 29.11.2026 «1-5a», 2a): the kinds of one week, shown by the button «Kind: Normal ▾» in Training › Woche.
 * They change the shown week only; the goals stay (setMode in wochenlog.js). A week is lighter or harder, never both; the focus is
 * intervals or strength, never both.
 */
export const MODES = [
  { key: 'light', name: 'Lighter week', hint: 'Shows {share} percent of your hours for this week only.' },
  { key: 'hard', name: 'Harder week', hint: 'Shows {share} percent of your hours for this week only.' },
  { key: 'hit', name: 'Focus intervals', hint: 'Two bike units are intervals, the others easy. Small units make room, your hours stay.' },
  { key: 'kraft', name: 'Focus strength', hint: 'Three gym sessions, the bike stays easy. Small units make room, your hours stay.' },
  { key: 'ski', name: 'Ski tour week', hint: 'The ski tour takes the weekend and replaces cycling, running and the mini workout.' },
  { key: 'rain', name: 'Rainy week', hint: 'Cycling outdoors moves indoors.' },
];

/** The kinds after one is switched: the new state of `mode` when `key` is turned on or off. */
export function turnMode(mode, key) {
  const turn = { ...mode, [key]: !mode[key] };
  if (turn[key] && key === 'hard') delete turn.light;
  if (turn[key] && key === 'light') delete turn.hard;
  if (turn[key] && key === 'hit') delete turn.kraft;
  if (turn[key] && key === 'kraft') delete turn.hit;
  return turn;
}

/** «Stunden nur diese Woche» (Noah 29.11.2026 «1-5a»): the hours of one week written by hand (null takes them away). They replace «lighter» and «harder». */
export function withHours(mode, hours) {
  const out = { ...mode };
  delete out.hours;
  if (hours != null) {
    out.hours = hours;
    delete out.light;
    delete out.hard;
  }
  return out;
}
