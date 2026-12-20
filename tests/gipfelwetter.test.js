// Bereich: Gipfelbuch und Rückblick
// «Gipfelbuch als Sammelalbum», Paket 2 (Noah «3a» 19.12.2026): the weather of every visit is fetched once from
// Open-Meteo and kept with the visit in its own record beside the book; the book is never written. Pure; fictional data
// only, no network.
import { describe, it, expect } from 'vitest';
import { emptyBook, addPlace, addVisit } from '../src/lib/gipfelbuch.js';
import { visitWxUrl, visitWxOf, needsVisitWx, visitsToFill, withVisitWx, bookWithWx, wxMapOf, wxOfVisit, mergeWx, fetchVisitWx, autoWxOn, FILL_MAX, VISIT_WX_V } from '../src/lib/gipfelwetter.js';
import { cardsById, skyOf } from '../src/lib/gipfelalbum.js';

const TODAY = '2026-12-19';
const place = (b, name, day, lat = 46.6, lon = 8.4) => addPlace(b, { name, sport: 'bike', ele: 2100, lat, lon }, { day, ref: 'hand', hm: null });
const answer = (over = {}) => ({ daily: { time: ['2026-08-01'], weather_code: [2], temperature_2m_min: [7.6], temperature_2m_max: [18.4], precipitation_sum: [0.04], wind_speed_10m_max: [21.7], ...over } });
const okRes = (body) => ({ ok: true, status: 200, json: async () => body });

