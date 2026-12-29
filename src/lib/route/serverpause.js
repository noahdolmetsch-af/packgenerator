// Map servers that ask to be left alone (Noah 28.12.2026, «nochmals testen» the fountains of a long tour).
//
// The free OpenStreetMap servers (Overpass) block an address for hours when it keeps asking right after a «busy» answer
// («Your address is blocked for 17 hours because it kept breaking the fair use limits (retrying right after busy answers)»).
// A long tour is asked in many pieces, and each piece tried every server in turn: exactly that pattern. Now a server that
// says how long to wait is left alone for that time, on this device and across a reload, and is not asked again before.
//
// The file name must not contain «overpass»: the browser tests answer every address with that word as Overpass.

const KEY = 'route.serverpause';
/**
 * A wait up to this long is waited out before the next question, instead of giving the piece up (Noah 29.12.2026, «Jetzt
 * prüfen»: the servers answer «too busy, wait 10 seconds»; the next piece came right away, and that is what gets an address
 * blocked for hours). Longer waits make the piece count as without an answer.
 */
export const SHORT_MS = 30_000;
/** At most this long (a server's number could be wrong). */
export const MAX_MS = 24 * 3600_000;

const store = () => {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
};

function readAll() {
  try {
    const v = JSON.parse(store()?.getItem(KEY) ?? '{}');
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
}
let memo = null;
const all = () => (memo ??= readAll());
function save() {
  try {
    store()?.setItem(KEY, JSON.stringify(memo ?? {}));
  } catch {
    /* full or blocked: the pause lives in memory only */
  }
}

/**
 * How long a server asks to be left alone (ms), from its answer: the text («blocked for 17 hours», «wait 10 seconds»)
 * or the Retry-After header (seconds). → 0 when it says nothing.
 */
export function pauseOf(text = '', retryAfter = null) {
  const s = String(text ?? '');
  const unit = { second: 1000, minute: 60_000, hour: 3600_000, day: 86_400_000 };
  const m = s.match(/blocked for (\d+(?:\.\d+)?) (second|minute|hour|day)s?/i) ?? s.match(/wait (\d+(?:\.\d+)?) (second|minute|hour|day)s?/i);
  let ms = m ? Number(m[1]) * unit[m[2].toLowerCase()] : 0;
  const ra = Number(retryAfter);
  if (Number.isFinite(ra) && ra > 0) ms = Math.max(ms, ra * 1000);
  return Math.min(ms, MAX_MS);
}

/** Leave the server at url alone for ms (every wait the server names, also «wait 10 seconds»). */
export function pauseServer(url, ms, now = Date.now()) {
  if (!url || !(ms > 0)) return;
  const until = now + Math.min(ms, MAX_MS);
  const map = all();
  if ((map[url] ?? 0) >= until) return;
  map[url] = until;
  for (const [k, v] of Object.entries(map)) if (!(v > now)) delete map[k];
  save();
}

/** Until when the server at url is left alone (ms since 1970), or 0. */
export function pausedUntil(url, now = Date.now()) {
  const until = all()[url] ?? 0;
  return until > now ? until : 0;
}

/** For tests: forget every pause. */
export function clearPauses() {
  memo = {};
  save();
}
