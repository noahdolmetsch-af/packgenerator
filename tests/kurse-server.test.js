// «Kursblick» (Noah 22.11.2026): the closing-price service of api/lake.js ?action=kurse. Invented prices only.
import { describe, it, expect } from 'vitest';
import { parseStooq, parseYahoo, parseWorldbank, parseEcb, parseCoingecko, parseBfs, bfsQuery, bfsMonat, cleanPoints, zurichDay, kursReihe, okAsset, isKursAnswer, stooqUrl, yahooUrl, worldbankUrl, ecbUrl, coingeckoUrl, BFS_TABLE } from '../api/_lib/kurse.js';
import { makeHandler, KURSE_CACHE } from '../api/lake.js';

const csv = (rows) => ['Date,Open,High,Low,Close,Volume', ...rows.map(([d, c]) => `${d},1,2,0.5,${c},0`)].join('\n');
const DAYS = ['2026-11-02', '2026-11-03', '2026-11-04', '2026-11-05', '2026-11-06', '2026-11-09'];
const rows = DAYS.map((d, i) => [d, 2000 + i]);
const yahoo = (days, off = 3600) => ({ chart: { result: [{ meta: { gmtoffset: off }, timestamp: days.map((d) => Date.parse(`${d}T08:00:00Z`) / 1000), indicators: { quote: [{ close: days.map((_, i) => 100 + i) }] } }] } });
const res = (body, ok = true) => ({ ok, status: ok ? 200 : 503, text: async () => body, json: async () => body });
const NOW = new Date('2026-11-10T07:00:00Z');

describe('parsers', () => {
  it('reads Stooq rows and skips an error text', () => {
    expect(parseStooq(csv(rows))).toHaveLength(6);
    expect(parseStooq('Exceeded the daily hits limit')).toEqual([]);
    expect(parseStooq(csv([['2026-11-02', 'N/D'], ['2026-11-03', 0]]))).toEqual([]);
  });
  it('reads Yahoo with the exchange offset, skips null closes', () => {
    const b = yahoo(['2026-11-02', '2026-11-03']);
    b.chart.result[0].indicators.quote[0].close[1] = null;
    expect(parseYahoo(b)).toEqual([['2026-11-02', 100]]);
    expect(parseYahoo({})).toEqual([]);
    // an exchange west of UTC: the close at 01:00 UTC still belongs to the day before
    const w = { chart: { result: [{ meta: { gmtoffset: -18000 }, timestamp: [Date.parse('2026-11-03T01:00:00Z') / 1000], indicators: { quote: [{ close: [5] }] } }] } };
    expect(parseYahoo(w)).toEqual([['2026-11-02', 5]]);
  });
  it('keeps six significant digits below 1 (an exchange rate like won to francs) and four decimals from 1 up', () => {
    const b = yahoo(['2026-11-02', '2026-11-03', '2026-11-04']);
    b.chart.result[0].indicators.quote[0].close = [0.000692345678, 0.0054321987, 40.123456];
    expect(parseYahoo(b)).toEqual([['2026-11-02', 0.000692346], ['2026-11-03', 0.0054322], ['2026-11-04', 40.1235]]);
  });
  it('a bar of a market that trades around the clock gets the day it ends on, never a Sunday', () => {
    const at = (iso) => Date.parse(iso) / 1000;
    const g = { chart: { result: [{ meta: { gmtoffset: -18000 }, timestamp: [at('2026-10-29T22:00:00Z'), at('2026-11-01T23:00:00Z'), at('2026-11-02T05:00:00Z'), at('2026-11-22T23:00:00Z')], indicators: { quote: [{ close: [1, 2, 3, 4] }] } }] } };
    // Thursday evening starts Friday's bar, Sunday evening Monday's; a bar that starts at 05:00 UTC is that day's
    expect(parseYahoo(g, true)).toEqual([['2026-10-30', 1], ['2026-11-02', 2], ['2026-11-02', 3], ['2026-11-23', 4]]);
    // the Monday that has not been traded yet is today, so it drops out; Friday stays the last close
    expect(cleanPoints(parseYahoo(g, true), '2026-11-23')).toEqual([['2026-10-30', 1], ['2026-11-02', 3]]);
  });
  it('the Zurich day changes at local midnight, summer and winter', () => {
    expect(zurichDay('2026-07-14T22:30:00Z')).toBe('2026-07-15');
    expect(zurichDay('2026-12-14T22:30:00Z')).toBe('2026-12-14');
  });
  it('sorts, keeps one point per day and drops today and later', () => {
    expect(cleanPoints([['2026-11-03', 2], ['2026-11-02', 1], ['2026-11-03', 3], ['2026-11-10', 9]], '2026-11-10')).toEqual([['2026-11-02', 1], ['2026-11-03', 3]]);
  });
  it('builds addresses from the symbol only', () => {
    expect(stooqUrl('^smi')).toContain('s=%5Esmi');
    expect(yahooUrl('GC=F', 100.7)).toContain('GC%3DF?period1=0&period2=100');
  });
});

