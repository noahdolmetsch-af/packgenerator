// Bereich: Sprache, Wissen und Neuigkeiten
// «Vorher/Nachher-Bild bei jedem sichtbaren Update» (Noah 30.11.2026 «3a»): a PR that adds a news file with a line at an exact place
// brings its pictures (`npm run news:bilder`) or names the reason in the file (`ohneBild`). The rule itself is pure and tested below;
// the last test reads the news files the checked-out branch adds against main (nothing to check on main itself).
import { describe, it, expect } from 'vitest';
import { bildProblems, canHavePicture, lineHasPlace, addedNewsFiles, entryOfFile, picsOfName } from '../scripts/news-bild-pflicht.mjs';

const lit = { text: 'x', go: { href: '#/gear', steps: [{ sel: '[data-a]' }] } };

describe('which lines can have a picture', () => {
  it('only a line with steps and no «where» (an exact place)', () => {
    expect(lineHasPlace(lit)).toBe(true);
    expect(lineHasPlace({ text: 'x', go: null })).toBe(false);
    expect(lineHasPlace({ text: 'x', go: { href: '#/gear', where: 'at the top' } })).toBe(false);
    expect(lineHasPlace({ text: 'x', go: { href: '#/gear', steps: [] } })).toBe(false);
    expect(lineHasPlace({ text: 'x' })).toBe(false);
  });
  it('a news file can have a picture when one of its lines can (points or small)', () => {
    expect(canHavePicture({ points: [lit] })).toBe(true);
    expect(canHavePicture({ points: [{ text: 'x', go: null }], small: [lit] })).toBe(true);
    expect(canHavePicture({ points: [{ text: 'x', go: null }] })).toBe(false);
  });
});

describe('what a PR with a news file owes', () => {
  const entries = { a: { points: [lit] }, b: { points: [lit], ohneBild: 'the spot only lights on a phone with a watch' }, c: { points: [lit], ohneBild: 'n/a' }, d: { points: [{ text: 'x', go: null }] } };
  const none = () => [];
  it('a file with an exact place and no picture is missing one', () => {
    expect(bildProblems(['a'], (n) => entries[n], none)).toHaveLength(1);
  });
  it('a picture, a real reason, or no exact place are all fine', () => {
    expect(bildProblems(['a'], (n) => entries[n], () => [{ line: 1, vorher: true }])).toEqual([]);
    expect(bildProblems(['b'], (n) => entries[n], none)).toEqual([]);
    expect(bildProblems(['d'], (n) => entries[n], none)).toEqual([]);
  });
  it('a reason of a word or two does not count', () => {
    expect(bildProblems(['c'], (n) => entries[n], none)).toHaveLength(1);
  });
});

describe('addedNewsFiles', () => {
  it('lists the new news files against main, nothing else', () => {
    const calls = [];
    const run = (args) => {
      calls.push(args[0]);
      if (args[0] === 'rev-parse') return 'abc';
      if (args[0] === 'merge-base') return 'abc\n';
      return 'src/lib/news/neu-eins.js\nsrc/lib/news/index.gen.js\nsrc/lib/news/README.md\nsrc/lib/news/zwei.js\n';
    };
    expect(addedNewsFiles(run)).toEqual(['neu-eins', 'zwei']);
  });
  it('without main to compare with it says null instead of failing', () => {
    expect(
      addedNewsFiles(() => {
        throw new Error('no main');
      }),
    ).toBeNull();
  });
});

describe('this branch', () => {
  it('every news file it adds has its pictures or says why not', () => {
    const files = addedNewsFiles();
    if (!files) return; // no main to compare with (a shallow checkout): the full history runs in the pull request check
    expect(bildProblems(files, entryOfFile, picsOfName)).toEqual([]);
  });
});
