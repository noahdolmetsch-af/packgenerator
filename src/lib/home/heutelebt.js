/**
 * «Das Heutebild weiss es» (Probe 3 von «Mutiger bedienen», Noah «1-5a» 19.12.2026, 4a: das Bild ersetzt die Zahlenzeile):
 * the drawn landscape under the greeting says the day without numbers. The sky is the weather of the day, the light is
 * last night: after a night under your usual range the light is low like in the evening, after a usual night the sun is
 * bright. The numbers come on a tap (weather: high and low; the night: «Dein Körper heute», which keeps them, «Jede Sache nur einmal»).
 * Observation only, never a diagnosis; the night's usual range is the one of recovery.js (loadRecoveryHint), never counted here again.
 * Pure rules here (tests/heutelebt.test.js); HeuteLebt.svelte draws. A switch in Ich › Darstellung › Zum Ausprobieren (ops.heutelebt).
 */
import { moodOf } from './heutebild.js';
import { loadRecoveryHint } from './hfv-data.js';
import { RECOVERY_KEY, cleanRecovery } from './recovery.js';

/**
 * The light of the night: 'short' (sleep under your usual range), 'calm' (only the HRV under it), 'good' (a value of last night
 * and neither under the usual), or null (no value of last night yet, or the hint is switched off: the picture says nothing about the night).
 */
export function lightOf({ has = false, on = true, hint = null } = {}) {
  if (!on || !has) return null;
  if (hint?.sleep) return 'short';
  if (hint?.hrv) return 'calm';
  return 'good';
}

/** The sky of the picture: night stays night, rain stays rain; after a night under the usual the light is the evening's. */
export function skyOf(hour, wet = false, light = null) {
  const mood = moodOf(hour, wet);
  if (mood === 'night' || mood === 'rain') return mood;
  return light === 'short' || light === 'calm' ? 'evening' : mood;
}

/** The word of the night in the sentence under the picture (a key of t()), or null. */
export const LIGHT_WORD = Object.freeze({
  short: 'Short night.',
  calm: 'HRV under your usual.',
  good: 'Night in your usual range.',
});

/** Reads what the light needs: today's row of healthDays, the switch of the recovery hint and the hint itself. → light or null */
export async function loadLight(d, today) {
  if (!d?.healthDays) return null;
  const row = await d.healthDays.where('date').equals(today).first();
  const has = Number(row?.hrvMs) > 0 || Number(row?.sleep?.asleepMin) > 0;
  const on = cleanRecovery((await d.settings.get(RECOVERY_KEY))?.value).on;
  if (!has || !on) return lightOf({ has, on });
  return lightOf({ has, on, hint: await loadRecoveryHint(d, today) });
}
