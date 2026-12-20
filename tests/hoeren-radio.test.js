// Bereich: Kochen und Alltag
// «Hören» › Radio (Noah 19.12.2026 «1a»): Sender live im Player, Suche im offenen Verzeichnis, Meine Sender.
import { describe, it, expect } from 'vitest';
import DE from '../src/lib/i18n/de/index.js';
import { START_STATIONS, RB_HOSTS, httpsUrl, searchUrl, stationFrom, stationsFrom, stationsOf, isMine, withStation, withStationRenamed, asItem, startStation, MAX_STATIONS } from '../src/lib/hoeren/radio.js';
import { stateOf } from '../src/lib/hoeren/hoeren.js';

const rb = (o = {}) => ({ stationuuid: '9617a958-0601-11e8-ae97-52543be04c81', name: 'Erfundenes Radio', url: 'http://x.example/live', url_resolved: 'https://stream.example/live.mp3', homepage: 'http://radio.example', country: 'Switzerland', tags: 'pop,rock,news', ...o });

describe('the start list', () => {
  it('has the public stations with https streams, each once, and German for every line', () => {
    expect(START_STATIONS.map((s) => s.id)).toEqual(['srf1', 'srf2', 'srf3', 'srf4', 'virus', 'rsp', 'rsc', 'rsj', 'dlf', 'dlfk', 'nova']);
    for (const s of START_STATIONS) {
      expect(httpsUrl(s.url), s.id).toBe(s.url);
      expect(s.note in DE, s.note).toBe(true);
    }
    expect(startStation('srf3').q).toBe('SRF 3');
    expect(startStation('nope')).toBe(null);
  });
});

describe('the directory', () => {
  it('asks for https stations by name, most heard first', () => {
    const u = new URL(searchUrl(RB_HOSTS[0], ' Jazz & Blues '));
    expect(u.hostname).toBe('de1.api.radio-browser.info');
    expect(u.pathname).toBe('/json/stations/search');
    expect(u.searchParams.get('name')).toBe('Jazz & Blues');
    expect(u.searchParams.get('is_https')).toBe('true');
    expect(u.searchParams.get('hidebroken')).toBe('true');
  });
  it('keeps a station with an https stream, upgrades the homepage, builds a short line', () => {
    expect(stationFrom(rb())).toEqual({ id: 'rb-9617a958-0601-11e8-ae97-52543be04c81', name: 'Erfundenes Radio', url: 'https://stream.example/live.mp3', home: 'https://radio.example/', info: 'Switzerland · pop, rock' });
  });
  it('leaves out http only streams, missing ids and doubles', () => {
    expect(stationFrom(rb({ url_resolved: 'http://a.example/x', url: 'http://a.example/x' }))).toBe(null);
    expect(stationFrom(rb({ stationuuid: '' }))).toBe(null);
    const list = stationsFrom([rb(), rb({ stationuuid: 'b' }), rb({ stationuuid: 'c', url_resolved: 'https://other.example/s' }), null]);
    expect(list.map((s) => s.id)).toEqual(['rb-9617a958-0601-11e8-ae97-52543be04c81', 'rb-c']);
  });
});

describe('my stations', () => {
  it('a fresh state has none; stateOf keeps good ones only', () => {
    expect(stateOf(null).stations).toEqual([]);
    const st = stateOf({ stations: [{ id: 'srf3', name: 'Radio SRF 3', url: 'https://stream.example/a' }, { id: 'bad id!', name: 'x', url: 'https://a.example' }, { id: 'y', name: 'Y', url: 'http://a.example' }, { id: 'srf3', name: 'twice', url: 'https://b.example' }] });
    expect(st.stations.map((s) => s.id)).toEqual(['srf3']);
    expect(stationsOf({}).stations).toEqual([]);
  });
  it('star puts a station first, again takes it off, renaming keeps the stream', () => {
    let st = stateOf(null);
    st = withStation(st, START_STATIONS[0], true);
    st = withStation(st, START_STATIONS[2], true);
    expect(st.stations.map((s) => s.id)).toEqual(['srf3', 'srf1']);
    expect(isMine(st, 'srf1')).toBe(true);
    st = withStationRenamed(st, 'srf1', '  Morgenradio ');
    expect(st.stations[1]).toMatchObject({ name: 'Morgenradio', url: START_STATIONS[0].url });
    st = withStation(st, START_STATIONS[0], false);
    expect(isMine(st, 'srf1')).toBe(false);
    const full = { stations: Array.from({ length: MAX_STATIONS }, (_, i) => ({ id: `s${i}`, name: 'x', url: 'https://a.example' })) };
    expect(withStation(full, START_STATIONS[0], true).stations).toHaveLength(MAX_STATIONS);
  });
  it('a station plays as a live item of the player', () => {
    expect(asItem(START_STATIONS[2], 'Pop und Rock')).toMatchObject({ id: 'radio-srf3', title: 'Radio SRF 3', show: 'Pop und Rock', live: true, station: 'srf3', q: 'SRF 3' });
  });
});
