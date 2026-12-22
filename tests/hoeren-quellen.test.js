// Bereich: Kochen und Alltag
// «Hörbücher» mit mehr Quellen (Noah 21.12.2026, Paket E): Quelle wählen, Old Time Radio im Archiv, Hörspiele der Sender und Kinder-/Einschlafgeschichten aus dem Podcast-Verzeichnis.
import { describe, it, expect } from 'vitest';
import DE from '../src/lib/i18n/de/index.js';
import { QUELLEN, SENDER, KINDER_ARTEN, OTR_ARTEN, quelleOf, isPodcastSrc, hasGroup, podcastTerms, isSender, playFrom, keepPlays, playsKey, artGroupName, artAllName } from '../src/lib/hoeren/quellen.js';
import { filtersOf, catalogQuery, catalogUrl, chipsOf, isFiltered, MORE_LINKS, START_FILTERS } from '../src/lib/hoeren/katalog.js';
import { chaptersFrom, nameOfFile, MAX_CHAPTERS } from '../src/lib/hoeren/buecher.js';
import { playsFor, playsUrl } from '../src/lib/hoeren/hoerspiel-api.js';

// host: the server of the show (the directory names no maker; the address of the feed tells it)
const apple = (id, name, host, date, min = 30, show = 'Sendung') => ({ wrapperType: 'podcastEpisode', trackId: id, collectionId: 900 + (id % 7), collectionName: show, feedUrl: `https://feeds.${host}/podcast.xml`, trackName: name, trackTimeMillis: min * 60000, releaseDate: `${date}T04:00:00Z`, episodeUrl: `https://media.${host}/${id}.mp3`, description: 'Eine erfundene Beschreibung, die lang genug ist, um angezeigt zu werden.' });

describe('the sources', () => {
  it('every choice has German', () => {
    for (const x of [...QUELLEN, ...SENDER, ...KINDER_ARTEN, ...OTR_ARTEN]) expect(x.name in DE, x.name).toBe(true);
    for (const q of QUELLEN) expect(q.all in DE, q.all).toBe(true);
    for (const k of ['Radio station', 'All stations', 'Source', 'Newest first']) expect(k in DE, k).toBe(true);
    expect(artGroupName('hoerspiel') in DE && artAllName('hoerspiel') in DE && artGroupName('otr') in DE && artAllName('otr') in DE).toBe(true);
  });
  it('LibriVox is the start, an unknown source is LibriVox', () => {
    expect(START_FILTERS.src).toBe('librivox');
    expect(quelleOf('nope').id).toBe('librivox');
    expect(QUELLEN.map((q) => q.id)).toEqual(['librivox', 'hoerspiel', 'kinder', 'otr']);
  });
  it('the radio plays and the stories are podcasts, the others the archive', () => {
    expect(['librivox', 'hoerspiel', 'kinder', 'otr'].map(isPodcastSrc)).toEqual([false, true, true, false]);
  });
  it('each source knows only its rows', () => {
    expect(hasGroup('librivox', 'lang')).toBe(true);
    expect(hasGroup('otr', 'lang')).toBe(false);
    expect(hasGroup('otr', 'len')).toBe(false); // the archive keeps no length for these shows
    expect(hasGroup('hoerspiel', 'len')).toBe(true);
    expect(hasGroup('hoerspiel', 'sort')).toBe(false);
  });
  it('vorleser.net is a link only, https', () => {
    const l = MORE_LINKS.find((x) => x.id === 'vorleser');
    expect(new URL(l.url).protocol).toBe('https:');
    expect(l.name in DE && l.note in DE).toBe(true);
  });
});

