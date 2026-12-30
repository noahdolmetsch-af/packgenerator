/**
 * «Teste es 14 Tage» für einen Hebel (Noah «5c» 29.12.2026, Idee 9 «Lern-Journal»): the one place that starts the try with an end for a lever,
 * used by Auswerten › Zusammenhänge and by the page «Was die App weiss». The try lives in «Experiment mit Ende» (ruhig/versuche.js) and
 * writes its result back there; the lever finds it again by its question (`askOfLever`, erkenntnisse/words.js).
 */
import { EXP_KEY, expsOf, newExp } from '../ruhig/versuche.js';
import { readSetting, saveSetting } from '../ruhig/store.js';

/** Starts a 14-day try; false when the question or the value is not allowed (newExp gives null). */
export async function startLeverTry({ q, change, today, metric, days = 14 }) {
  const e = newExp({ q, change, from: today, days, metric });
  if (!e) return false;
  await saveSetting(EXP_KEY, [...expsOf(await readSetting(EXP_KEY)), e]);
  return true;
}
