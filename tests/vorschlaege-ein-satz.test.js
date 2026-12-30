// Bereich: Touren
import { describe, it, expect } from 'vitest';
import { sentenceParts } from '../src/lib/vorschlaege/ein-satz.js';

describe('the one sentence of a tour', () => {
  it('names the kind of tour from the fitness level', () => {
    expect(sentenceParts({ cond: 'difficult' }).kind).toBe('hard');
    expect(sentenceParts({ cond: 'medium' }).kind).toBe('medium');
    expect(sentenceParts({ cond: 'easy' }).kind).toBe('easy');
    expect(sentenceParts({}).kind).toBe(null);
  });
  it('picks the one thing that speaks against the tour, snow before weather before time', () => {
    const rows = [{ k: 'time', tone: 'warn' }, { k: 'weather', tone: 'warn', level: 'bad' }, { k: 'snow', tone: 'warn', state: 'likely' }];
    expect(sentenceParts({ rows }).concern).toEqual({ k: 'snow', state: 'likely', level: null });
    expect(sentenceParts({ rows: rows.slice(0, 2) }).concern.k).toBe('weather');
    expect(sentenceParts({ rows: rows.slice(0, 1) }).concern.k).toBe('time');
  });
  it('ignores lines that are fine, and says «fits» only when nothing speaks against it', () => {
    const ok = [{ k: 'snow', tone: 'ok' }, { k: 'weather', tone: 'ok' }];
    expect(sentenceParts({ rows: ok, verdict: 'fits' })).toMatchObject({ concern: null, fits: true });
    expect(sentenceParts({ rows: ok, verdict: 'big' }).fits).toBe(false);
    expect(sentenceParts({ rows: [{ k: 'free', tone: 'warn' }], verdict: 'fits' }).fits).toBe(false);
  });
});