describe('kursReihe', () => {
  it('answers with the first source and leaves out today', async () => {
    const calls = [];
    const doFetch = async (url) => (calls.push(url), res(csv([...rows, ['2026-11-10', 9999]])));
    const a = await kursReihe('gold', { doFetch, now: NOW });
    expect(a.source).toBe('stooq');
    expect(a.last).toEqual({ day: '2026-11-09', close: 2005 });
    expect(a.since).toBe('2026-11-02');
    expect(isKursAnswer(a)).toBe(true);
    expect(calls).toHaveLength(1);
  });
  it('falls back to the second source when the first fails or answers nothing', async () => {
    const doFetch = async (url) => (url.includes('stooq') ? res('', false) : res(yahoo(DAYS)));
    expect((await kursReihe('gold', { doFetch, now: NOW })).source).toBe('yahoo');
    const doFetch2 = async (url) => (url.includes('stooq') ? res('No data') : res(yahoo(DAYS)));
    expect((await kursReihe('gold', { doFetch: doFetch2, now: NOW })).source).toBe('yahoo');
  });
  it('throws when both fail and for an unknown asset', async () => {
    await expect(kursReihe('gold', { doFetch: async () => { throw new Error('x'); }, now: NOW })).rejects.toMatchObject({ code: 'unreachable' });
    await expect(kursReihe('bitcoin', { now: NOW })).rejects.toMatchObject({ code: 'unknown' });
    expect(okAsset('toString')).toBe('');
  });
});

describe('a title of the person (id = y:SYMBOL)', () => {
  const withMeta = (extra) => {
    const b = yahoo(DAYS);
    Object.assign(b.chart.result[0].meta, extra);
    return b;
  };
  it('lets only the characters of a symbol through', () => {
    expect(okAsset('y:NESN.SW')).toBe('y:NESN.SW');
    expect(okAsset('y:^GSPC')).toBe('y:^GSPC');
    expect(okAsset('y:BTC-USD')).toBe('y:BTC-USD');
    for (const bad of ['y:', 'y:a b', 'y:../x', 'y:a/b', 'y:a?b=1', `y:${'A'.repeat(25)}`, 'Y:NESN.SW', 'NESN.SW']) expect(okAsset(bad), bad).toBe('');
  });
  it('asks only Yahoo and answers with its currency and name', async () => {
    const calls = [];
    const doFetch = async (url) => (calls.push(url), res(withMeta({ currency: 'CHF', shortName: 'Beispiel AG' })));
    const a = await kursReihe('y:BSP.SW', { doFetch, now: NOW });
    expect(calls).toHaveLength(1);
    expect(calls[0]).toContain('query1.finance.yahoo.com/v8/finance/chart/BSP.SW');
    expect(a).toMatchObject({ id: 'y:BSP.SW', currency: 'CHF', unit: 'price', name: 'Beispiel AG', source: 'yahoo' });
    expect(isKursAnswer(a)).toBe(true);
  });
  it('says nothing about a currency or name Yahoo does not give, or gives in a strange shape', async () => {
    const a = await kursReihe('y:BSP.SW', { doFetch: async () => res(withMeta({ currency: '<b>x</b>', shortName: 5 })), now: NOW });
    expect(a.currency).toBe('');
    expect(a.name).toBeUndefined();
  });
  it('is 502 when Yahoo does not know the symbol', async () => {
    await expect(kursReihe('y:NOPE', { doFetch: async () => res('', false), now: NOW })).rejects.toMatchObject({ code: 'unreachable' });
  });
});

