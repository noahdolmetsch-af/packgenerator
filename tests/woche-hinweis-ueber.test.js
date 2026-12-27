// Bereich: Training, Woche und Challenge
// Widersprüche-Jagd 27.12.2026: der Hinweis «über dem Wochenplan» ('over') hatte keinen Text (leere Zeile mit Symbol auf Woche und Woche planen),
// weil sein Zweig in der Funktion der kleinen Zeile unter einem Eintrag stand, wo `h` nicht existiert.
import { describe, it, expect } from 'vitest';
import { hintText, subOf } from '../src/lib/woche/words.js';

describe('Wochen-Hinweise haben Text', () => {
  it('«over» sagt, wie viel mehr als der Wochenplan, und nennt die längste offene Einheit', () => {
    const line = hintText({ key: 'over', over: 90, goal: 600, mins: 75, title: 'Grundlage', kind: 'bike', day: '2026-12-23' });
    expect(line).toContain('1 h 30');
    expect(line).toContain('10 h');
    expect(line).toContain('1 h 15');
  });
  it('«over» ohne offene Einheit nennt nur die Zahlen', () => {
    const line = hintText({ key: 'over', over: 30, goal: 600 });
    expect(line).toContain('30 min');
    expect(line).not.toContain('longest');
  });
  it('jeder Hinweis der Wochen-Regeln hat Text', () => {
    for (const h of [{ key: 'twoHard', day: '2026-12-23' }, { key: 'noRest' }, { key: 'jump', usual: 400 }, { key: 'over', over: 60, goal: 300 }]) expect(hintText(h)).not.toBe('');
  });
  it('die kleine Zeile eines Eintrags wirft bei einem unbekannten Zusatz keinen Fehler', () => {
    expect(() => subOf({ sub: { ring: 1 } })).not.toThrow();
  });
});
