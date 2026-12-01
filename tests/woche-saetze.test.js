// Bereich: Sprache, Wissen und Neuigkeiten
// «Die Woche in drei Sätzen» (Noah «1a 4a» 30.11.2026): src/lib/know/woche.js groups the updates by week and says in at most three
// sentences how many came, where most happened and which were the biggest; scripts/geschichte.mjs writes them into docs/geschichte.md.
import { describe, it, expect } from 'vitest';
import { addDays, mondayOf, placesOf, weeks, sentences } from '../src/lib/know/woche.js';
import { germanOf, isoWeek, block, insert, START, END, FROM_MONDAY } from '../scripts/geschichte.mjs';
import DE from '../src/lib/i18n/de/index.js';

const line = (text, href) => ({ text, go: { href, steps: [{ sel: '[data-x]' }] } });
const e = (version, date, title, points = [], small = []) => ({ version, date, title, points, small });
const NEWS = [
  e('0.9.0', '2026-12-02', 'Zz newest update', [line('a', '#/gear'), line('b', '#/gear/supplies')]), // Tue of the running week
  e('0.8.0', '2026-11-29', 'Sunday', [line('c', '#/')]), // Sun: the week before
  e('0.7.0', '2026-11-26', 'Thursday', [line('d', '#/auswerten'), line('e', '#/me/news'), line('f', '#/')], [line('g', '#/gear')]),
  e('0.6.0', '2026-11-23', 'Monday', [line('h', '#/gear')]),
  { ...e('0.5.0', '2026-11-23', 'Hidden one'), hidden: true },
  e('0.4.0', '2026-11-22', 'Sunday before', [line('i', '#/')]),
];

describe('calendar days', () => {
  it('the Monday of a week, across the end of a month and a year', () => {
    expect(mondayOf('2026-11-29')).toBe('2026-11-23'); // a Sunday
    expect(mondayOf('2026-11-23')).toBe('2026-11-23'); // a Monday
    expect(mondayOf('2026-12-02')).toBe('2026-11-30');
    expect(mondayOf('2027-01-01')).toBe('2026-12-28');
    expect(addDays('2026-11-30', 6)).toBe('2026-12-06');
    expect(addDays('2026-03-29', 1)).toBe('2026-03-30'); // the day of the summer time change
  });
  it('the ISO week number', () => {
    expect(isoWeek('2026-11-23')).toBe(48);
    expect(isoWeek('2026-10-26')).toBe(44);
    expect(isoWeek('2026-12-28')).toBe(53);
  });
});

describe('the places of an update', () => {
  it('the place of the page each line leads to, each once; a line with no address counts nothing', () => {
    expect(placesOf(NEWS[2]).sort()).toEqual(['analysis', 'bikes', 'me', 'today']);
    expect(placesOf(e('0', '2026-01-01', 'x', [{ text: 'y', go: null }]))).toEqual([]);
  });
});

describe('the weeks', () => {
  const ws = weeks(NEWS);
  it('newest first, hidden updates and updates without a day left out', () => {
    expect(ws.map((w) => [w.monday, w.sunday, w.n])).toEqual([
      ['2026-11-30', '2026-12-06', 1],
      ['2026-11-23', '2026-11-29', 3],
      ['2026-11-16', '2026-11-22', 1],
    ]);
    expect(weeks([e('1', 'soon', 'x')])).toEqual([]);
  });
  it('the versions of a week run from its oldest to its newest', () => {
    expect([ws[1].from, ws[1].to]).toEqual(['0.6.0', '0.8.0']);
  });
  it('the places by number of updates, the three biggest updates by number of lines', () => {
    expect(ws[1].places[0]).toEqual({ key: 'bikes', n: 2 });
    expect(ws[1].top.map((x) => x.title)).toEqual(['Thursday', 'Sunday', 'Monday']); // 4 lines, then two with 1: the newer first
  });
});

describe('the sentences, in German', () => {
  const { t, tn } = germanOf(DE, []);
  const day = (iso) => iso;
  const ws = weeks(NEWS);
  it('a finished week: how many, where, which', () => {
    const s = sentences(ws[1], { t, tn, day });
    expect(s).toHaveLength(3);
    expect(s[0]).toBe('In der Woche vom 2026-11-23 bis 2026-11-29 kamen 3 Updates (Versionen 0.6.0 bis 0.8.0).');
    expect(s[1]).toMatch(/^Am meisten bewegte sich in .+\.$/);
    expect(s[2]).toMatch(/^Die grössten Updates: «.+».*\.$/);
  });
  it('one update says «kam», the running week says «bisher»', () => {
    const s = sentences(ws[0], { t, tn, day, today: '2026-12-02' });
    expect(s[0]).toBe('Diese Woche bisher (ab 2026-11-30) kam 1 Update (Versionen 0.9.0 bis 0.9.0).');
    expect(s[2]).toMatch(/^Das grösste Update: «Zz newest update»\.$/);
  });
  it('a week without a place leaves that sentence out', () => {
    const w = weeks([e('0.1.0', '2026-12-03', 'Only')])[0];
    expect(sentences(w, { t, tn, day })).toHaveLength(2);
  });
});

describe('docs/geschichte.md', () => {
  const tr = germanOf(DE, []);
  const ws = weeks(NEWS).map((w) => ({ ...w, sentencesOf: (o) => sentences(w, o) }));
  it('one section per finished week since the first Monday, oldest first', () => {
    const b = block(ws, tr, '2026-12-02');
    expect(b.startsWith(START) && b.endsWith(END)).toBe(true);
    expect(b).not.toMatch(/KW 49/); // the running week
    expect(b.match(/^### KW \d+/gm)).toEqual(['### KW 47', '### KW 48']);
    expect(FROM_MONDAY).toBe('2026-10-26');
    expect(block(weeks([e('0.1.0', '2026-10-20', 'Old', [line('a', '#/')])]).map((w) => ({ ...w, sentencesOf: (o) => sentences(w, o) })), tr, '2026-12-02')).not.toMatch(/### KW/); // before the first Monday: nothing
  });
  it('the block replaces what stands between the marks and is the same when run twice', () => {
    const old = `# T\n\nintro\n\n${START}\nold\n${END}\n\n## Was wir dabei gelernt haben\n`;
    const once = insert(old, `${START}\nnew\n${END}`);
    expect(once).toContain('new');
    expect(once).not.toContain('old');
    expect(insert(once, `${START}\nnew\n${END}`)).toBe(once);
  });
  it('the first time it opens its own section before «Was wir dabei gelernt haben»', () => {
    const out = insert('# T\n\n## Was wir dabei gelernt haben\n\n- x\n', `${START}\nb\n${END}`);
    expect(out.indexOf('## Woche für Woche')).toBeLessThan(out.indexOf('## Was wir dabei gelernt haben'));
    expect(out).toContain(`${START}\nb\n${END}`);
  });
});
