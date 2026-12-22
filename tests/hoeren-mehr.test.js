// Bereich: Kochen und Alltag
// «Hören»: mehr Folgen (Noah 21.12.2026): eine Sendung mit allen Folgen aus Apples Verzeichnis, Titelbild nur von Apple.
import { describe, it, expect } from 'vitest';
import { showFrom, artOf, SHOW_ALL, MORE_STEP } from '../src/lib/hoeren/hoeren.js';

const track = { wrapperType: 'track', collectionId: 4001, collectionName: 'Erfundene Sendung', artistName: 'Erna Beispiel', artworkUrl600: 'https://is1-ssl.mzstatic.com/image/x/600x600bb.jpg', feedUrl: 'https://feeds.example.test/sendung.xml' };
const ep = (id, date) => ({ wrapperType: 'podcastEpisode', trackId: id, trackName: `Folge ${id}`, collectionId: 4001, collectionName: 'Erfundene Sendung', trackTimeMillis: 30 * 60000, releaseDate: `${date}T08:00:00Z`, episodeUrl: `https://audio.example.test/${id}.mp3` });

describe('showFrom', () => {
  it('Sendung mit Name, Macher, Bild, Feed und allen Folgen, die neuste zuerst', () => {
    const s = showFrom([track, ep(1, '2026-10-01'), ep(2, '2026-12-01'), ep(2, '2026-12-01'), ep(3, '2026-11-01'), { ...ep(9, '2026-12-20'), collectionId: 5 }], '4001');
    expect(s).toMatchObject({ id: '4001', name: 'Erfundene Sendung', maker: 'Erna Beispiel', art: track.artworkUrl600, feed: track.feedUrl });
    expect(s.eps.map((e) => e.id)).toEqual(['2', '3', '1']);
  });
  it('ohne Eintrag der Sendung: der Name aus der ersten Folge', () => {
    expect(showFrom([ep(1, '2026-10-01')], 4001).name).toBe('Erfundene Sendung');
    expect(showFrom(null, 4001).eps).toEqual([]);
  });
  it('Titelbild nur von Apple und nur https', () => {
    expect(artOf({ artworkUrl600: 'http://is1-ssl.mzstatic.com/a.jpg' })).toBe('');
    expect(artOf({ artworkUrl100: 'https://evil.example.test/a.jpg' })).toBe('');
    expect(artOf({ artworkUrl100: 'https://is3-ssl.mzstatic.com/a.jpg' })).toBe('https://is3-ssl.mzstatic.com/a.jpg');
  });
  it('Grenzen', () => {
    expect(SHOW_ALL).toBe(200);
    expect(MORE_STEP).toBeGreaterThanOrEqual(3);
  });
});
