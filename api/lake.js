/**
 * GET /api/lake?step=now (Paket G, #9 «Seetemperatur Zürichsee», Noah 19.10.2026): the water of Lake
 * Zurich for the app, public data, no key and no storage.
 *
 *   → { at, now: { at, water, air? } | null, days: [{ day, min, max, mean, n }] (last 30 days of the
 *       measurement Stadt Zürich, Mythenquai, per Zurich day), forecast: [{ day, water, min, max }]
 *       (next days of the Eawag Alplakes model, [] when it is not there), sources }
 *
 * The daily values are summed up here so the answer stays small. Vercel's cache keeps an answer for
 * 30 minutes (the city measures every 10). 502 only when neither source answers.
 * Logic: api/_lib/lake.js.
 *
 * «Neue Quellen» (Noah 20.10.2026): the same function also fetches other public data without a key,
 * because the Vercel plan allows only 12 functions (?action= picks it; no action: the lake as before):
 *   ?action=rwgps&kind=route|trip&id=…[&privacy=…]  → { gpx, file }   (api/_lib/rwgps.js)
 *   ?action=ov-stops&lat=…&lon=…                    → { stops }       (api/_lib/ov.js, transport.opendata.ch)
 *   ?action=ov-departures&id=…                      → { stop, departures }
 *   ?action=kurse&id=gold|smi|usdchf|lik|y:SYMBOL       → the daily closes of «Kursblick» (api/_lib/kurse.js); y:NESN.SW is any Yahoo symbol
 *   ?action=youtube&q=…[&page=<token>]              → { q, items, next }  videos for Hören with Noah's key (api/_lib/youtube.js, YOUTUBE_API_KEY); page = «Mehr laden»
 *   ?action=feed&id=<Apple show number>             → { id, name, eps }  all episodes of a podcast from its own feed (api/_lib/podfeed.js)
 *   ?action=fyyd&q=…  |  ?action=fyyd&id=…&page=…   → { shows } | { id, name, maker, art, eps, next }  the free German directory fyyd.de
 */
import { route, json, ApiError, pick } from './_lib/core.js';
import { lakeNow } from './_lib/lake.js';
import { fetchRwgps, cleanRef, RwgpsError } from './_lib/rwgps.js';
import { ovStops, ovDepartures, okStopId } from './_lib/ov.js';
import { kursReihe, okAsset, KurseError } from './_lib/kurse.js';
import { findVideos, okQuery, okPage, YoutubeError, YT_ENV } from './_lib/youtube.js';
import { feedOf, fyydSearch, fyydEpisodes, okShowId, okFyydId, okWord, FeedError } from './_lib/podfeed.js';

export const CACHE = 'public, max-age=300, s-maxage=1800, stale-while-revalidate=3600';
/** Fix 21.10.2026: an answer without the preview is kept only briefly, so the next one tries again soon. */
export const CACHE_SHORT = 'public, max-age=120, s-maxage=300, stale-while-revalidate=600';
export const RWGPS_CACHE = 'public, max-age=300, s-maxage=600';
export const STOPS_CACHE = 'public, max-age=600, s-maxage=3600';
export const BOARD_CACHE = 'public, max-age=20, s-maxage=30';
export const KURSE_CACHE = 'public, max-age=3600, s-maxage=21600, stale-while-revalidate=86400';
/** Video suggestions (Hören): one search costs 100 of YouTube's 10 000 free units a day, so an answer is kept a whole day. */
export const YT_CACHE = 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400';
/** Podcast feeds and fyyd (Hören «Mehr Folgen», Noah 21.12.2026): a show gets new episodes about daily, so an answer is kept 6 hours. */
export const FEED_CACHE = 'public, max-age=1800, s-maxage=21600, stale-while-revalidate=86400';
export const ACTIONS = ['rwgps', 'ov-stops', 'ov-departures', 'kurse', 'youtube', 'feed', 'fyyd'];

const RWGPS_ERRORS = {
  invalid: [400, 'Use ?action=rwgps&kind=route|trip&id=<number>.'],
  not_found: [404, 'Ride with GPS does not know this route.'],
  not_public: [403, 'This route is not public on Ride with GPS.'],
  too_big: [413, 'This route is too big.'],
  unreachable: [502, 'Ride with GPS could not be reached right now.'],
};

