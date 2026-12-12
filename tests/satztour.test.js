// Bereich: Suche und Finden
// «Packliste aus einem Satz» (Noah 10.12.2026): ein freier Satz wird ein Plan fuer «Neue Tour».
import { describe, it, expect } from 'vitest';
import { daysIn, areaIn, rainIn, placeIn, startIn, tourOf, detailsOf } from '../src/lib/suche/satztour.js';
import { actionOf } from '../src/lib/suche/act.js';
import { planHref, planFromHash } from '../src/lib/suche/say.js';
import { cleanPlan } from '../src/lib/assistent/plan.js';

const TODAY = '2026-10-21'; // a Wednesday

describe('the parts of a sentence', () => {
  it('days', () => {
    expect(daysIn('3 Tage Bikepacking')).toBe(3);
    expect(daysIn('drei Tage Jura')).toBe(3);
    expect(daysIn('ein dreitägiger Ausflug')).toBe(3);
    expect(daysIn('dreitägige Tour')).toBe(3);
    expect(daysIn('Wochenende im Jura')).toBe(2);
    expect(daysIn('eine Tagestour')).toBe(1);
    expect(daysIn('Gewicht 72')).toBeNull();
  });
  it('kind of trip', () => {
    expect(areaIn('3 Tage Bikepacking')).toBe('bikepacking');
    expect(areaIn('Gravel im Tessin')).toBe('bikepacking');
    expect(areaIn('Skitour Wildhorn')).toBe('ski');
    expect(areaIn('2 Tage wandern')).toBe('hiking');
    expect(areaIn('Kette ölen')).toBeNull();
  });
  it('rain', () => {
    expect(rainIn('Regen angesagt')).toBe('rain');
    expect(rainIn('es regnet')).toBe('rain');
    expect(rainIn('kein Regen')).toBe('none');
    expect(rainIn('trocken')).toBe('none');
    expect(rainIn('schönes Wetter')).toBeNull();
  });
  it('place', () => {
    expect(placeIn('3 Tage Bikepacking im Engadin, Regen')).toBe('Engadin');
    expect(placeIn('Tour nach Chur')).toBe('Chur');
    expect(placeIn('Tour ins Berner Oberland')).toBe('Berner Oberland');
    expect(placeIn('2 Tage Gravel in Regen')).toBe('');
    expect(placeIn('3 Tage Bikepacking')).toBe('');
  });
  it('start', () => {
    expect(startIn('3 Tage Gravel ab Freitag', TODAY)).toBe('2026-10-23');
    expect(startIn('Wandern am Samstag', TODAY)).toBe('2026-10-24');
    expect(startIn('Gravel morgen', TODAY)).toBe('2026-10-22');
    expect(startIn('Gravel', TODAY)).toBeNull();
  });
});

describe('a whole sentence', () => {
  it('the sentence of the idea', () => {
    expect(tourOf('3 Tage Bikepacking im Engadin, Regen angesagt', TODAY)).toEqual({ kind: 'plan', days: 3, title: 'Engadin', start: null, area: 'bikepacking', rain: 'rain' });
  });
  it('dry and a start day', () => {
    expect(tourOf('Zwei Tage wandern im Jura ab Samstag, kein Regen', TODAY)).toEqual({ kind: 'plan', days: 2, title: 'Jura', start: '2026-10-24', area: 'hiking', rain: 'none' });
  });
  it('needs both the length and the kind of trip', () => {
    expect(tourOf('3 Tage Ferien', TODAY)).toBeNull();
    expect(tourOf('Bikepacking ist schön', TODAY)).toBeNull();
    expect(tourOf('Gewicht 72', TODAY)).toBeNull();
  });
  it('the search reads it as a plan that writes nothing; older commands stay as they were', () => {
    const a = actionOf('3 Tage Bikepacking im Engadin, Regen angesagt', { today: TODAY });
    expect(a).toMatchObject({ kind: 'plan', days: 3, area: 'bikepacking', rain: 'rain', writes: false });
    expect(actionOf('Plane mir 3 Tage Jura', { today: TODAY })).toEqual({ kind: 'plan', days: 3, title: 'Jura', start: null, writes: false });
    expect(actionOf('Plane mir 2 Tage Skitour im Wallis', { today: TODAY })).toMatchObject({ kind: 'plan', days: 2, area: 'ski' });
    expect(actionOf('Gewicht 72', { today: TODAY })).toMatchObject({ kind: 'value' });
  });
  it('details of a «Plane mir» sentence', () => {
    expect(detailsOf('Plane mir 3 Tage Jura')).toEqual({});
    expect(detailsOf('Plane Gravel mit Regen')).toEqual({ area: 'bikepacking', rain: 'rain' });
  });
});

describe('the address and the plan', () => {
  it('carries the kind and the rain to «Hilf mir planen» and back', () => {
    const href = planHref({ days: 3, title: 'Engadin', start: null, area: 'bikepacking', rain: 'rain' });
    expect(href).toBe('#/assistent/plan?days=3&title=Engadin&area=bikepacking&rain=rain');
    expect(planFromHash(href)).toEqual({ days: 3, title: 'Engadin', area: 'bikepacking', rain: 'rain' });
    expect(planFromHash('#/assistent/plan?area=%3Cscript%3E&rain=x')).toEqual({});
  });
  it('the plan keeps the rain only when it was said', () => {
    expect(cleanPlan({ days: 3, area: 'bikepacking', rain: 'rain' }, { today: TODAY })).toMatchObject({ rain: 'rain' });
    expect(cleanPlan({ days: 3, area: 'bikepacking', rain: 'none' }, { today: TODAY }).rain).toBeUndefined();
  });
});
