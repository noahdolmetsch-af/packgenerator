/**
 * «Kursblick» (Noah 22.11.2026 «ja», Bauplan Welle K-A): the daily closing prices of gold, the SMI and USD/CHF
 * for the small app. The pure parts of /api/lake?action=kurse&id=…, kept free of Node (the answer is built here,
 * the fetch is passed in) so a test can run it with invented answers.
 *
 * Sources (unofficial, no key, for private use only; they can change without notice, so every series has two or more):
 *   - Stooq: GET https://stooq.com/q/d/l/?s={symbol}&i=d → CSV «Date,Open,High,Low,Close,Volume» (the whole history)
 *   - Yahoo Finance: GET https://query1.finance.yahoo.com/v8/finance/chart/{symbol}?period1=0&period2={now}&interval=1d
 *       → { chart: { result: [ { meta: { gmtoffset }, timestamp: [s…], indicators: { quote: [ { close: […] } ] } } ] } }
 *   - ECB (second source of USD/CHF): GET https://data-api.ecb.europa.eu/service/data/EXR/D.USD+CHF.EUR.SP00.A?format=csvdata
 *       → CSV with the columns CURRENCY, TIME_PERIOD, OBS_VALUE: units of the currency per euro; USD/CHF is CHF per euro ÷ USD per euro
 *   - CoinGecko (second source of Bitcoin and Ethereum): GET https://api.coingecko.com/api/v3/coins/{id}/market_chart?vs_currency=usd&days=365&interval=daily
 *       → { prices: [[ms, price], …] } (the free plan gives one year at most)
 *   - BFS (the Federal Statistical Office, the consumer price index «lik», one value a month): the PxWeb table «LIK» answers a query
 *       with JSON-stat; the metadata (GET) names the variables, so the query is built from it. The World Bank (one value a year) is the fallback.
 * Neither Stooq nor Yahoo sends CORS headers, so only this function asks them; the app asks the function. Nothing is stored here
 * and no price file lies in the repository (licence): Vercel's cache keeps an answer for six hours.
 *
 * The answer: { id, currency, unit, source, since, last: { day, close }, fetchedAt, points: [[day, close], …] }
 * (ascending, one point per day). The current Zurich day is left out: it is not a closing price yet, so the last point is
 * always the close of an earlier day («Schlusskurs vom Vortag», Noah 22.11.2026).
 * Days are calendar days (YYYY-MM-DD) of the market; never counted with milliseconds.
 */

export const KURSE_TIMEOUT_MS = 12000;
export const MAX_POINTS = 14000; // 40 years of trading days are about 10 000

/** The assets of this wave. order: the sources to try, first the one with the longer history. */
export const KURS_ASSETS = {
  // session: the market trades around the clock (a bar can start on Sunday evening), so Yahoo's day is the one the bar ENDS on
  gold: { currency: 'USD', unit: 'oz', order: ['stooq', 'yahoo'], stooq: 'xauusd', yahoo: 'GC=F', session: true }, // spot gold per troy ounce; the futures as fallback
  smi: { currency: 'CHF', unit: 'points', order: ['yahoo', 'stooq'], stooq: '^smi', yahoo: '^SSMI' },
  usdchf: { currency: 'CHF', unit: 'rate', order: ['yahoo', 'stooq', 'ecb'], stooq: 'usdchf', yahoo: 'CHF=X', session: true },
  // K-C (Teuerung): the Swiss consumer price index. Noah 06.12.2026 «4b»: one value a month from the BFS (put on the 15th of its month);
  // the World Bank (series FP.CPI.TOTL, one value a year put on 1 July of its year) answers when the BFS does not
  lik: { currency: '', unit: 'index', order: ['bfs', 'worldbank'] },
};

/** Titles whose second source is CoinGecko (Noah 06.12.2026 «4b»): the Yahoo symbol → the CoinGecko id (prices in US dollars). */
export const COINGECKO = { 'BTC-USD': 'bitcoin', 'ETH-USD': 'ethereum' };

export class KurseError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}

/**
 * Any other title (a share, an ETF, a coin …) is asked for by its Yahoo symbol: id = «y:NESN.SW». Only the characters a
 * symbol has pass, and only Yahoo is asked (Stooq names its symbols differently).
 */
export const YSYMBOL = /^[A-Za-z0-9^=.\-]{1,24}$/;
export const ySymbol = (id) => (String(id).startsWith('y:') && YSYMBOL.test(String(id).slice(2)) ? String(id).slice(2) : '');

