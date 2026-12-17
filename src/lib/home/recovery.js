/**
 * «Hinweiszeile auf Heute» (Noah 29.11.2026 «1b 2b 3b 4a 5a», thread «HFV in den Vordergrund holen»): the other side of the hints, when the
 * night was short or the HFV is far UNDER your own usual (the last 12 months, never other people). One observation, calm, never a diagnosis:
 * «Your sleep was 5 h 10, under your usual range (6 h 40–7 h 30). A calmer day fits.» The limits are your own range: under the lower quarter of the 12 months
 * and at least so far under the middle. The hint can be switched off (setting body.recovery). Pure; tests/hfv-recovery.test.js.
 */
import { normalOf } from '../auswerten/normal.js';
import { valueOf } from './body.js';
import { sleepPending } from '../schlaf-vorlaeufig.js';

export const RECOVERY_KEY = 'body.recovery';
export const RECOVERY_DEFAULTS = { on: true };
/** Sleep counts as short when it is under the lower quarter of the 12 months and at least this many minutes under the middle. */
export const SLEEP_UNDER_MIN = 60;
/** The HFV counts as low when it is under the lower quarter and at least this share under the middle. */
export const HRV_UNDER_SHARE = 0.1;
/** The days the usual range looks at. */
export const RECOVERY_LOOK_DAYS = 365;

export const cleanRecovery = (v) => ({ on: v?.on !== false });

const tableOf = (health) =>
  new Map((health ?? []).filter((r) => r?.date).map((r) => [r.date, { hrv: valueOf(r, 'hrv'), sleep: Number(r.sleep?.asleepMin) > 0 ? Math.round(Number(r.sleep.asleepMin)) : null }]));

/**
 * health: rows of healthDays (the last 12 months for the usual range); today: YYYY-MM-DD; settings: the stored value of RECOVERY_KEY.
 * → { kind: 'recovery', sleep: { min, usual, diff, lo, hi } | null, hrv: { v, usual, diff, lo, hi } | null } | null (diff = how far under the middle, positive; lo–hi = the usual range)
 */
export function recoveryHint({ health, today, settings }) {
  if (!cleanRecovery(settings).on) return null;
  const table = tableOf(health);
  const now = table.get(today);
  if (!now) return null;
  const low = (key, v, under) => {
    const n = v != null ? normalOf(table, key, today) : null;
    if (!n || !(v < n.q1)) return null;
    const diff = n.median - v;
    // lo–hi: your usual range (the middle half of the 12 months, as on Auswerten › Stand); the sentence names it (Noah «4a» 16.12.2026)
    return under(diff, n.median) ? { usual: Math.round(n.median), diff: Math.round(diff), lo: Math.round(n.q1), hi: Math.round(n.q3) } : null;
  };
  // a night that Fitbit has delivered only in part does not count yet (Noah 17.12.2026, schlaf-vorlaeufig.js)
  const s = sleepPending(now.sleep, today) ? null : low('sleep', now.sleep, (d) => d >= SLEEP_UNDER_MIN);
  const h = low('hrv', now.hrv, (d, m) => d >= m * HRV_UNDER_SHARE);
  if (!s && !h) return null;
  return { kind: 'recovery', sleep: s ? { min: now.sleep, ...s } : null, hrv: h ? { v: now.hrv, ...h } : null };
}