export function makeHandler({ doFetch = (...a) => fetch(...a), clock = () => new Date(), timeout, capStore, env = process.env } = {}) {
  const opts = capStore === undefined ? {} : { capStore };
  const t = timeout ? { timeout } : {};
  const lake = route(
    {
      GET: async (request) => {
        const step = new URL(request.url).searchParams.get('step') ?? 'now';
        if (step !== 'now') throw new ApiError(400, 'unknown_step', 'Use ?step=now.');
        let body;
        try {
          body = await lakeNow({ doFetch, now: clock(), ...t });
        } catch {
          throw new ApiError(502, 'source_unreachable', 'The lake data could not be fetched right now.');
        }
        return json(request, 200, body, { 'Cache-Control': body.sources?.forecast ? CACHE : CACHE_SHORT });
      },
    },
    'lake',
    opts,
  );

  const rwgps = route(
    {
      GET: async (request) => {
        const q = new URL(request.url).searchParams;
        const ref = cleanRef({ kind: q.get('kind') ?? 'route', id: q.get('id') ?? '', privacy: q.get('privacy') ?? '' });
        if (!ref) throw new ApiError(400, 'invalid', RWGPS_ERRORS.invalid[1]);
        try {
          const body = await fetchRwgps(ref, { doFetch, ...t });
          return json(request, 200, body, { 'Cache-Control': RWGPS_CACHE });
        } catch (err) {
          const code = err instanceof RwgpsError && RWGPS_ERRORS[err.code] ? err.code : 'unreachable';
          throw new ApiError(RWGPS_ERRORS[code][0], code, RWGPS_ERRORS[code][1]);
        }
      },
    },
    'rwgps',
    opts,
  );

  const ov = route(
    {
      GET: async (request) => {
        const q = new URL(request.url).searchParams;
        if (q.get('action') === 'ov-stops') {
          const lat = Number(q.get('lat'));
          const lon = Number(q.get('lon'));
          if (!q.get('lat') || !q.get('lon') || !Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) throw new ApiError(400, 'invalid', 'Use ?action=ov-stops&lat=…&lon=….');
          try {
            return json(request, 200, await ovStops({ lat, lon }, { doFetch, ...t }), { 'Cache-Control': STOPS_CACHE });
          } catch {
            throw new ApiError(502, 'source_unreachable', 'The timetable could not be reached right now.');
          }
        }
        const id = q.get('id') ?? '';
        if (!okStopId(id)) throw new ApiError(400, 'invalid', 'Use ?action=ov-departures&id=<stop number>.');
        try {
          return json(request, 200, await ovDepartures(id, { doFetch, ...t }), { 'Cache-Control': BOARD_CACHE });
        } catch {
          throw new ApiError(502, 'source_unreachable', 'The timetable could not be reached right now.');
        }
      },
    },
    'ov',
    opts,
  );

  const kurse = route(
    {
      GET: async (request) => {
        const id = okAsset(new URL(request.url).searchParams.get('id') ?? '');
        if (!id) throw new ApiError(400, 'invalid', 'Use ?action=kurse&id=gold|smi|usdchf|lik|y:SYMBOL.');
        try {
          return json(request, 200, await kursReihe(id, { doFetch, now: clock(), ...t }), { 'Cache-Control': KURSE_CACHE });
        } catch (err) {
          if (err instanceof KurseError && err.code === 'unknown') throw new ApiError(400, 'invalid', 'Use ?action=kurse&id=gold|smi|usdchf|lik|y:SYMBOL.');
          throw new ApiError(502, 'source_unreachable', 'The prices could not be fetched right now.');
        }
      },
    },
    'kurse',
    opts,
  );

  const youtube = route(
    {
      GET: async (request) => {
        const q = okQuery(new URL(request.url).searchParams.get('q'));
        if (!q) throw new ApiError(400, 'invalid', 'Use ?action=youtube&q=<2 to 80 characters>.');
        const rawPage = new URL(request.url).searchParams.get('page');
        const page = okPage(rawPage);
        if (rawPage && !page) throw new ApiError(400, 'invalid', 'Use ?action=youtube&q=<2 to 80 characters>[&page=<token from the last answer>].');
        try {
          return json(request, 200, await findVideos(q, { key: pick(YT_ENV, env), page, doFetch, ...t }), { 'Cache-Control': YT_CACHE });
        } catch (err) {
          const code = err instanceof YoutubeError ? err.code : 'unreachable';
          if (code === 'no_key') throw new ApiError(503, 'no_key', 'The YouTube key is not set on the server yet.');
          if (code === 'quota') throw new ApiError(429, 'quota', 'YouTube has answered enough for today. Tomorrow it works again.');
          throw new ApiError(502, 'source_unreachable', 'YouTube could not be reached right now.');
        }
      },
    },
    'youtube',
    opts,
  );

  const feedFail = (err) => {
    const code = err instanceof FeedError ? err.code : 'unreachable';
    if (code === 'not_found') return new ApiError(404, 'not_found', 'The directory knows no such show.');
    if (code === 'no_feed') return new ApiError(404, 'no_feed', 'This show has no feed of its own.');
    return new ApiError(502, 'source_unreachable', 'The podcast could not be reached right now.');
  };

  const feed = route(
    {
      GET: async (request) => {
        const id = okShowId(new URL(request.url).searchParams.get('id'));
        if (!id) throw new ApiError(400, 'invalid', 'Use ?action=feed&id=<Apple show number>.');
        try {
          return json(request, 200, await feedOf(id, { doFetch, ...t }), { 'Cache-Control': FEED_CACHE });
        } catch (err) {
          throw feedFail(err);
        }
      },
    },
    'feed',
    opts,
  );

  const fyyd = route(
    {
      GET: async (request) => {
        const p = new URL(request.url).searchParams;
        const id = okFyydId(p.get('id'));
        const q = okWord(p.get('q'));
        const page = Math.max(0, Math.min(200, Math.floor(Number(p.get('page') ?? 0)) || 0));
        if (!id && !q) throw new ApiError(400, 'invalid', 'Use ?action=fyyd&q=<2 to 60 characters> or ?action=fyyd&id=<number>&page=<n>.');
        try {
          const body = id ? await fyydEpisodes(id, page, { doFetch, ...t }) : await fyydSearch(q, { doFetch, ...t });
          return json(request, 200, body, { 'Cache-Control': FEED_CACHE });
        } catch (err) {
          throw feedFail(err);
        }
      },
    },
    'fyyd',
    opts,
  );

  return (request) => {
    const action = new URL(request.url).searchParams.get('action');
    if (action == null) return lake(request);
    if (action === 'rwgps') return rwgps(request);
    if (action === 'kurse') return kurse(request);
    if (action === 'youtube') return youtube(request);
    if (action === 'feed') return feed(request);
    if (action === 'fyyd') return fyyd(request);
    if (action === 'ov-stops' || action === 'ov-departures') return ov(request);
    if (request.method === 'OPTIONS') return lake(request);
    return json(request, 400, { error: 'unknown_action', code: 'unknown_action', message: `Use ?action=${ACTIONS.join(', ')} or no action.` });
  };
}

const handler = makeHandler();
export const GET = handler;
export const OPTIONS = handler;
