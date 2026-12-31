/**
 * /api/news (Paket Q #148 «Hinweise und News-Feed», Noah 19.10.2026 «1a 2a»): a browser cannot read
 * other sites' feeds, so this small function reads them for the app. No key, no storage, free.
 *
 *   GET ?feed=<https address>   → { ok, title, items: [{ title, link, date }] }   (RSS or Atom)
 *   GET ?alerts=weather         → { ok, warnings: [...] }  MeteoSwiss warnings via MeteoAlarm (Atom, CAP)
 *   GET ?alerts=avalanche       → { ok, level, link }       highest danger level of the SLF bulletin
 *
 * At most 1.5 MB per feed (the weather feed is bigger, up to 6 MB: about 2 MB on a stormy day), 6 seconds;
 * only https addresses of public host names.
 */
import { route, json, ApiError } from './_lib/core.js';
import { parseFeed, parseWarnings, avalancheLevel, safeFeedUrl } from './_lib/news.js';

export const TIMEOUT_MS = 6000;
export const MAX_BYTES = 1_500_000;
// MeteoAlarm's Swiss feed holds every warning of every region: 2.1 MB on 31.12.2026 (31.12.2026: it was refused as too big)
export const WEATHER_MAX_BYTES = 6_000_000;
// the SLF bulletin is 2.1 MB once unpacked (135 regional bulletins, 31.12.2026): it was refused as «too_big», so the app never saw a level
export const AVALANCHE_MAX_BYTES = 6_000_000;
export const WEATHER_FEED = 'https://feeds.meteoalarm.org/feeds/meteoalarm-legacy-atom-switzerland';
export const AVALANCHE_JSON = 'https://aws.slf.ch/api/bulletin/caaml/de/json';
export const AVALANCHE_PAGE = 'https://www.slf.ch/de/lawinenbulletin-und-schneesituation/';
// MeteoAlarm answers «406 Not Acceptable» to a narrow Accept list (31.12.2026), so ask for anything
export const WEATHER_ACCEPT = '*/*';
const UA = 'PackGenerator-news/1.0 (+https://noahdolmetsch-af.github.io/packgenerator/)';

export function makeHandler({ doFetch = (...a) => fetch(...a), timeout = TIMEOUT_MS } = {}) {
  async function get(url, accept, maxBytes = MAX_BYTES) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), timeout);
    try {
      const res = await doFetch(url, { redirect: 'follow', signal: ctl.signal, headers: { 'User-Agent': UA, Accept: accept } });
      if (!res.ok) throw new ApiError(502, 'source_failed', `The source answered ${res.status}.`);
      const text = await res.text();
      if (text.length > maxBytes) throw new ApiError(502, 'too_big', 'The source is too big.');
      return text;
    } catch (err) {
      if (err instanceof ApiError) throw err;
      throw new ApiError(502, 'source_unreachable', 'The source did not answer.');
    } finally {
      clearTimeout(timer);
    }
  }

  return route(
    {
      GET: async (request) => {
        const q = new URL(request.url).searchParams;
        const alerts = q.get('alerts');
        if (alerts === 'weather') return json(request, 200, { ok: true, warnings: parseWarnings(await get(WEATHER_FEED, WEATHER_ACCEPT, WEATHER_MAX_BYTES)) });
        if (alerts === 'avalanche') {
          let data = null;
          let unavailable = false;
          try {
            data = JSON.parse(await get(AVALANCHE_JSON, 'application/json, */*;q=0.5', AVALANCHE_MAX_BYTES));
          } catch (err) {
            // the page still gets the link; the log says why there is no level (not the bulletin's quiet days)
            console.error('news: avalanche bulletin not readable:', err?.code ?? err?.message ?? err);
            data = null;
            unavailable = true;
          }
          return json(request, 200, { ok: true, level: avalancheLevel(data), link: AVALANCHE_PAGE, ...(unavailable ? { unavailable: true } : {}) });
        }
        const url = safeFeedUrl(q.get('feed') ?? '');
        if (!url) throw new ApiError(400, 'bad_address', 'Only https addresses of public sites.');
        const feed = parseFeed(await get(url, 'application/rss+xml, application/atom+xml, application/xml, text/xml'));
        return json(request, 200, { ok: true, ...feed });
      },
    },
    'news',
  );
}

const handler = makeHandler();
export const GET = handler;
export const OPTIONS = handler;
