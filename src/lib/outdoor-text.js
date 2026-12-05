/**
 * The text of the phone reminder «Outdoors» (Noah 03.12.2026 «1-5a»): not the same sentence every day, but what helps today:
 * how many minutes are missing, how long it stays dry (hourly rain of the home forecast) and the latest start before the sun
 * sets (home place). A part that is not known is left out, never guessed. Pure; the sentences are those of the line on Heute.
 * fc: homeForecast(); place: the home place { lat, lon } | null; at: the time of the reminder as a Date.
 */
import { t } from './i18n.svelte.js';
import { dryWindow } from './home/fenster.js';
import { lightLine } from './outdoor.js';

export function remindBody({ left, day, at, fc = null, place = null }) {
  const out = [t('{min} min outdoors still to go today. Even a short walk counts.', { min: left })];
  const win = dryWindow(fc, day, at.getHours());
  if (win?.kind === 'dry') out.push(win.until ? t('Dry until {h}:00 today.', { h: win.until }) : t('Dry for the rest of the day.'));
  else if (win?.kind === 'later') out.push(t('Wet now, dry from {h}:00.', { h: win.from }));
  const light = lightLine(place, day, left, at);
  if (light) out.push(light.latest ? t('The sun sets at {set}. Start by {latest} and the light is enough for the rest.', { set: light.set, latest: light.latest }) : t('The sun sets at {set}.', { set: light.set }));
  return out.join(' ');
}
