// Bereich: Suche und Finden
// «Das genaue Wort zuerst» (Noah «1a» 09.12.2026, Navigations-Test): unter den Seiten steht die, die so heisst wie das Suchwort, vorn;
// danach die, die früher so hiess; dann Namen, die damit beginnen; dann die, die es nur enthalten.
import { describe, it, expect } from 'vitest';
import { searchAll } from '../src/lib/search.js';
import { PAGE_ROWS } from '../src/lib/nav/menu.js';

const pagesOf = (q) => (searchAll(q, { full: 'page' }).find((g) => g.kind === 'page')?.rows ?? []).map((r) => r.title);

describe('pages: the name that equals the word comes first', () => {
  const titles = [...new Set(PAGE_ROWS.map((p) => p.title))].filter((x) => x.length >= 4 && !x.includes('|'));
  it('searching the name of a page puts a page with exactly that name first', () => {
    expect(titles.length).toBeGreaterThan(10);
    for (const title of titles) {
      const rows = pagesOf(title);
      expect(rows[0]?.toLowerCase(), `${title}: ${rows.join(' | ')}`).toBe(title.toLowerCase());
    }
  });
  it('an old name leads to the page that carries it: «Plan anpassen» finds the weekly plan first', () => {
    const rows = pagesOf('Plan anpassen');
    expect(rows[0], rows.join(' | ')).toBe('Weekly plan');
  });
  it('names that start with the word come before pages that only mention it', () => {
    const rows = pagesOf('Training');
    const starts = rows.map((x) => x.toLowerCase().startsWith('training'));
    const firstOther = starts.indexOf(false);
    if (firstOther >= 0) expect(starts.slice(firstOther).some(Boolean), rows.join(' | ')).toBe(false);
  });
});
