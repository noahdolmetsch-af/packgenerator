// Bereich: Sprache, Wissen und Neuigkeiten
// «Warum» pro Update (Noah «1a 2a 3a 4a 5a» 30.11.2026, Frage 2a): scripts/news.mjs reads from the files of an update why it was built
// and what Noah decided (docs/releases/<name>.md: the line «Auftrag», docs/decisions/<name>.md: the first point).
import { describe, it, expect } from 'vitest';
import { parseWarum, warumOfAll } from '../scripts/news.mjs';
import { NEWS_WARUM } from '../src/lib/news/warum.gen.js';
import { NEWS } from '../src/lib/news/index.gen.js';

const RELEASE = `# Ein Stern statt Pin

PR #1826 · 27.11.2026 · Auftrag: Noah «1-5a» und Freigabe der Karte (Thread «Lieblingsinhalte besser sichtbar machen»)

## Was ist neu
- etwas
`;
const DECISION = `# Favoriten

27.11.2026 · Auftrag: Noah «1-5a» (Thread «Lieblingsinhalte»)

- **Alle sechs Ideen** werden ein System: der \`Stern\`, ein Wort «Favorit».
- Zweiter Punkt.
`;

describe('parseWarum', () => {
  it('reads the order from the release line: day, who, thread', () => {
    expect(parseWarum(RELEASE)).toEqual({ d: '27.11.2026', a: 'Noah «1-5a» und Freigabe der Karte (Thread «Lieblingsinhalte besser sichtbar machen»)' });
  });
  it('takes the first point of the decision as the why, without marks, and the order of the decision first', () => {
    expect(parseWarum(RELEASE, DECISION)).toEqual({ d: '27.11.2026', a: 'Noah «1-5a» (Thread «Lieblingsinhalte»)', t: 'Alle sechs Ideen werden ein System: der Stern, ein Wort «Favorit».' });
  });
  it('says nothing when the files say nothing, and copes with a release that has no day', () => {
    expect(parseWarum('# Titel\n\nNichts.\n')).toBeNull();
    expect(parseWarum('# T\n\nPR #5 · Auftrag: Noah «a»\n')).toEqual({ a: 'Noah «a»' });
  });
  it('cuts a long text at a word with «…»', () => {
    const w = parseWarum('', `# T\n\n- ${'Wort '.repeat(100)}\n`);
    expect(w.t.length).toBeLessThanOrEqual(262);
    expect(w.t.endsWith('…')).toBe(true);
  });
});

describe('the files of the app', () => {
  it('reads nothing for a name without files', () => {
    expect(warumOfAll(['gibt-es-nicht.js'])).toEqual({});
  });
  it('has a Warum for almost every update, by the name of its news file', () => {
    const names = new Set(Object.keys(NEWS_WARUM));
    expect(names.size).toBeGreaterThan(900);
    const have = NEWS.filter((e) => names.has(e.id)).length;
    expect(have / NEWS.length, 'every new update brings a release file with its «Auftrag» line').toBeGreaterThan(0.9);
  });
});
