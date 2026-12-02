// Bereich: Sprache, Wissen und Neuigkeiten
// «Das hat sich hier geändert» (Noah «1a 2a 3a 4a 5a» 30.11.2026, Frage 5a): which updates touch the page of the «?» window.
import { describe, it, expect } from 'vitest';
import { leadsHere, linksOf, changedHere, SHOWN } from '../src/lib/know/hiergeaendert.js';

const e = (version, links, extra = {}) => ({ version, title: `Titel ${version}`, points: links.map((h) => ({ text: `Zeile ${h}`, go: h === null ? null : { href: h, where: 'irgendwo' } })), ...extra });

describe('leadsHere', () => {
  it('matches the same page, and the same path when the page has no tab of its own', () => {
    expect(leadsHere('#/bikes', '#/bikes')).toBe(true);
    expect(leadsHere('#/bikes?tab=care', '#/bikes')).toBe(true);
    expect(leadsHere('#/bikes?tab=care&view=wear', '#/bikes?tab=care&view=wear')).toBe(true);
    expect(leadsHere('#/', '#/')).toBe(true);
  });
  it('does not match another page, another tab of a page that has its tab, or no address', () => {
    expect(leadsHere('#/gear', '#/bikes')).toBe(false);
    expect(leadsHere('#/bikes?tab=shop', '#/bikes?tab=care')).toBe(false);
    expect(leadsHere('#/me/news', '#/me')).toBe(false);
    expect(leadsHere(null, '#/bikes')).toBe(false);
    expect(leadsHere('https://example.com', '#/bikes')).toBe(false);
  });
});

describe('changedHere', () => {
  const list = [e('0.9.0', ['#/gear']), e('0.8.0', ['#/bikes']), e('0.7.0', ['#/bikes', '#/gear'], { hidden: true }), e('0.6.0', ['#/bikes?tab=care']), e('0.5.0', [null]), e('0.4.0', ['#/bikes']), e('0.3.0', ['#/bikes']), { ...e('0.2.0', ['#/bikes']), title: '' }];
  it('lists the newest updates that lead to the page, newest first, at most three, without hidden or untitled ones', () => {
    expect(changedHere(list, '#/bikes').map((x) => x.version)).toEqual(['0.8.0', '0.6.0', '0.4.0']);
    expect(SHOWN).toBe(3);
  });
  it('says nothing for a page no update leads to', () => {
    expect(changedHere(list, '#/me/privacy')).toEqual([]);
    expect(changedHere(null, '#/bikes')).toEqual([]);
  });
  it('reads the links of the main points and the small things', () => {
    expect(linksOf({ points: [{ text: 'a', go: { href: '#/gear' } }], small: [{ text: 'b', go: { href: '#/bikes' } }] })).toEqual(['#/gear', '#/bikes']);
  });
});
