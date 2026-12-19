/**
 * «Hören» player (Noah 19.12.2026 «Podcasts direkt in der App abspielen», «der Podcast-Player soll super cool sein, viele Funktionen haben und
 * Podcasts im Hintergrund abspielen können»): the pure rules of the player, tested in tests/hoeren-player.test.js.
 * Where it stops and what it knows: speed, jumps, sleep timer, the place you stopped at (kept per episode on this device, db.meta, not in the backup).
 */
export const RATES = [0.8, 1, 1.2, 1.5, 1.75, 2];
export const JUMP_BACK = 15; // seconds
export const JUMP_FWD = 30;
export const SLEEP_MINUTES = [5, 15, 30, 45, 60];
export const END_OF_EPISODE = -1; // sleep timer value: stop when this episode ends
export const POS_KEEP_DAYS = 90;
export const POS_KEEP_MAX = 200;
export const POS_KEY = 'hoeren.pos';
export const RATE_KEY = 'hoeren.rate';

/** «7:05» or «1:02:03» (whole seconds; nothing negative or unknown). */
export function clock(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`;
}

/** A position inside [0, duration] (duration unknown: only not below 0). */
export const clampPos = (pos, dur) => Math.max(0, Number.isFinite(dur) && dur > 0 ? Math.min(pos, dur) : pos);

/** The next speed in the list after `rate`, round and round. */
export function nextRate(rate) {
  const i = RATES.findIndex((r) => Math.abs(r - rate) < 0.01);
  return RATES[(i + 1) % RATES.length];
}
export const rateText = (r) => `${String(r).replace('.', ',')}×`;

/** Where to start an episode: the kept place, 3 s earlier so you are back in the sentence; nothing for the first 10 s or the last 20 s. */
export function resumeAt(kept, dur = 0) {
  const t = Number(kept?.t) || 0;
  const d = Number(kept?.d) || Number(dur) || 0;
  if (t < 10) return 0;
  if (d && t > d - 20) return 0;
  return Math.max(0, t - 3);
}

/** The kept places with one added (or taken away with `drop`): newest first, not older than POS_KEEP_DAYS, at most POS_KEEP_MAX. now: ms. */
export function keepPos(all, id, t, d, now = Date.now(), drop = false) {
  const out = { ...(all ?? {}) };
  if (drop) delete out[id];
  else out[id] = { t: Math.round(t), d: Math.round(d), at: now };
  const limit = now - POS_KEEP_DAYS * 86400e3;
  return Object.fromEntries(
    Object.entries(out)
      .filter(([, v]) => v && v.at >= limit)
      .sort((a, b) => b[1].at - a[1].at)
      .slice(0, POS_KEEP_MAX),
  );
}

/** Minutes left of a sleep timer that ends at `endAt` (ms), rounded up; 0 when over. */
export const sleepLeft = (endAt, now = Date.now()) => (endAt ? Math.max(0, Math.ceil((endAt - now) / 60000)) : 0);

/** Has the episode been listened to nearly to the end? (then it counts as heard) */
export const finished = (t, d) => d > 60 && t >= d - 20;

/** How far along (0 to 1), for the thin bar. */
export const fraction = (t, d) => (d > 0 ? Math.min(1, Math.max(0, t / d)) : 0);
