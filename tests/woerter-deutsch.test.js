// Bereich: Sprache, Wissen und Neuigkeiten
// Täglicher Test 12.12.2026: «Download» steht nicht mehr auf Deutsch-Seiten (Diktat-Hinweis), und die englischen Menünamen von TrainingPeaks stehen in «», damit klar ist, dass es Namen sind.
import { describe, it, expect } from 'vitest';
import DE from '../src/lib/i18n/de/index.js';

describe('deutsche Wörter statt Download und Settings', () => {
  it('the dictation note says «Herunterladen», not «Download»', () => {
    const de = DE['Fast, no download. Needs internet; the sound goes to Google.'];
    expect(de).toContain('Herunterladen');
    expect(de).not.toMatch(/\bDownload\b/);
  });
  it('the TrainingPeaks menu names are in quotes and say that they are names', () => {
    const steps = DE['Open Settings, then Account, then the tab Calendar.'];
    expect(steps).toContain('«Settings»');
    expect(steps).toMatch(/so heissen die Punkte bei TrainingPeaks/);
    const hb = DE['In TrainingPeaks on a computer: Settings › Account › Calendar, copy the address of the calendar subscription.'];
    expect(hb).toContain('«Settings»');
  });
});