describe('the filters of a source', () => {
  it('a kind of another source is dropped, a length where there is none too', () => {
    expect(filtersOf({ src: 'otr', art: 'krimi', len: 'kurz' })).toMatchObject({ src: 'otr', art: 'krimi', len: '' });
    expect(filtersOf({ src: 'hoerspiel', art: 'srf', len: 'kurz' })).toMatchObject({ src: 'hoerspiel', art: 'srf', len: 'kurz' });
    expect(filtersOf({ src: 'hoerspiel', art: 'abenteuer' }).art).toBe('');
    expect(filtersOf({ src: 'kinder', art: 'schlaf' }).art).toBe('schlaf');
  });
  it('a chosen station or kind is a chip with its own name', () => {
    expect(chipsOf(filtersOf({ src: 'hoerspiel', art: 'dlf' }))).toEqual([{ key: 'art', name: 'Deutschlandfunk' }]);
    expect(chipsOf(filtersOf({ src: 'kinder', art: 'schlaf' }))).toEqual([{ key: 'art', name: 'To fall asleep' }]);
    expect(isFiltered(filtersOf({ src: 'otr' }))).toBe(false);
    expect(isFiltered(filtersOf({ src: 'otr', art: 'krimi' }))).toBe(true);
  });
});

describe('Old Time Radio in the archive', () => {
  it('asks the collection, audio only, no language', () => {
    expect(catalogQuery(filtersOf({ src: 'otr' }))).toBe('collection:oldtimeradio AND mediatype:audio');
    const q = catalogQuery(filtersOf({ src: 'otr', art: 'krimi', q: 'Dragnet' }));
    expect(q).toContain('collection:oldtimeradio AND mediatype:audio AND (title:(Dragnet)');
    expect(q).toContain(OTR_ARTEN.find((a) => a.id === 'krimi').q);
    expect(q).not.toContain('language:');
    expect(new URL(catalogUrl(filtersOf({ src: 'otr', sort: 'neu' }))).searchParams.get('sort[]')).toBe('publicdate desc');
  });
  it('LibriVox is asked as before', () => {
    expect(catalogQuery(filtersOf({}))).toBe('collection:librivoxaudio AND language:deu');
    expect(catalogQuery(filtersOf({ src: 'librivox', art: 'krimi' }))).toContain('subject:(krimi');
  });
  it('a show without titles names its recordings after the file, originals first, at most 500', () => {
    expect(nameOfFile('Dragnet_49-06-10_ep002_Homicide.mp3')).toBe('Dragnet 49-06-10 ep002 Homicide');
    const meta = {
      metadata: { identifier: 'otr_show' },
      files: [
        { name: 'Show_01.mp3', source: 'original', title: 'Erste Sendung', track: '01', length: '1783.69' },
        { name: 'Show_02.mp3', source: 'original', track: '02', length: '1700' },
        { name: 'Show_01_small.mp3', source: 'derivative' },
        { name: 'notes.txt' },
      ],
    };
    const ch = chaptersFrom(meta);
    expect(ch.map((c) => c.title)).toEqual(['Erste Sendung', 'Show 02']);
    expect(ch[0].sec).toBe(1784);
    const big = { metadata: { identifier: 'x' }, files: Array.from({ length: 800 }, (_, i) => ({ name: `a${i}.mp3`, source: 'original' })) };
    expect(chaptersFrom(big)).toHaveLength(MAX_CHAPTERS);
  });
});

