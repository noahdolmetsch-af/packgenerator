/**
 * «Analyse»: how a value is written, the same on the tiles, the page of one value and «Eigenes Diagramm».
 * num: the number formatter of i18n (passed in, so this file stays plain).
 */
import { shown } from '../messwerte.js';
import { bedText } from '../koerper.js';
import { niceScale, tickText, minuteText, MINUTE_STEPS } from '../charts/axis.js';

export function valueText(x, v, num) {
  if (v == null || !Number.isFinite(v)) return '–';
  if (x.key === 'sleep') return shown('sleep', v, num);
  if (x.key === 'bed') return bedText(v);
  if (x.key === 'skin') return `${v > 0 ? '+' : ''}${num(Math.round(v * 10) / 10)}`;
  if (x.dec) return num(Math.round(v * 10) / 10);
  if (x.key === 'actHours') return num(Math.round(v));
  if (Math.abs(v) < 20 && !x.sum) return num(Math.round(v * 10) / 10);
  return num(Math.round(v));
}

/**
 * The value as valueText writes it, as a number again: so a change is worked out from what stands on the page
 * (51 and 49 give −2, not the hidden −2.9). Sleep, bedtime and skin keep their own writing and are left as they are.
 */
export function roundedLike(x, v) {
  if (v == null || !Number.isFinite(v) || x.key === 'sleep' || x.key === 'bed') return v;
  if (x.key === 'skin' || x.dec || (Math.abs(v) < 20 && !x.sum && x.key !== 'actHours')) return Math.round(v * 10) / 10;
  return Math.round(v);
}

/** The unit after the number (sleep and bedtime carry it in the number). */
export const unitText = (x) => (x.key === 'sleep' || x.key === 'bed' ? '' : (x.unit ?? ''));

/**
 * The value axis of an item (Noah 27.10.2026 «genaue Werte»): round, labelled steps from charts/axis.js.
 * Sleep in hours («7 h 30»), bedtime in half hours, everything else in round numbers. zero: start at 0 (sums).
 * → { sc: { lo, hi, step, ticks }, text(v) }
 */
export function axisOf(x, values, num, { zero = false, count = 4 } = {}) {
  if (x?.key === 'sleep') return { sc: niceScale(values, { zero, count, steps: MINUTE_STEPS }), text: minuteText };
  if (x?.key === 'bed') return { sc: niceScale(values, { zero: false, count, steps: [15, 30, 60, 120] }), text: (v) => bedText(v) };
  // counts (ticks, sessions) only ever step in whole numbers
  const sc = niceScale(values, { zero, count, integer: x?.unit === '×' || x?.tick === true });
  return { sc, text: (v) => tickText(v, sc.step, num) };
}
