// Bereich: Neuland, Träume und Abenteuer
// «Abenteuer» (Noah 29.11.2026): one account of a day. Fictional data only; days by calendar arithmetic (Europe/Zurich).
import { describe, it, expect } from 'vitest';
import { parseProfil, LEVELS } from '../src/lib/wetter/profil.js';
import { tageslage, rideWindowOf, lightOf, fogDay, daysFrom, hmOf, LAMP_MIN } from '../src/lib/abenteuer/tageslage.js';

const HOME = { lat: 47.3769, lon: 8.5417 };
const day = '2026-12-05';
const WINTER = () => 60; // the test machine runs in UTC; Zurich is one hour ahead in winter
const ev = (s, e, more = {}) => ({ id: s, start: `${day}T${s}:00+01:00`, end: `${day}T${e}:00+01:00`, ...more });

describe('light', () => {
  it('sunrise and sunset in minutes after local midnight, in winter at Zurich', () => {
    const l = lightOf(day, HOME, WINTER);
    expect(l.rise).toBeGreaterThan(7 * 60 + 30);
    expect(l.rise).toBeLessThan(8 * 60 + 30);
    expect(l.set).toBeGreaterThan(16 * 60);
    expect(l.set).toBeLessThan(17 * 60 + 30);
  });
  it('is null without a home place', () => {
    expect(lightOf(day, null)).toBeNull();
    expect(lightOf(day, { lat: 'x', lon: 1 })).toBeNull();
  });
});

describe('the ride window', () => {
  const light = { rise: 8 * 60, set: 16 * 60 + 40 };
  it('the longest free stretch cut to the light, the lamp 30 minutes before sunset', () => {
    const w = rideWindowOf([ev('08:00', '10:00')], day, light);
    expect(w).toEqual({ from: '10:00', to: hmOf(light.set - LAMP_MIN), minutes: light.set - LAMP_MIN - 600 });
  });
  it('without light it is the free time of the calendar', () => {
    expect(rideWindowOf([ev('08:00', '10:00')], day, null)).toEqual({ from: '10:00', to: '20:00', minutes: 600 });
  });
  it('nothing free (or less than 30 minutes) is null', () => {
    expect(rideWindowOf([ev('08:00', '20:00')], day, light)).toBeNull();
    expect(rideWindowOf([ev('08:00', '16:10')], day, light)).toBeNull();
  });
});

