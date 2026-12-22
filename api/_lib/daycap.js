/**
 * Paket R «Andere Menschen und Geld» (Noah 19.10.2026 «1b»: the app is open to everyone; rule
 * «0 Kosten»): a daily cap on the small server, so the free tiers of Vercel (about 1 million calls a
 * month) and Upstash (about 500 000 commands a month) are never passed, however many people use it.
 *
 * Every call of a function counts once per day (Europe/Zurich) for its own name and for the total.
 * Over a cap the server answers 429 «daily_cap» until midnight; nothing costs money, the app says
 * «Der Server hat heute genug gearbeitet. Morgen geht es wieder.» The watcher (/api/health, check
 * «tagesgrenze») opens a GitHub issue for Noah on a day that reached a cap.
 *
 * One Redis command per call (a small script: count, and give the key a 2-day life on the first count).
 * When the store is missing or does not answer, nothing is blocked (the cap only protects the store).
 *
 *   cap:<YYYY-MM-DD>:<name>   calls of one function that day
 *   cap:<YYYY-MM-DD>:total    calls of all of them
 */

/** Calls per day. A name that is missing here counts only for the total. */
export const DAY_CAPS = {
  total: 4000,
  sync: 2500,
  google: 800,
  'google-callback': 200,
  strava: 800,
  pay: 300,
  booking: 600,
  // cron-job.org wakes the server every minute (1440 a day); 25.10.2026 had 25 hours (end of summer time),
  // so its 1500 ticks plus the phones' own calls passed the old cap of 1500 and stopped the last reminders
  push: 2000,
  linkcheck: 300,
  spielerplus: 300, // Spielerplus-Kalender 06.11.2026: the private calendar link read for the app (api/linkcheck.js POST ?a=spielerplus)
  trainingpeaks: 300, // TrainingPeaks-Plan 19.11.2026: the private calendar link read for the app (api/linkcheck.js POST ?a=trainingpeaks)
  account: 300,
  rwgps: 200, // «Neue Quellen» 20.10.2026: Ride with GPS links (api/lake.js ?action=rwgps)
  group: 1500, // Gruppen-Live-Karte 25.10.2026: the group map of a ride (api/sync.js ?action=group)
  mini: 600, // Mini-Tools 28.10.2026: questions shared by link and their answers (api/sync.js ?action=mini)
  ask: 150, // «Frag Gemini» 23.11.2026: the free tier of Gemini must not be used up by one day (api/ask.js)
  youtube: 80, // Video-Vorschläge 20.12.2026: one search costs 100 of YouTube's 10 000 free units a day (api/lake.js ?action=youtube; Vercel's cache keeps an answer a day)
  feed: 300, // Hören «Mehr Folgen» 21.12.2026: all episodes of a podcast from its feed (api/lake.js ?action=feed; Vercel's cache keeps an answer 6 hours)
  fyyd: 400, // Hören «Mehr Quellen» 21.12.2026: the free German directory fyyd.de (api/lake.js ?action=fyyd)
  ov: 1500, // stops and departures (api/lake.js ?action=ov-…; Vercel's cache answers most)
};
/**
 * Never counted: the watcher must always be able to look, and the tick of cron-job.org (api/push.js ?a=tick).
 * The tick is not counted since 04.12.2026 (Noah «1a 2b 3b», Upstash mail at 90 %): counting cost 1 of its 5
 * Redis commands every minute, and it filled the total (on 23.11.2026 the total was reached, 1440 of 4594 calls
 * were ticks). It never stops because of a cap (on 27.10.2026 cron-job.org switched itself off after many 429);
 * it needs the secret tick code, a wrong code costs the server one read at most.
 */
export const UNCAPPED = new Set(['health', 'tick']);
export const CAP_TTL_S = 2 * 86_400;

export const CAP_LUA =
  "local n = redis.call('INCR', KEYS[1]) if n == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end " +
  "local t = redis.call('INCR', KEYS[2]) if t == 1 then redis.call('EXPIRE', KEYS[2], ARGV[1]) end " +
  'return {n, t}';

/** The day in Switzerland, YYYY-MM-DD. */
export const dayOf = (ms = Date.now()) => new Date(ms).toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });
export const capKeys = (name, day) => ({ one: `cap:${day}:${name}`, all: `cap:${day}:total` });

/**
 * Count one call of `name`. → { n, total, over } (over: the name's cap or the total cap is passed),
 * or null when nothing was counted (uncapped name, no store, the store failed).
 */
export async function countCall(store, name, now = Date.now(), caps = DAY_CAPS) {
  if (!store || UNCAPPED.has(name)) return null;
  const k = capKeys(name, dayOf(now));
  let out;
  try {
    out = await store.cmd('EVAL', CAP_LUA, 2, k.one, k.all, CAP_TTL_S);
  } catch {
    return null;
  }
  const n = Number(out?.[0]) || 0;
  const total = Number(out?.[1]) || 0;
  const own = caps[name];
  const overTotal = total > caps.total;
  return { n, total, over: overTotal || (Number.isFinite(own) && n > own) };
}

/** The day's numbers for the watcher: { day, total, limit, over: [names over their cap], top: [the four busiest names with their calls] }. */
export async function dayUsage(store, day, caps = DAY_CAPS) {
  const names = Object.keys(caps).filter((n) => n !== 'total');
  const vals = (await store.cmd('MGET', capKeys('total', day).all, ...names.map((n) => capKeys(n, day).one))) ?? [];
  const total = Number(vals[0]) || 0;
  const over = names.filter((n, i) => (Number(vals[i + 1]) || 0) >= caps[n]);
  if (total >= caps.total) over.unshift('total');
  const top = names
    .map((name, i) => ({ name, n: Number(vals[i + 1]) || 0 }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n)
    .slice(0, 4);
  return { day, total, limit: caps.total, over, top };
}
