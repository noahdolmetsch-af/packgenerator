// Bereich: Ganze App
// «Hilfe und Inhalt zuerst» (Noah 01.12.2026 «1-5a», Paket 2, F5): the sentence under a title is short; the rest goes to the «?» window.
import { describe, it, expect } from 'vitest';
import { splitLead, LEAD_MAX } from '../src/lib/lead.js';

describe('splitLead', () => {
  it('keeps a short text whole', () => {
    expect(splitLead('Short. Two sentences.')).toEqual({ first: 'Short. Two sentences.', more: '' });
    expect(splitLead('')).toEqual({ first: '', more: '' });
    expect(splitLead(undefined)).toEqual({ first: '', more: '' });
  });
  it('cuts a long text after the last sentence that fits and keeps the rest', () => {
    const a = 'The first sentence is here and it says what the page is for.';
    const b = 'The second one adds a detail that still fits into the line under the title of the page.';
    const c = 'The third sentence explains how it works and goes on for quite some time, so it does not fit any more.';
    const r = splitLead(`${a} ${b} ${c}`);
    expect(r.first.length).toBeLessThanOrEqual(LEAD_MAX);
    expect(`${r.first} ${r.more}`).toBe(`${a} ${b} ${c}`);
    expect(r.first.endsWith('.')).toBe(true);
    expect(r.more.startsWith('The third')).toBe(true);
  });
  it('gives one long sentence whole to the window and shortens the line', () => {
    const long = `One sentence without a stop ${'that goes on and on '.repeat(12)}and ends`;
    const r = splitLead(long);
    expect(r.first.length).toBeLessThanOrEqual(LEAD_MAX);
    expect(r.first.endsWith('…')).toBe(true);
    expect(r.more).toBe(long);
  });
  it('never loses a word of a German text with « » and brackets', () => {
    const t = 'Alles, was du gesammelt hast, auf einer Seite. Sie zeigt nur, was da ist: kein Ziel, keine Zählung dessen, was fehlt. Jedes Regal änderst du dort, wo es wohnt (Touren, Velos, Material und so weiter).';
    const r = splitLead(t);
    expect(`${r.first} ${r.more}`.trim()).toBe(t);
  });
});