describe('fog of a day', () => {
  const OFF = 3600;
  const t0 = Date.parse(`${day}T00:00:00Z`) - OFF * 1000;
  const Z = { 1000: 110, 975: 330, 950: 550, 925: 780, 900: 1000, 850: 1500, 800: 2000, 700: 3000, 600: 4200 };
  const FOGAIR = { rh: { 1000: 98, 975: 98, 950: 97, 925: 96, 900: 40 }, t: { 1000: 3, 975: 2.5, 950: 2, 925: 1, 900: 9 } };
  const CLEAR = { rh: { 1000: 60, 975: 55, 950: 50, 925: 45, 900: 40 }, t: { 1000: 6, 975: 4, 950: 3, 925: 1, 900: -1 } };
  // hours of the day: f(h) → { low, mid, high, air } for local hour h
  function make(f) {
    const hs = Array.from({ length: 24 }, (_, h) => f(h));
    const hourly = {
      time: hs.map((_, i) => (t0 + i * 36e5) / 1000),
      temperature_2m: hs.map((h) => h.t2 ?? 3.5),
      relative_humidity_2m: hs.map((h) => h.rh2 ?? 98),
      cloud_cover_low: hs.map((h) => h.low),
      cloud_cover_mid: hs.map((h) => h.mid ?? 0),
      cloud_cover_high: hs.map((h) => h.high ?? 0),
      visibility: hs.map(() => 20000),
    };
    for (const l of LEVELS) {
      hourly[`geopotential_height_${l}hPa`] = hs.map(() => Z[l]);
      hourly[`temperature_${l}hPa`] = hs.map((h) => h.air.t[l] ?? -5);
      hourly[`relative_humidity_${l}hPa`] = hs.map((h) => h.air.rh[l] ?? 30);
    }
    return parseProfil({ elevation: 410, utc_offset_seconds: OFF, hourly });
  }
  const fogHour = { low: 100, mid: 0, high: 0, air: FOGAIR };
  const clearHour = { low: 5, t2: 6, rh2: 60, air: CLEAR };

  it('no data for the day: null', () => {
    expect(fogDay(null, day)).toBeNull();
    expect(fogDay({ hours: [], offset: OFF }, day)).toBeNull();
    expect(fogDay(make(() => fogHour), '2026-12-20')).toBeNull();
  });
  it('an hour without a valid time or an offset that is no number never throws', () => {
    const good = make(() => fogHour);
    const odd = { ...good, hours: [{ ms: NaN, low: 100 }, { ms: undefined }, null, ...good.hours] };
    expect(() => fogDay(odd, day)).not.toThrow();
    expect(fogDay(odd, day)).toEqual(fogDay(good, day));
    expect(() => fogDay({ ...good, offset: NaN }, day)).not.toThrow();
    expect(fogDay({ hours: [{ ms: NaN }, { ms: 'x' }], offset: OFF }, day)).toBeNull();
  });
  it('a fog deck for hours at noon with clear sky above: a top and sun', () => {
    const r = fogDay(make(() => fogHour), day);
    expect(r.top).toBeGreaterThanOrEqual(800);
    expect(r.top).toBeLessThanOrEqual(1000);
    expect(r.sun).toBe(true);
  });
  it('cloud above the deck: no sun', () => {
    expect(fogDay(make(() => ({ ...fogHour, high: 90 })), day).sun).toBe(false);
  });
  it('fog only in the morning (before 9 h): no deck at noon, { top: null }', () => {
    expect(fogDay(make((h) => (h < 9 ? fogHour : clearHour)), day)).toEqual({ top: null });
  });
  it('fog in only two of the hours between 9 and 15 is no sea of fog', () => {
    expect(fogDay(make((h) => (h === 10 || h === 11 ? fogHour : clearHour)), day)).toEqual({ top: null });
  });
});

describe('tageslage', () => {
  const forecast = { days: [{ date: day, min: 0, max: 6, rainMm: 0, rainPct: 10 }, { date: '2026-12-06', min: 1, max: 5, rainMm: 6, rainPct: 90 }] };
  it('weather, window, light and level in the agreed shape', () => {
    const l = tageslage({ day, forecast, events: [], level: 'normal', home: HOME, offsetOf: WINTER });
    expect(l.day).toBe(day);
    expect(l.level).toBe('normal');
    expect(l.wx).toEqual({ dry: true, rainMm: 0, rainPct: 10, tmin: 0, tmax: 6 });
    expect(l.window.minutes).toBeGreaterThan(300);
    expect(l.fog).toBeNull();
    expect(l.light.set).toBeGreaterThan(l.light.rise);
  });
  it('a wet day is not dry', () => {
    expect(tageslage({ day: '2026-12-06', forecast, home: HOME }).wx.dry).toBe(false);
  });
  it('a part the app does not know is null, nothing breaks', () => {
    const l = tageslage({ day });
    expect(l).toMatchObject({ day, level: null, wx: null, fog: null, light: null });
    expect(l.window).toEqual({ from: '08:00', to: '20:00', minutes: 720 });
  });
});

describe('daysFrom', () => {
  it('n calendar days, also over the end of a month and the clock change', () => {
    expect(daysFrom('2026-12-29', 4)).toEqual(['2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01']);
    expect(daysFrom('2027-03-27', 3)).toEqual(['2027-03-27', '2027-03-28', '2027-03-29']);
    expect(daysFrom('2026-12-05')).toHaveLength(7);
  });
});