describe('/api/lake?action=kurse', () => {
  const handler = makeHandler({ doFetch: async () => res(csv(rows)), clock: () => NOW });
  const get = (q) => handler(new Request(`https://x.test/api/lake?action=kurse${q}`));
  it('answers with a cache header', async () => {
    const r = await get('&id=smi');
    expect(r.status).toBe(200);
    expect(r.headers.get('Cache-Control')).toBe(KURSE_CACHE);
    expect((await r.json()).last.day).toBe('2026-11-09');
  });
  it('refuses an unknown id and says 502 when no source answers', async () => {
    expect((await get('&id=x')).status).toBe(400);
    const down = makeHandler({ doFetch: async () => res('', false), clock: () => NOW });
    expect((await down(new Request('https://x.test/api/lake?action=kurse&id=gold'))).status).toBe(502);
  });
});

describe('the consumer price index (id = lik, K-C Teuerung)', () => {
  const wb = (years) => [{ page: 1, pages: 1 }, years.map((y, i) => ({ date: String(y), value: i === 1 ? null : 90 + i }))];
  it('reads one value a year onto 1 July and leaves out a year without a value', () => {
    expect(parseWorldbank(wb([2019, 2020, 2021]))).toEqual([['2019-07-01', 90], ['2021-07-01', 92]]);
    expect(parseWorldbank({ message: 'error' })).toEqual([]);
    expect(parseWorldbank([{}, [{ date: 'abc', value: 5 }, { date: '2020', value: 'x' }]])).toEqual([]);
  });
  it('is a known asset, asks the BFS first and the World Bank when the BFS gives nothing usable (Noah 06.12.2026 «4b»)', async () => {
    expect(okAsset('lik')).toBe('lik');
    const calls = [];
    const doFetch = async (url) => (calls.push(url), res(wb([2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022])));
    const a = await kursReihe('lik', { doFetch, now: NOW });
    expect(calls).toEqual([BFS_TABLE, worldbankUrl()]);
    expect(a.source).toBe('worldbank');
    expect(a.last).toEqual({ day: '2022-07-01', close: 97 });
    expect(a.points).toHaveLength(7);
    expect(isKursAnswer(a)).toBe(true);
  });
  it('is unreachable when the World Bank answers nothing usable', async () => {
    await expect(kursReihe('lik', { doFetch: async () => res([{}, []]), now: NOW })).rejects.toMatchObject({ code: 'unreachable' });
  });
});

