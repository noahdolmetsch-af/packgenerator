// Bereich: Kochen und Alltag
// «Als Nächstes» in Hören (Noah 20.12.2026 «4a»): eine Liste für Folgen, Kapitel, Videos und Übungen; Regeln in src/lib/hoeren/queue.js.
import { describe, it, expect } from 'vitest';
import { queueOf, fromItem, fromVideo, fromExercise, withEntry, withoutEntry, moved, isSound, hrefOf, nextOf, minutesOf, QUEUE_MAX } from '../src/lib/hoeren/queue.js';
import DE from '../src/lib/i18n/de/index.js';

const ep = { id: '1001', title: 'Erfundene Folge', show: 'Erfundene Sendung', audio: 'http://media.example.test/1.mp3', link: 'https://example.test/1', min: 35 };
const ch = { id: 'book-erfunden-5', title: 'Kapitel 5', show: 'Erfundener Autor', audio: 'https://archive.example.test/5.mp3', sec: 1860, book: 'erfunden', chapter: 5, chapters: 12, bookTitle: 'Erfundenes Buch', author: 'Erfundener Autor', after: { id: 'x' } };

describe('Eintraege', () => {
  it('eine Folge und ein Kapitel werden Toene, ohne Kette, http wird https', () => {
    const a = fromItem(ep);
    expect(a).toMatchObject({ qid: 'e:1001', kind: 'ep', title: 'Erfundene Folge', sub: 'Erfundene Sendung', min: 35 });
    expect(a.e.audio).toBe('https://media.example.test/1.mp3');
    const b = fromItem(ch);
    expect(b).toMatchObject({ qid: 'e:book-erfunden-5', kind: 'chapter', sub: 'Erfundenes Buch', min: 31 });
    expect(b.e.after).toBeUndefined();
    expect(b.e.chapter).toBe(5);
    expect(isSound(a) && isSound(b)).toBe(true);
    expect(fromItem({ id: '2', title: 'ohne Ton' })).toBeNull();
  });
  it('ein Video und eine Uebung warten auf einen Tipp', () => {
    const v = fromVideo({ id: 'abcdefghijk', title: 'Kette oelen', channel: 'Erfundener Kanal', sec: 605 });
    expect(v).toMatchObject({ qid: 'v:abcdefghijk', kind: 'video', min: 10, v: { video: 'abcdefghijk', list: '' } });
    expect(fromVideo({ id: 'v-abc', title: 'Meins', video: 'abcdefghijk', list: '' }).qid).toBe('v:abcdefghijk');
    expect(fromVideo({ id: '../x', title: 'kaputt' })).toBeNull();
    const x = fromExercise({ id: 'box', name: 'Box breathing', min: 4 }, 'Box-Atmung');
    expect(x).toMatchObject({ qid: 'x:box', kind: 'exercise', title: 'Box-Atmung', ex: 'box', min: 4 });
    expect(isSound(v) || isSound(x)).toBe(false);
    expect(hrefOf(v)).toBe('#/hoeren?tab=videos&next=v%3Aabcdefghijk');
    expect(nextOf(hrefOf(v))).toBe('v:abcdefghijk');
    expect(hrefOf(x)).toBe('#/hoeren?tab=uebungen&play=box');
  });
});

describe('Liste', () => {
  it('jedes Ding nur einmal, ordnen, herausnehmen, Grenze', () => {
    const a = fromItem(ep);
    const b = fromItem(ch);
    const x = fromExercise({ id: 'box', min: 4 }, 'Box-Atmung');
    let l = withEntry(withEntry(withEntry([], a), b), a);
    expect(l.map((q) => q.qid)).toEqual(['e:1001', 'e:book-erfunden-5']);
    l = withEntry(l, x);
    expect(moved(l, 2, 0).map((q) => q.kind)).toEqual(['exercise', 'ep', 'chapter']);
    expect(withoutEntry(l, 'e:1001').length).toBe(2);
    expect(minutesOf(l)).toBe(35 + 31 + 4);
    const many = Array.from({ length: QUEUE_MAX + 5 }, (_, i) => fromItem({ ...ep, id: String(2000 + i) }));
    expect(queueOf(many)).toHaveLength(QUEUE_MAX);
  });
  it('liest nur gute Eintraege aus dem Speicher', () => {
    expect(queueOf(null)).toEqual([]);
    expect(queueOf([{ qid: 'x', kind: 'nope', title: 'a' }, { qid: 'x:box', kind: 'exercise', title: 'B', ex: 'box' }, { qid: 'x:box', kind: 'exercise', title: 'B', ex: 'box' }])).toHaveLength(1);
  });
});

describe('Deutsch', () => {
  it('hat die neuen Woerter', () => {
    for (const k of ['«{what}» comes next.', 'Empty the list', 'Next up|add', 'Exercise|next', 'Next up · video']) expect(DE[k], k).toBeTruthy();
  });
});
