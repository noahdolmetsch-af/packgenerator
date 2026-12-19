// Bereich: Kochen und Alltag
// «Hören» › Videos (Noah 19.12.2026 «2b»): YouTube-Links eingebettet, Meine Videos, Video-Podcasts aus Apples Verzeichnis.
import { describe, it, expect } from 'vitest';
import { ytOf, looksLikeYoutube, videosOf, newVideo, withVideo, withVideoRenamed, withoutVideo, ytStage, podStage, ytSearchUrl, videoEpisodeOf, videoEpisodesFrom, videoTopics, MAX_VIDEOS } from '../src/lib/hoeren/videos.js';
import { stateOf } from '../src/lib/hoeren/hoeren.js';

const ep = (o = {}) => ({ wrapperType: 'podcastEpisode', trackId: 1001, collectionId: 2002, trackName: 'Erfundene Folge', collectionName: 'Erfundene Sendung', trackTimeMillis: 1500000, releaseDate: '2026-12-01T05:00:00Z', episodeUrl: 'http://media.example.test/folge.mp4', episodeContentType: 'video', ...o });

describe('YouTube addresses', () => {
  it('reads videos, shorts, live, playlists and channels', () => {
    expect(ytOf('https://youtu.be/abcdefghijk')).toEqual({ list: null, video: 'abcdefghijk' });
    expect(ytOf('youtube.com/watch?v=abcdefghijk&t=30')).toEqual({ list: null, video: 'abcdefghijk' });
    expect(ytOf('https://www.youtube.com/shorts/abcdefghijk')).toEqual({ list: null, video: 'abcdefghijk' });
    expect(ytOf('https://m.youtube.com/live/abcdefghijk?si=x')).toEqual({ list: null, video: 'abcdefghijk' });
    expect(ytOf('https://www.youtube.com/playlist?list=PLabcdefghij')).toEqual({ list: 'PLabcdefghij', video: null });
    expect(ytOf('https://www.youtube.com/channel/UC0123456789abcdefghijkl')).toEqual({ list: 'UU0123456789abcdefghijkl', video: null });
    expect(ytOf('https://www.youtube.com/watch?v=abcdefghijk&list=PLabcdefghij')).toEqual({ list: 'PLabcdefghij', video: 'abcdefghijk' });
  });
  it('refuses what cannot be shown and other sites', () => {
    expect(ytOf('https://www.youtube.com/@erfunden')).toBe(null);
    expect(ytOf('https://www.youtube.com/playlist?list=RDabcdefghij')).toBe(null);
    expect(ytOf('https://vimeo.com/123456')).toBe(null);
    expect(ytOf('')).toBe(null);
    expect(looksLikeYoutube('https://www.youtube.com/@erfunden')).toBe(true);
    expect(looksLikeYoutube('youtu.be/x')).toBe(true);
    expect(looksLikeYoutube('Bikepacking')).toBe(false);
    expect(looksLikeYoutube('myyoutube.com.example/x')).toBe(false);
  });
});

describe('my videos', () => {
  it('adds on top with a name or a number, never twice, renames and removes', () => {
    let st = stateOf({});
    expect(st.videos).toEqual([]);
    const a = newVideo('https://youtu.be/abcdefghijk', '', 1000);
    st = withVideo(st, a, 'Video');
    expect(st.videos[0]).toMatchObject({ title: 'Video 1', video: 'abcdefghijk' });
    expect(withVideo(st, newVideo('youtube.com/watch?v=abcdefghijk', 'Doppelt', 2000))).toBe(st);
    st = withVideo(st, newVideo('https://www.youtube.com/playlist?list=PLabcdefghij', 'Meine Liste', 3000), 'Playlist');
    expect(st.videos.map((v) => v.title)).toEqual(['Meine Liste', 'Video 1']);
    st = withVideoRenamed(st, a.id, '  Neu  ');
    expect(st.videos[1].title).toBe('Neu');
    expect(withVideoRenamed(st, a.id, ' ')).toBe(st);
    expect(stateOf(st).videos).toEqual(st.videos);
    expect(withoutVideo(st, a.id).videos).toHaveLength(1);
  });
  it('keeps only clean entries from the backup', () => {
    const raw = { videos: [{ id: 'v-1a', title: 'ok', video: 'abcdefghijk' }, { id: 'v-1a', title: 'doppelt', video: 'abcdefghijk' }, { id: 'x', video: 'abcdefghijk' }, { id: 'v-2b', video: '<script>' }, 'kaputt'] };
    expect(videosOf(raw).videos).toEqual([{ id: 'v-1a', title: 'ok', list: null, video: 'abcdefghijk' }]);
    const many = { videos: Array.from({ length: MAX_VIDEOS + 3 }, (_, i) => ({ id: `v-${i}a`, video: 'abcdefghijk' })) };
    expect(videosOf(many).videos).toHaveLength(MAX_VIDEOS);
  });
  it('plays YouTube only through youtube-nocookie', () => {
    const s = ytStage({ id: 'v-1', title: 'A', list: null, video: 'abcdefghijk' });
    expect(new URL(s.src).hostname).toBe('www.youtube-nocookie.com');
    expect(s.src).toContain('/embed/abcdefghijk');
    expect(s.open).toBe('https://www.youtube.com/watch?v=abcdefghijk');
    expect(ytStage({ id: 'v-2', title: 'L', list: 'PLabcdefghij', video: null }).src).toContain('/embed/videoseries?');
    expect(new URL(ytSearchUrl('Ski touring')).searchParams.get('search_query')).toBe('Ski touring');
  });
});

describe('video podcasts', () => {
  it('keeps only videos with an address, https, newest first', () => {
    const e = videoEpisodeOf(ep());
    expect(e).toMatchObject({ id: '1001', show: 'Erfundene Sendung', min: 25, date: '2026-12-01', video: 'https://media.example.test/folge.mp4' });
    expect(podStage(e)).toMatchObject({ kind: 'mp4', src: 'https://media.example.test/folge.mp4' });
    expect(videoEpisodeOf(ep({ episodeContentType: 'audio' }))).toBe(null);
    expect(videoEpisodeOf(ep({ episodeUrl: 'ftp://x' }))).toBe(null);
    expect(videoEpisodeOf(ep({ trackId: undefined }))).toBe(null);
    const list = videoEpisodesFrom([ep(), ep({ trackId: 1002, releaseDate: '2026-12-10' }), ep(), ep({ trackId: 1003, episodeContentType: 'audio' })]);
    expect(list.map((x) => x.id)).toEqual(['1002', '1001']);
  });
  it('asks for the first topics with their first word', () => {
    const st = stateOf({});
    const tp = videoTopics(st, 3);
    expect(tp).toHaveLength(3);
    expect(tp[0]).toMatchObject({ id: 'rennen', term: 'Bikepacking' });
  });
});