/** The id of an asset this function knows (gold, smi, usdchf or «y:SYMBOL»), or ''. */
export const okAsset = (id) => (Object.hasOwn(KURS_ASSETS, String(id)) ? String(id) : ySymbol(id) ? String(id) : '');

// 4 decimals from 1 up (unchanged); below 1 six significant digits, so a rate like KRW→CHF (0.00069) keeps its precision
const r4 = (v) => (v >= 1 ? Math.round(v * 1e4) / 1e4 : Number(v.toPrecision(6)));
const dayOk = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s);

/** The calendar day (YYYY-MM-DD) of a moment in Europe/Zurich. */
export function zurichDay(at) {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(at));
  return p;
}

export const stooqUrl = (symbol) => `https://stooq.com/q/d/l/?s=${encodeURIComponent(symbol)}&i=d`;
export const worldbankUrl = () => 'https://api.worldbank.org/v2/country/CHE/indicator/FP.CPI.TOTL?format=json&per_page=200';
export const ecbUrl = () => 'https://data-api.ecb.europa.eu/service/data/EXR/D.USD+CHF.EUR.SP00.A?format=csvdata&startPeriod=1999-01-04';
export const coingeckoUrl = (coin) => `https://api.coingecko.com/api/v3/coins/${encodeURIComponent(coin)}/market_chart?vs_currency=usd&days=365&interval=daily`;
export const BFS_TABLE = 'https://www.pxweb.bfs.admin.ch/api/v1/de/px-x-0704000000_101/px-x-0704000000_101.px';
export const yahooUrl = (symbol, nowSec) => `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?period1=0&period2=${Math.floor(nowSec)}&interval=1d`;

/** Stooq's CSV → [[day, close]], skips broken rows (an error text instead of a table gives []). */
export function parseStooq(text) {
  const out = [];
  for (const line of String(text ?? '').split(/\r?\n/)) {
    const c = line.split(',');
    if (c.length < 5 || !dayOk(c[0])) continue;
    const v = Number(c[4]);
    if (Number.isFinite(v) && v > 0) out.push([c[0], r4(v)]);
  }
  return out;
}

/**
 * The ECB's CSV (euro reference rates of USD and CHF) → [[day, CHF per USD]]. The columns are found by name (CURRENCY, TIME_PERIOD,
 * OBS_VALUE); a day with only one of the two currencies is left out.
 */
export function parseEcb(text) {
  const lines = String(text ?? '').split(/\r?\n/).filter(Boolean);
  const head = (lines[0] ?? '').split(',');
  const ic = head.indexOf('CURRENCY');
  const it = head.indexOf('TIME_PERIOD');
  const iv = head.indexOf('OBS_VALUE');
  if (ic < 0 || it < 0 || iv < 0) return [];
  const byDay = new Map();
  for (const line of lines.slice(1)) {
    const c = line.split(',');
    const v = Number(c[iv]);
    if (!dayOk(c[it] ?? '') || !(v > 0) || (c[ic] !== 'USD' && c[ic] !== 'CHF')) continue;
    byDay.set(c[it], { ...byDay.get(c[it]), [c[ic]]: v });
  }
  const out = [];
  for (const [d, x] of [...byDay.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1))) if (x.USD && x.CHF) out.push([d, r4(x.CHF / x.USD)]);
  return out;
}

/** CoinGecko's { prices: [[ms, price], …] } → [[day, price]] (the UTC day; the open day at the end is dropped later with today). */
export function parseCoingecko(body) {
  const rows = body?.prices;
  if (!Array.isArray(rows)) return [];
  const out = [];
  for (const r of rows) {
    const v = Number(r?.[1]);
    if (Array.isArray(r) && Number.isFinite(Number(r[0])) && Number.isFinite(v) && v > 0) out.push([new Date(Number(r[0])).toISOString().slice(0, 10), r4(v)]);
  }
  return out;
}

/** A month label of the BFS («2024M05», «2024-05», «202405») → «2024-05», or ''. */
export const bfsMonat = (v) => {
  const m = /^(\d{4})[M\-/.]?(\d{2})$/.exec(String(v ?? '').trim());
  return m && +m[2] >= 1 && +m[2] <= 12 ? `${m[1]}-${m[2]}` : '';
};

/**
 * The query for the BFS table, built from its metadata ({ variables: [{ code, text, values, valueTexts, time }] }): the months of the
 * time variable all; of every other variable the value that says «Total» (or the total index), else the base «December 2020», else the first.
 * → { query: [...], response: { format: 'json-stat2' } } or null when the metadata has no time variable.
 */