describe('the radio plays of the stations', () => {
  it('asks the first words of each station for «all», all words of one for a chosen station', () => {
    expect(podcastTerms(filtersOf({ src: 'hoerspiel' }))).toEqual(SENDER.map((s) => s.terms[0]));
    expect(podcastTerms(filtersOf({ src: 'hoerspiel', art: 'srf' }))).toEqual(SENDER[0].terms);
    expect(podcastTerms(filtersOf({ src: 'kinder' }))).toEqual(KINDER_ARTEN.map((a) => a.terms[0]));
    expect(podcastTerms(filtersOf({ src: 'kinder', art: 'schlaf', q: 'Wald' })).every((x) => x.endsWith(' Wald'))).toBe(true);
  });
  it('knows a station by the server of its show, whole domains only', () => {
    const [srf, ard, dlf, oe1] = SENDER;
    expect(isSender(srf, ['feeds.srf.ch'])).toBe(true);
    expect(isSender(ard, ['feeds.br.de'])).toBe(true);
    expect(isSender(ard, ['wdr.de'])).toBe(true);
    expect(isSender(ard, ['brigitte.de'])).toBe(false);
    expect(isSender(ard, ['notbr.de'])).toBe(false);
    expect(isSender(dlf, ['ondemand-mp3.dradio.de'])).toBe(true);
    expect(isSender(oe1, ['podcast.orf.at'])).toBe(true);
    expect(isSender(srf, ['anchor.fm', 'zuerisee.ch'])).toBe(false);
    expect(isSender(srf, [])).toBe(false);
  });
  it('keeps the episodes of the stations only, newest first, no doubles, no trailers, at most 40 of one show', () => {
    const eps = [
      playFrom(apple(1, 'Alt', 'srf.ch', '2026-01-02')),
      playFrom(apple(2, 'Neu', 'srf.ch', '2026-12-01')),
      playFrom(apple(2, 'Neu', 'srf.ch', '2026-12-01')),
      playFrom(apple(3, 'Fremd', 'anchor.fm', '2026-12-10')),
      playFrom(apple(4, 'Trailer', 'srf.ch', '2026-12-11', 1)),
      playFrom(apple(5, 'Mitte', 'dradio.de', '2026-06-01')),
    ];
    expect(keepPlays(eps, filtersOf({ src: 'hoerspiel' })).map((e) => e.title)).toEqual(['Neu', 'Mitte', 'Alt']);
    expect(keepPlays(eps, filtersOf({ src: 'hoerspiel', art: 'dlf' })).map((e) => e.title)).toEqual(['Mitte']);
    expect(keepPlays(eps, filtersOf({ src: 'kinder' })).map((e) => e.title)).toEqual(['Fremd', 'Neu', 'Mitte', 'Alt']);
    const many = Array.from({ length: 60 }, (_, i) => playFrom({ ...apple(7 * (i + 1), `Folge ${i}`, 'srf.ch', '2026-11-01'), collectionId: 555 }));
    expect(keepPlays(many, filtersOf({ src: 'hoerspiel' }))).toHaveLength(40);
  });
  it('an episode keeps the hosts of its feed and sound and its sound address', () => {
    const e = playFrom(apple(7, 'Hörspiel', 'srf.ch', '2026-12-01'));
    expect(e).toMatchObject({ id: '7', hosts: ['feeds.srf.ch', 'media.srf.ch'], audio: 'https://media.srf.ch/7.mp3', min: 30 });
    expect(playFrom({})).toBe(null);
  });
  it('the cache key tells source and kind', () => {
    expect(playsKey(filtersOf({ src: 'kinder' }))).toBe('kinder:all');
    expect(playsKey(filtersOf({ src: 'hoerspiel', art: 'ard' }))).toBe('hoerspiel:ard');
  });
});

describe('asking the directory', () => {
  const answer = (results) => ({ ok: true, json: async () => ({ results }) });
  it('sends only the search word, one search after the other, and keeps the stations only', async () => {
    const urls = [];
    const fetcher = async (u) => {
      urls.push(new URL(u));
      return answer([apple(urls.length, `Folge ${urls.length}`, 'srf.ch', '2026-12-0' + urls.length), apple(100 + urls.length, 'Fremd', 'anchor.fm', '2026-12-09')]);
    };
    const r = await playsFor(filtersOf({ src: 'hoerspiel', art: 'srf', q: 'Tell' }), { fetcher, wait: 0 });
    expect(urls.map((u) => u.hostname)).toEqual(['itunes.apple.com', 'itunes.apple.com']);
    expect(urls[0].searchParams.get('term')).toBe('SRF Hörspiel Tell');
    expect(urls[1].searchParams.get('term')).toBe('SRF Krimi Hörspiel Tell');
    expect(urls[0].searchParams.get('entity')).toBe('podcastEpisode');
    expect([...urls[0].searchParams.keys()].sort()).toEqual(['country', 'entity', 'limit', 'media', 'term']);
    expect(r.eps.map((e) => e.title)).toEqual(['Folge 2', 'Folge 1']);
    expect(r.stale).toBe(false);
    expect(playsUrl('x')).toContain('limit=200');
  });
  it('throws without an answer and without a saved one', async () => {
    await expect(playsFor(filtersOf({ src: 'kinder', q: 'Wald' }), { fetcher: async () => ({ ok: false, status: 503 }), wait: 0 })).rejects.toThrow('503');
  });
});