// Noah 06.12.2026 «4b»: second sources (ECB for the dollar, CoinGecko for the coins) and the monthly consumer prices of the BFS. Invented answers only.
describe('the ECB (second source of USD/CHF)', () => {
  const ecb = (rows) => ['KEY,FREQ,CURRENCY,CURRENCY_DENOM,EXR_TYPE,EXR_SUFFIX,TIME_PERIOD,OBS_VALUE,OBS_STATUS', ...rows.map(([c, d, v]) => `EXR.D.${c}.EUR.SP00.A,D,${c},EUR,SP00,A,${d},${v},A`)].join('\n');
  it('reads CHF per euro divided by USD per euro, and leaves out a day with only one of them', () => {
    const t = ecb([['USD', '2026-11-02', 1.25], ['CHF', '2026-11-02', 1], ['USD', '2026-11-03', 1.2], ['CHF', '2026-11-03', 0.96], ['USD', '2026-11-04', 1.2]]);
    expect(parseEcb(t)).toEqual([['2026-11-02', 0.8], ['2026-11-03', 0.8]]);
    expect(parseEcb('Error')).toEqual([]);
    expect(parseEcb(null)).toEqual([]);
    expect(parseEcb(ecb([['USD', '2026-11-02', 0], ['CHF', '2026-11-02', 'x'], ['GBP', '2026-11-02', 0.8]]))).toEqual([]);
  });
  it('asks only for USD and CHF', () => {
    expect(ecbUrl()).toContain('EXR/D.USD+CHF.EUR.SP00.A');
  });
  it('answers for USD/CHF when Yahoo and Stooq both fail', async () => {
    const days = ['2026-11-02', '2026-11-03', '2026-11-04', '2026-11-05', '2026-11-06', '2026-11-09'];
    const t = ecb(days.flatMap((d, i) => [['USD', d, 1.25], ['CHF', d, 1 + i / 100]]));
    const calls = [];
    const doFetch = async (url) => (calls.push(url), url.includes('ecb.europa.eu') ? res(t) : res('', false));
    const a = await kursReihe('usdchf', { doFetch, now: NOW });
    expect(a).toMatchObject({ id: 'usdchf', source: 'ecb', currency: 'CHF', unit: 'rate' });
    expect(a.last).toEqual({ day: '2026-11-09', close: 0.84 });
    expect(calls).toHaveLength(3);
    expect(isKursAnswer(a)).toBe(true);
  });
});

describe('CoinGecko (second source of Bitcoin and Ethereum)', () => {
  const cg = (days) => ({ prices: days.map((d, i) => [Date.parse(`${d}T00:00:00Z`), 60000 + i * 10]) });
  it('reads the UTC day and the price', () => {
    expect(parseCoingecko(cg(['2026-11-02', '2026-11-03']))).toEqual([['2026-11-02', 60000], ['2026-11-03', 60010]]);
    expect(parseCoingecko({})).toEqual([]);
    expect(parseCoingecko({ prices: [[1, -4], ['x', 5], null] })).toEqual([]);
    expect(coingeckoUrl('bitcoin')).toContain('/coins/bitcoin/market_chart?vs_currency=usd');
  });
  it('answers when Yahoo fails, only for a coin it knows, and says dollars', async () => {
    const calls = [];
    const doFetch = async (url) => (calls.push(url), url.includes('coingecko') ? res(cg(DAYS)) : res('', false));
    const a = await kursReihe('y:BTC-USD', { doFetch, now: NOW });
    expect(a).toMatchObject({ id: 'y:BTC-USD', source: 'coingecko', currency: 'USD', unit: 'price' });
    expect(calls).toHaveLength(2);
    expect(isKursAnswer(a)).toBe(true);
    const calls2 = [];
    await expect(kursReihe('y:NESN.SW', { doFetch: async (u) => (calls2.push(u), res('', false)), now: NOW })).rejects.toMatchObject({ code: 'unreachable' });
    expect(calls2).toHaveLength(1); // a share has no second source
  });
  it('takes Yahoo first when it answers', async () => {
    const calls = [];
    const a = await kursReihe('y:ETH-USD', { doFetch: async (u) => (calls.push(u), res(yahoo(DAYS))), now: NOW });
    expect(a.source).toBe('yahoo');
    expect(calls).toHaveLength(1);
  });
});