export function bfsQuery(meta) {
  const vars = Array.isArray(meta?.variables) ? meta.variables : [];
  if (!vars.length) return null;
  const isTime = (v) => v.time === true || (Array.isArray(v.values) && v.values.length > 12 && v.values.filter((x) => bfsMonat(x)).length > v.values.length * 0.9);
  if (!vars.some(isTime)) return null;
  const query = vars.map((v) => {
    if (isTime(v)) return { code: v.code, selection: { filter: 'item', values: v.values.filter((x) => bfsMonat(x)) } };
    const texts = v.valueTexts ?? v.values;
    const pick = (re) => v.values.find((_, i) => re.test(String(texts[i] ?? '')));
    const val = pick(/^(total|gesamt|totalindex|indice général)/i) ?? pick(/(dez(ember)?|dec(ember)?)\.? ?2020/i) ?? v.values[0];
    return { code: v.code, selection: { filter: 'item', values: [val] } };
  });
  return { query, response: { format: 'json-stat2' } };
}

/** The JSON-stat answer of the BFS → [[«YYYY-MM-15», index]], one value a month. Only one varying dimension (the months) is read. */
export function parseBfs(body) {
  const ids = body?.id;
  const size = body?.size;
  const values = body?.value;
  if (!Array.isArray(ids) || !Array.isArray(size) || !Array.isArray(values) || !body.dimension) return [];
  const ti = ids.findIndex((id, i) => size[i] > 1 && Object.keys(body.dimension[id]?.category?.index ?? {}).some((k) => bfsMonat(k)));
  if (ti < 0 || size.some((n, i) => i !== ti && n !== 1)) return [];
  const idx = body.dimension[ids[ti]].category.index;
  const pairs = Array.isArray(idx) ? idx.map((k, i) => [k, i]) : Object.entries(idx);
  const out = [];
  for (const [k, pos] of pairs) {
    const m = bfsMonat(k);
    const v = Number(values[pos]);
    if (m && Number.isFinite(v) && v > 0) out.push([`${m}-15`, r4(v)]);
  }
  return out.sort((a, b) => (a[0] < b[0] ? -1 : 1));
}

/** What Yahoo says about the title: its currency and its short name («CHF», «Nestle SA»). Empty where it says nothing. */
export function yahooMeta(body) {
  const m = body?.chart?.result?.[0]?.meta;
  const text = (v) => (typeof v === 'string' ? v.trim().slice(0, 80) : '');
  return { currency: /^[A-Za-z]{3,4}$/.test(m?.currency ?? '') ? m.currency : '', name: text(m?.shortName) || text(m?.longName) };
}

/**
 * The World Bank's answer [{ page … }, [{ date: '2024', value: 106.3 }, …]] → [[«2024-07-01», 106.3]]: a year's average lies in
 * its middle. A year without a value is left out.
 */
export function parseWorldbank(body) {
  const rows = Array.isArray(body) ? body[1] : null;
  if (!Array.isArray(rows)) return [];
  const out = [];
  for (const r of rows) {
    const v = Number(r?.value);
    if (/^\d{4}$/.test(String(r?.date ?? '')) && r.value != null && Number.isFinite(v) && v > 0) out.push([`${r.date}-07-01`, r4(v)]);
  }
  return out;
}

/**
 * Yahoo's chart answer → [[day, close]]. The day is the market's own day (the exchange's offset to UTC is applied).
 * session = true (gold futures, currencies): a daily bar starts in the evening before (Sunday evening for Monday) and the
 * label of old bars flips with the clock change, so the day is the one 12 hours after the bar's start: the bar that started on
 * Sunday evening is Monday's, never a «Sunday close» (Monday not yet traded is today and drops out).
 */
export function parseYahoo(body, session = false) {
  const r = body?.chart?.result?.[0];
  const ts = r?.timestamp;
  const close = r?.indicators?.quote?.[0]?.close;
  if (!Array.isArray(ts) || !Array.isArray(close)) return [];
  const off = Number(r?.meta?.gmtoffset) || 0;
  const out = [];
  for (let i = 0; i < ts.length; i++) {
    const v = close[i];
    if (typeof v !== 'number' || !Number.isFinite(v) || v <= 0 || !Number.isFinite(ts[i])) continue;
    out.push([new Date((session ? ts[i] + 12 * 3600 : ts[i] + off) * 1000).toISOString().slice(0, 10), r4(v)]);
  }
  return out;
}

