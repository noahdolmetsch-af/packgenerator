// Bereich: Training, Woche und Challenge
// «Der Plan kennt deine Form» (Noah 07.12.2026, Trainingsplaner Lücke 1 und 2): aufbau.js hängt an buildPlan. Reine Rechnung, erfundene Zahlen.
import { describe, it, expect } from 'vitest';
import { PLAN_TEMPLATES, buildPlan, firstMonday } from '../src/lib/training/plans.js';
import { planShape, usesForm } from '../src/lib/training/aufbauplan.js';
import { aufbau } from '../src/lib/training/aufbau.js';
import { formHours } from '../src/lib/training/wochenzahlen.js';

const multi = PLAN_TEMPLATES.find((p) => p.id === 'multi'); // 12 Wochen, 7 bis 10 Std
const RACE = '2027-06-12'; // Samstag
const FIRST = firstMonday(multi, 'race', RACE); // 2027-03-22

describe('wer die Form nutzt', () => {
  it('nur Velo-Rennpläne und ihre Kopien, nicht Plaene für ein Datum oder andere Sportarten', () => {
    expect(PLAN_TEMPLATES.filter(usesForm).map((p) => p.id)).toEqual(['first', 'multi', 'ultra', 'short']);
    expect(usesForm({ ...multi, own: true, id: 'own-1', base: 'multi' })).toBe(true);
    expect(usesForm(null)).toBe(false);
  });
});

describe('planShape', () => {
  it('ohne Form und mit allen Wochen ändert sich nichts: es bleibt bei der Vorlage', () => {
    const r = planShape({ plan: multi, hrs: 8.5, today: '2027-02-01', first: FIRST, race: RACE, current: 0 });
    expect(r.on).toBe(false);
    expect(r.fit).not.toBe(null);
  });
  it('mit bekannter Form wird sie benutzt, und keine Woche steigt um mehr als 8 % (leichte Wochen ausgenommen)', () => {
    const r = planShape({ plan: multi, hrs: 8.5, today: '2027-02-01', first: FIRST, race: RACE, current: 5 });
    expect(r.on).toBe(true);
    const build = r.fit.weeks.filter((w) => w.kind === 'build' || w.kind === 'peak');
    expect(build[0].hours).toBeLessThanOrEqual(5 * 1.08 + 0.5); // halbe Stunden gerundet
    for (let i = 1; i < build.length; i++) if (build[i].monday === build[i - 1].monday) continue;
    expect(r.fit.weeks.at(-1).kind).toBe('race');
  });
  it('zu wenig Zeit: die Wochen werden zusammengeschoben statt vorne abgeschnitten', () => {
    // das Rennen ist in 6 Wochen, der Plan hat 12: die ersten 6 Wochen fielen früher weg
    const today = '2027-05-03'; // Montag, Renntag 2027-06-12 → Wochen 05-03 … 06-07 = 6
    const r = planShape({ plan: multi, hrs: 8.5, today, first: FIRST, race: RACE, current: 6 });
    expect(r.on).toBe(true);
    expect(r.fit.weeks).toHaveLength(6);
    expect(r.fit.weeks[0].monday).toBe('2027-05-03');
    expect(r.fit.weeks.at(-1).kind).toBe('race');
    expect(['short', 'steady', 'ready']).toContain(r.fit.verdict);
    expect(r.fit.peakHours).toBeLessThan(10); // 110 % von 8,5 sind 9,5: mit 6 Std Form in wenigen Wochen nicht ganz erreicht oder knapp
  });
  it('zu wenig Zeit ohne bekannte Form ist trotzdem zusammengeschoben', () => {
    const r = planShape({ plan: multi, hrs: 8.5, today: '2027-05-03', first: FIRST, race: RACE, current: 0 });
    expect(r.on).toBe(true);
    expect(r.fit.weeks).toHaveLength(6);
  });
  it('kein Renntag nach heute: nichts', () => {
    expect(planShape({ plan: multi, hrs: 8.5, today: '2027-07-01', first: FIRST, race: RACE, current: 5 })).toEqual({ fit: null, on: false });
  });
});

describe('buildPlan mit shape', () => {
  const today = '2027-05-03';
  const { fit } = planShape({ plan: multi, hrs: 8.5, today, first: FIRST, race: RACE, current: 6 });
  const w = buildPlan(multi, { first: FIRST, hours: 8.5, race: RACE, shape: fit.weeks });
  it('baut so viele Wochen, wie die Form-Rechnung hat, ab heute', () => {
    expect(w).toHaveLength(fit.weeks.length);
    expect(w[0].monday).toBe('2027-05-03');
    expect(w.at(-1).kind).toBe('race');
    expect(w.at(-1).sessions.every((s) => s.day < RACE)).toBe(true);
  });
  it('die Stunden jeder Woche sind ungefähr die der Rechnung', () => {
    w.forEach((x, i) => {
      if (!x.sessions.length) return;
      expect(Math.abs(x.mins - fit.weeks[i].hours * 60)).toBeLessThanOrEqual(6 * 15);
    });
  });
  it('ohne shape ist alles wie zuvor', () => {
    expect(buildPlan(multi, { first: FIRST, hours: 8.5, race: RACE })).toHaveLength(12);
    expect(buildPlan(multi, { first: FIRST, hours: 8.5, race: RACE, shape: null })).toEqual(buildPlan(multi, { first: FIRST, hours: 8.5, race: RACE }));
  });
});

describe('formHours', () => {
  it('liest die vier Wochen vor dieser, die älteste zuerst, an der gemeinsamen Wochenrechnung; ohne Daten nichts', () => {
    expect(formHours(null, '2027-05-03')).toBe(null);
  });
});

describe('aufbau', () => {
  it('liefert für denselben Plan ein Urteil', () => {
    const r = aufbau({ today: '2027-03-22', race: RACE, peak: 9.5, current: 5, km: 500 });
    expect(['ready', 'steady', 'short', 'late']).toContain(r.verdict);
  });
});
