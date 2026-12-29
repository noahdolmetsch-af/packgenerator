// Bereich: Training, Woche und Challenge
// Widersprüche-Jagd 27.12.2026 (Noah «2b»): der Kopf von Woche zählt einen Velo-Vorschlag als «Velo-Arbeit offen»; das Wochen-Abschluss sagte
// «keine offene Velo-Arbeit». Jetzt nennt es die nicht eingeplanten Velo-Arbeiten (`ideas`), eigene Einträge bleiben in `move`.
import { describe, it, expect } from 'vitest';
import { weekClose } from '../src/lib/woche/abschluss.js';

const days = [{ day: '2026-12-21', entries: [{ id: 'a', kind: 'sport', done: true }] }];

describe('weekClose: nicht eingeplante Velo-Arbeit', () => {
  it('trägt die Zahl der Vorschläge mit, ohne sie zu verschieben', () => {
    const c = weekClose(days, '2026-12-21', '2026-12-27', 0, 2);
    expect(c.ideas).toBe(2);
    expect(c.move).toEqual([]);
  });
  it('ohne Vorschläge ist es 0', () => {
    expect(weekClose(days, '2026-12-21', '2026-12-27').ideas).toBe(0);
  });
});