/** Ascending, one point per day (the last one of a day wins), no day from `today` on. */
export function cleanPoints(points, today) {
  const byDay = new Map();
  for (const [d, v] of points) if (dayOk(d) && d < today) byDay.set(d, v);
  return [...byDay.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)).slice(-MAX_POINTS);
}

async function fetchText(url, doFetch, timeout, headers = {}) {
  const res = await doFetch(url, { headers: { 'User-Agent': 'Mozilla/5.0', ...headers }, signal: AbortSignal.timeout(timeout) });
  if (!res.ok) throw new KurseError('unreachable');
  return res;
}

// each source gives { points, meta }: the closes, and what it says about the title (only Yahoo does)
const FETCH = {
  ecb: async (a, { doFetch, timeout }) => ({ points: parseEcb(await (await fetchText(ecbUrl(), doFetch, timeout, { Accept: 'text/csv' })).text()), meta: { currency: '', name: '' } }),
  coingecko: async (a, { doFetch, timeout }) => ({ points: parseCoingecko(await (await fetchText(coingeckoUrl(a.coingecko), doFetch, timeout, { Accept: 'application/json' })).json()), meta: { currency: 'USD', name: '' } }),
  bfs: async (a, { doFetch, timeout }) => {
    const meta = await (await fetchText(BFS_TABLE, doFetch, timeout, { Accept: 'application/json' })).json();
    const q = bfsQuery(meta);
    if (!q) throw new KurseError('unreachable');
    const res = await doFetch(BFS_TABLE, { method: 'POST', headers: { 'User-Agent': 'Mozilla/5.0', 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(q), signal: AbortSignal.timeout(timeout) });
    if (!res.ok) throw new KurseError('unreachable');
    return { points: parseBfs(await res.json()), meta: { currency: '', name: '' } };
  },
  worldbank: async (a, { doFetch, timeout }) => ({ points: parseWorldbank(await (await fetchText(worldbankUrl(), doFetch, timeout, { Accept: 'application/json' })).json()), meta: { currency: '', name: '' } }),
  stooq: async (a, { doFetch, timeout }) => ({ points: parseStooq(await (await fetchText(stooqUrl(a.stooq), doFetch, timeout)).text()), meta: { currency: '', name: '' } }),
  yahoo: async (a, { doFetch, timeout, now }) => {
    const body = await (await fetchText(yahooUrl(a.yahoo, new Date(now).getTime() / 1000), doFetch, timeout, { Accept: 'application/json' })).json();
    return { points: parseYahoo(body, !!a.session), meta: yahooMeta(body) };
  },
};

/**
 * One asset's closing prices. Tries the sources in the asset's order; a source that fails or answers nothing usable
 * (fewer than 5 points) hands over to the next. Throws KurseError('unknown') / ('unreachable').
 */
export async function kursReihe(id, { doFetch = (...a) => fetch(...a), now = new Date(), timeout = KURSE_TIMEOUT_MS } = {}) {
  const key = okAsset(id);
  if (!key) throw new KurseError('unknown');
  // a title of the person: Yahoo (the currency and the name come from its answer), a coin also CoinGecko
  const own = ySymbol(key);
  // futures («=F») and exchange rates («=X») trade around the clock: their bars get the day they end on (see parseYahoo)
  const a = own
    ? { currency: '', unit: 'price', order: Object.hasOwn(COINGECKO, own) ? ['yahoo', 'coingecko'] : ['yahoo'], yahoo: own, coingecko: COINGECKO[own], session: /=[FX]$/.test(own) }
    : KURS_ASSETS[key];
  const today = zurichDay(now);
  for (const source of a.order) {
    let points = [];
    let meta = { currency: '', name: '' };
    try {
      const got = await FETCH[source](a, { doFetch, timeout, now });
      points = cleanPoints(got.points, today);
      meta = got.meta;
    } catch {
      points = [];
    }
    if (points.length < 5) continue;
    const [day, close] = points[points.length - 1];
    const answer = { id: key, currency: own ? meta.currency : a.currency, unit: a.unit, source, since: points[0][0], last: { day, close }, fetchedAt: new Date(now).toISOString(), points };
    if (own && meta.name) answer.name = meta.name;
    return answer;
  }
  throw new KurseError('unreachable');
}

/** Is this the answer shape the app expects? (the client checks what it gets from the server or from its cache) */
export function isKursAnswer(b) {
  return !!b && typeof b.id === 'string' && Array.isArray(b.points) && b.points.length >= 5 && b.points.every((p) => Array.isArray(p) && dayOk(p[0]) && Number.isFinite(p[1])) && !!b.last && dayOk(b.last.day) && typeof b.fetchedAt === 'string';
}
