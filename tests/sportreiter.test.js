// Bereich: Training, Woche und Challenge
// «Eine Seite pro Sportart» (Noah «2b» 13.12.2026, Navigationstest Vorschlag 2): the tab row of one activity leads to four real pages.
import { describe, it, expect } from 'vitest';
import { sportTabs, SPORT_TABS } from '../src/lib/flow/sportreiter.js';
import { isUnknown } from '../src/lib/nav.js';
import DE from '../src/lib/i18n/de/index.js';

describe('sportTabs', () => {
  it('names four pages in the order Erfassen, Verlauf, Jahr, Rückblick', () => {
    const tabs = sportTabs('run');
    expect(tabs.map((x) => x.key)).toEqual(SPORT_TABS);
    expect(tabs.map((x) => x.href)).toEqual(['#/flow/act/run', '#/flow/sport/act%3Arun', '#/auswerten/sportjahr/run', '#/flow/act/run/rueckblick']);
  });
  it('meditation has no page with blocks, an empty id gives nothing', () => {
    expect(sportTabs('meditation', { med: true }).map((x) => x.key)).toEqual(['erfassen', 'jahr', 'rueckblick']);
    expect(sportTabs('')).toEqual([]);
  });
  it('an id with odd letters stays one part of the address', () => {
    expect(sportTabs('act-x y').map((x) => x.href)[0]).toBe('#/flow/act/act-x%20y');
  });
  it('every tab is a page of the app and has a German name', () => {
    for (const x of sportTabs('run')) {
      expect(isUnknown(x.href), x.href).toBe(false);
      expect(DE[x.label], x.label).toBeTruthy();
    }
  });
});