describe('the consumer prices of the BFS, one value a month (id = lik)', () => {
  const monate = Array.from({ length: 24 }, (_, i) => `${2024 + Math.floor(i / 12)}M${String((i % 12) + 1).padStart(2, '0')}`);
  const meta = { title: 'LIK', variables: [
    { code: 'Basis', text: 'Basis', values: ['0', '1'], valueTexts: ['Dezember 2010 = 100', 'Dezember 2020 = 100'] },
    { code: 'Position', text: 'Position', values: ['a', 'b'], valueTexts: ['Wohnen und Energie', 'Total'] },
    { code: 'Monat', text: 'Monat', values: monate, valueTexts: monate, time: true },
  ] };
  const stat = (n = 24) => ({ version: '2.0', class: 'dataset', id: ['Basis', 'Position', 'Monat'], size: [1, 1, n], dimension: { Basis: { category: { index: { 1: 0 } } }, Position: { category: { index: { b: 0 } } }, Monat: { category: { index: Object.fromEntries(monate.slice(0, n).map((m, i) => [m, i])) } } }, value: Array.from({ length: n }, (_, i) => 100 + i / 10) });
  it('reads month labels in the usual shapes', () => {
    expect(bfsMonat('2024M05')).toBe('2024-05');
    expect(bfsMonat('2024-05')).toBe('2024-05');
    expect(bfsMonat('202405')).toBe('2024-05');
    for (const bad of ['2024', '2024M13', 'x', '', null]) expect(bfsMonat(bad), String(bad)).toBe('');
  });
  it('builds the query from the metadata: all months, the total, the base December 2020', () => {
    const q = bfsQuery(meta);
    expect(q.response).toEqual({ format: 'json-stat2' });
    expect(q.query.find((x) => x.code === 'Position').selection.values).toEqual(['b']);
    expect(q.query.find((x) => x.code === 'Basis').selection.values).toEqual(['1']);
    expect(q.query.find((x) => x.code === 'Monat').selection.values).toHaveLength(24);
    expect(bfsQuery({})).toBeNull();
    expect(bfsQuery({ variables: [{ code: 'A', values: ['x', 'y'] }] })).toBeNull();
  });
  it('reads the answer onto the 15th of each month', () => {
    const p = parseBfs(stat());
    expect(p).toHaveLength(24);
    expect(p[0]).toEqual(['2024-01-15', 100]);
    expect(p[23]).toEqual(['2025-12-15', 102.3]);
    expect(parseBfs({})).toEqual([]);
    expect(parseBfs({ ...stat(), size: [1, 2, 24] })).toEqual([]); // a second varying dimension: not read
  });
  it('answers with the BFS when it works and leaves out the months from today on', async () => {
    const calls = [];
    const doFetch = async (url, opts = {}) => {
      calls.push(`${opts.method ?? 'GET'} ${url}`);
      if (url === BFS_TABLE) return opts.method === 'POST' ? res(stat()) : res(meta);
      return res('', false);
    };
    const a = await kursReihe('lik', { doFetch, now: new Date('2025-06-20T07:00:00Z') });
    expect(calls).toEqual([`GET ${BFS_TABLE}`, `POST ${BFS_TABLE}`]);
    expect(a.source).toBe('bfs');
    expect(a.last.day).toBe('2025-06-15');
    expect(a.since).toBe('2024-01-15');
    expect(isKursAnswer(a)).toBe(true);
  });
  it('hands over to the World Bank when the BFS fails or answers something else', async () => {
    const wb = [{ page: 1 }, [2018, 2019, 2020, 2021, 2022, 2023].map((y, i) => ({ date: String(y), value: 100 + i }))];
    const doFetch = async (url) => (url === worldbankUrl() ? res(wb) : res('', false));
    expect((await kursReihe('lik', { doFetch, now: NOW })).source).toBe('worldbank');
    const doFetch2 = async (url, opts = {}) => (url === BFS_TABLE ? res(opts.method === 'POST' ? { id: ['x'] } : meta) : res(wb));
    expect((await kursReihe('lik', { doFetch: doFetch2, now: NOW })).source).toBe('worldbank');
  });
});