describe('Gipfelbuch weather of a visit', () => {
  it('asks the forecast for recent days and the archive for old ones, one day, km/h', () => {
    const recent = visitWxUrl({ lat: 46.6, lon: 8.4 }, '2026-12-10', TODAY);
    expect(recent).toContain('https://api.open-meteo.com/v1/forecast?');
    expect(recent).toContain('start_date=2026-12-10&end_date=2026-12-10');
    expect(recent).toContain('weather_code');
    expect(recent).toContain('wind_speed_unit=kmh');
    expect(visitWxUrl({ lat: 46.6, lon: 8.4 }, '2024-07-21', TODAY)).toContain('https://archive-api.open-meteo.com/v1/archive?');
  });

  it('keeps the code, the temperatures, the rain and the wind of the day', () => {
    expect(visitWxOf(answer())).toEqual({ v: VISIT_WX_V, tmin: 8, tmax: 18, mm: 0, code: 2, wind: 22 });
    expect(visitWxOf({ daily: { time: [] } })).toBe(null);
    expect(visitWxOf(answer({ weather_code: [null], temperature_2m_min: [null], temperature_2m_max: [null] }))).toBe(null);
  });

  it('needs the weather only with a position, a day not in the future and no complete weather yet', () => {
    const p = { id: 'p', lat: 46.6, lon: 8.4 };
    expect(needsVisitWx({ id: 'a', day: '2026-08-01' }, p, TODAY)).toBe(true);
    expect(needsVisitWx({ id: 'a', day: '2026-08-01', wx: { tmin: 3, tmax: 9, mm: 0 } }, p, TODAY)).toBe(true);
    expect(needsVisitWx({ id: 'a', day: '2026-08-01' }, p, TODAY, { a: { v: 2, code: 1 } })).toBe(false);
    expect(needsVisitWx({ id: 'a', day: '2026-08-01', wx: { v: 2, code: 1 } }, p, TODAY)).toBe(false);
    expect(needsVisitWx({ id: 'a', day: '2026-12-20' }, p, TODAY)).toBe(false);
    expect(needsVisitWx({ id: 'a', day: '2026-08-01' }, { id: 'p', lat: null, lon: null }, TODAY)).toBe(false);
  });

  it('fills the newest visits first, at most a few at a time, and skips the ones already asked or known', () => {
    let b = emptyBook();
    for (let i = 1; i <= FILL_MAX + 3; i++) b = place(b, `Testpass ${i}`, `2026-0${1 + (i % 9)}-${String(10 + i).padStart(2, '0')}`);
    const list = visitsToFill(b, TODAY);
    expect(list).toHaveLength(FILL_MAX);
    expect(list[0].visit.day >= list[1].visit.day).toBe(true);
    const skip = new Set([list[0].visit.id]);
    expect(visitsToFill(b, TODAY, skip).some((x) => x.visit.id === list[0].visit.id)).toBe(false);
    const known = { [list[1].visit.id]: { v: 2, code: 0 } };
    expect(visitsToFill(b, TODAY, new Set(), known).some((x) => x.visit.id === list[1].visit.id)).toBe(false);
  });

  it('writes only its own record, read against the newest book; the book stays as it is', () => {
    let b = place(emptyBook(), 'Testpass Nord', '2026-08-01');
    b = place(b, 'Testgipfel Ost', '2026-03-02');
    const [v1, v2] = b.visits;
    const frozen = JSON.stringify(b);
    const wx = { v: 2, tmin: 8, tmax: 18, mm: 0, code: 2, wind: 22 };
    const map = withVisitWx({ gone: { v: 2, code: 1 } }, new Map([[v1.id, wx], ['not-in-book', wx]]), b);
    expect(map).toEqual({ [v1.id]: wx });
    expect(JSON.stringify(b)).toBe(frozen);
    // the pages read the book with the weather laid over it
    const shown = bookWithWx(b, map);
    expect(shown.visits[0].wx).toEqual(wx);
    expect(shown.visits[1]).toBe(v2);
    expect(bookWithWx(b, {})).toBe(b);
    expect(wxOfVisit(v1, map)).toEqual(wx);
    expect(wxMapOf({ a: { v: 2 }, b: 'x', c: null, d: [] })).toEqual({ a: { v: 2 } });
    expect(wxMapOf(null)).toEqual({});
  });

  it('keeps the temperatures of the older weather in the book where the new answer has none', () => {
    let b = place(emptyBook(), 'Testpass Nord', '2026-08-01');
    b = { ...b, visits: b.visits.map((v) => ({ ...v, wx: { tmin: 3, tmax: 9, mm: 1 } })) };
    const map = withVisitWx({}, new Map([[b.visits[0].id, { v: 2, tmin: null, tmax: null, mm: null, code: 61, wind: 12 }]]), b);
    expect(map[b.visits[0].id]).toEqual({ v: 2, tmin: 3, tmax: 9, mm: 1, code: 61, wind: 12 });
  });

  it('keeps an old temperature where the new answer has none', () => {
    expect(mergeWx({ tmin: 3, tmax: 9, mm: 1 }, { v: 2, tmin: null, tmax: null, mm: null, code: 61, wind: 12 })).toEqual({ v: 2, tmin: 3, tmax: 9, mm: 1, code: 61, wind: 12 });
  });

  it('asks one visit after the other, notes the ones without an answer and stops without a connection', async () => {
    let b = place(emptyBook(), 'Testpass Nord', '2026-08-01');
    b = place(b, 'Testgipfel Ost', '2026-07-02');
    b = place(b, 'Testgipfel West', '2026-06-03');
    const list = visitsToFill(b, TODAY);
    const calls = [];
    const fetcher = async (url) => {
      calls.push(url);
      if (calls.length === 1) return okRes(answer());
      if (calls.length === 2) return { ok: false, status: 500 };
      throw new Error('offline');
    };
    const { found, missed } = await fetchVisitWx(list, TODAY, fetcher);
    expect(calls).toHaveLength(3);
    expect([...found.keys()]).toEqual([list[0].visit.id]);
    expect(missed).toEqual([list[1].visit.id]);
  });

  it('runs by itself, but not offline and not in a browser test unless the test asks for it', () => {
    expect(autoWxOn({ onLine: true }, {})).toBe(true);
    expect(autoWxOn({ onLine: false }, {})).toBe(false);
    expect(autoWxOn({ onLine: true, webdriver: true }, {})).toBe(false);
    expect(autoWxOn({ onLine: true, webdriver: true }, { __gbWxAuto: true })).toBe(true);
  });

  it('gives the card its symbol and the drawn mountain the colours of the day', () => {
    let b = place(emptyBook(), 'Testpass Nord', '2026-08-01');
    const map = withVisitWx({}, new Map([[b.visits[0].id, { v: 2, tmin: 1, tmax: 4, mm: 3, code: 73, wind: 30 }]]), b);
    const card = cardsById(bookWithWx(b, map)).get(b.places[0].id);
    expect(card.code).toBe(73);
    expect(card.sky).toBe('snow');
    expect(skyOf({ day: '2026-08-01', wx: { code: 45 } })).toBe('fog');
    expect(skyOf({ day: '2026-08-01', wx: { code: 63 } })).toBe('rain');
    expect(skyOf({ day: '2026-08-01', wx: { code: 1 } })).toBe('sun');
  });
});
