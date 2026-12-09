/**
 * The small line under the pulse chart that says where the pulse comes from («Eine Pulsquelle pro Training», Noah 08.12.2026): «Pulse: chest strap» for a Garmin Edge
 * (a bike computer has no sensor of its own), «Pulse: Garmin» for another Garmin, «Pulse: Strava» for the rest, «Pulse: Fitbit» for the watch; when the watch stands in for
 * an unusable pulse of Strava, a second short part says why. Texts only (t()); the rule is pulsquelle.js.
 */
import { stravaKind } from './pulsquelle.js';
import { t } from '../i18n.svelte.js';

const WHY = {
  gaps: 'the other recording had holes',
  flat: 'the other recording was flat',
  high: 'the other recording had values far too high',
  low: 'the other recording dropped out',
  few: 'the other recording was too short',
};

/** kind: 'strava' | 'watch'; act: the Strava activity; fell: false | 'none' | 'gaps' | … (why Strava was left). → one line, «Pulse: …» with the reason when there is one. */
export function sourceText(kind, act, fell = false) {
  if (kind === 'watch') {
    const base = t('Pulse: Fitbit');
    return fell && WHY[fell] ? `${base} · ${t(WHY[fell])}` : base;
  }
  const k = stravaKind(act);
  return k === 'strap' ? t('Pulse: chest strap') : k === 'garmin' ? t('Pulse: Garmin') : t('Pulse: Strava');
}

export const fellText = (why) => (WHY[why] ? t(WHY[why]) : '');
