// «Weiter zu …» (thread «Navigation ohne Sackgassen»): every way on leads to a real page and has a German name; no page points at itself.
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { weiterOf, WEITER_ADDRESSES, WEITER_LABELS, WEITER_FAMILIES } from '../src/lib/nav/weiter.js';
import { isUnknown } from '../src/lib/nav.js';
import DE from '../src/lib/i18n/de/index.js';

describe('weiterOf', () => {
  it('gives at most three steps and never the page itself', () => {
    for (const a of WEITER_ADDRESSES) {
      const steps = weiterOf(a);
      expect(steps.length).toBeLessThanOrEqual(3);
      expect(steps.map((s) => s.href)).not.toContain(a);
    }
  });
  it('a page with enough ways, and Heute, get nothing', () => {
    expect(weiterOf('#/')).toEqual([]);
    expect(weiterOf('#/week')).toEqual([]);
  });
  it('an address with a query or a slash at the end is the same page', () => {
    expect(weiterOf('#/kurse/gold?x=1')).toEqual(weiterOf('#/kurse/gold'));
    expect(weiterOf('#/kurse/gold/')).toEqual(weiterOf('#/kurse/gold'));
  });
  it('every address is a page of the app (no «page not found»)', () => {
    for (const a of WEITER_ADDRESSES) expect(isUnknown(a), a).toBe(false);
  });
  it('every family of pages names ways that exist, and a family never matches its own hub page', () => {
    for (const f of WEITER_FAMILIES) expect(f.ok, f.pre).toBe(true);
    // Navigationstest 13.12.2026: the pages that had no way on get one
    expect(weiterOf('#/me/tools/calc').map((s) => s.href)).toEqual(['#/me/tools', '#/trips']);
    expect(weiterOf('#/me/tools/gears').map((s) => s.href)[0]).toBe('#/bikes?tab=rig');
    // Navigationstest 13.12.2026, Vorschlag 5: the old addresses of Ruhig und persönlich open the ONE page (rows), so they keep no line of their own, the same way on as the page itself
    expect(weiterOf('#/me/ruhig/zahlen').map((s) => s.href)).toEqual(['#/me/push', '#/me']);
    expect(weiterOf('#/me/ruhig').map((s) => s.href)).toEqual(['#/me/push', '#/me']);
    expect(weiterOf('#/flow/plans/ultra').map((s) => s.href)).toEqual(['#/flow/wochenplan', '#/flow/training']);
    expect(weiterOf('#/bikes?tab=shop&bike=x&visit=y').map((s) => s.href)).toEqual(['#/bikes?tab=care', '#/bikes']);
    expect(weiterOf('#/gear?view=wish').length).toBe(2);
    expect(weiterOf('#/flow/sport/act%3Atennis').map((s) => s.href)).toEqual(['#/auswerten/sportjahr', '#/flow/training']);
    // Sackgassen-Wächter 13.12.2026: the two long ski pages end with a way on
    expect(weiterOf('#/ski/check').map((s) => s.href)).toEqual(['#/trips']);
    expect(weiterOf('#/ski/start').map((s) => s.href)).toEqual(['#/ski', '#/trips']);
    // Meine Aktivitäten is long once its data is there and ended with no next step (the Wächter found it on main, 13.12.): it now ends with a way on
    expect(weiterOf('#/flow/sports').map((s) => s.href)).toEqual(['#/auswerten/sportjahr', '#/flow/training']);
    // the hubs themselves keep no line (they have their own ways)
    for (const hub of ['#/me/tools', '#/me/frei', '#/auswerten/sportjahr', '#/gear', '#/blocks', '#/timer', '#/bikes', '#/bikes?tab=care']) expect(weiterOf(hub), hub).toEqual([]);
  });
  it('every name has a German text', () => {
    for (const l of WEITER_LABELS) expect(DE[l], l).toBeTruthy();
    expect(DE['Continue to']).toBe('Weiter zu');
  });
});
