// Bereich: Sprache, Wissen und Neuigkeiten
// «Update-Fenster» (Noah 30.11.2026 «1b 2b 3a 4a 5a»): when the window after an update opens, what it shows, when it waits.
import { describe, it, expect } from 'vitest';
import { windowNews, laterOn, windowDue, SHOWN, LATER_MS, busy } from '../src/lib/know/neufenster.js';

const e = (v, title = `T${v}`) => ({ version: v, title });

describe('the news in the window', () => {
  it('shows the three newest that have a title and counts the rest', () => {
    const list = [e('0.9.0'), e('0.8.0'), { version: '0.7.5' }, e('0.7.0'), e('0.6.0'), { version: '0.5.0' }];
    const { shown, more } = windowNews(list);
    expect(SHOWN).toBe(3);
    expect(shown.map((x) => x.version)).toEqual(['0.9.0', '0.8.0', '0.7.0']);
    expect(more).toBe(3);
  });
  it('is empty without news and never fails', () => {
    expect(windowNews([])).toEqual({ shown: [], more: 0 });
    expect(windowNews(undefined)).toEqual({ shown: [], more: 0 });
  });
});

describe('«Later» and «Done»', () => {
  const now = Date.parse('2026-11-30T12:00:00Z');
  const update = { v: '0.9.0', from: '0.8.0', at: '2026-11-30' };
  it('«Later» holds for an hour and then lets the window come', () => {
    const until = new Date(now + LATER_MS).toISOString();
    expect(laterOn(until, now)).toBe(true);
    expect(laterOn(until, now + LATER_MS)).toBe(false);
    expect(laterOn(null, now)).toBe(false);
    expect(laterOn('nonsense', now)).toBe(false);
  });
  it('opens for a stored update of this version that is not closed', () => {
    expect(windowDue({ update, mute: null, current: '0.9.0', today: '2026-11-30', now })).toBe(true);
  });
  it('stays shut after «Done» (the mute), for an older update, after 7 days and while postponed', () => {
    expect(windowDue({ update, mute: '0.9.0', current: '0.9.0', today: '2026-11-30', now })).toBe(false);
    expect(windowDue({ update, mute: null, current: '0.10.0', today: '2026-11-30', now })).toBe(false);
    expect(windowDue({ update, mute: null, current: '0.9.0', today: '2026-12-07', now })).toBe(false);
    expect(windowDue({ update, mute: null, current: '0.9.0', today: '2026-11-30', later: new Date(now + 1000).toISOString(), now })).toBe(false);
    expect(windowDue({ update: null, mute: null, current: '0.9.0', today: '2026-11-30', now })).toBe(false);
  });
  it('the next version brings the window again after «Done» of the one before', () => {
    const next = { v: '0.10.0', from: '0.9.0', at: '2026-11-30' };
    expect(windowDue({ update: next, mute: '0.9.0', current: '0.10.0', today: '2026-11-30', now })).toBe(true);
  });
});

describe('the person is busy', () => {
  const doc = (over = {}) => ({ hidden: false, activeElement: { tagName: 'BODY' }, querySelector: () => null, ...over });
  it('waits for a hidden page, a hold, an open window, a tour and a field with the cursor', () => {
    expect(busy(doc())).toBe(false);
    expect(busy(doc({ hidden: true }))).toBe(true);
    expect(busy(doc(), () => true)).toBe(true);
    expect(busy(doc({ querySelector: () => ({}) }))).toBe(true);
    expect(busy(doc({ activeElement: { tagName: 'INPUT' } }))).toBe(true);
    expect(busy(doc({ activeElement: { tagName: 'DIV', isContentEditable: true } }))).toBe(true);
  });
});
