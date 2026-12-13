// Bereich: Wi gaht's und Fragen
import { describe, it, expect } from 'vitest';
import { scaleEnds, ENDS_FIRST_LOW } from '../src/lib/abfragen/skala.js';
import { QUESTION } from '../src/lib/abfragen.js';
import DE from '../src/lib/i18n/de/index.js';

describe('scaleEnds', () => {
  it('takes the two ends from the words of the question', () => {
    expect(scaleEnds('ziele.tempo', 'Wie viel willst du heute schaffen: Schneckenpost oder Expresszug?')).toEqual({ low: 'Schneckenpost', high: 'Expresszug' });
  });
  it('leaves quality questions and questions without ends alone', () => {
    expect(scaleEnds('erholung.schlaf', 'Wie gut hast du geschlafen: Murmeltier oder Zombie?')).toBeNull();
    expect(scaleEnds('ziele.plan', 'Wie klar ist dein Plan?')).toBeNull();
  });
  it('every listed question exists, is a scale and has two ends in German', () => {
    for (const id of ENDS_FIRST_LOW) {
      expect(QUESTION[id]?.form.kind).toBe('scale');
      expect(scaleEnds(id, DE[QUESTION[id].text] ?? QUESTION[id].text), id).not.toBeNull();
    }
  });
});
