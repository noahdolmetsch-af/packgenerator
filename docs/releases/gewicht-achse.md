# Gewicht-Diagramm: Die Datumsmarken überlappen nicht mehr

PR folgt · 21.12.2026 · Auftrag: impeccable-Fund F-20 (21.12.2026), Noah «Freigeben» der Bilder am 21.12.2026

### Was ist neu
- **Unter dem Gewicht-Diagramm** liegen am Handy «23. Okt.» und die Monatsmarke «Nov» nicht mehr übereinander. Die Monatsmarke steht nur noch, wenn neben dem ersten und dem letzten Datum Platz ist (am Handy 22 % der Breite Abstand, am Computer wie bisher 12 %). Stelle: `dayLabels` in `src/pages/Weight.svelte`.

### Was fällt weg oder rutscht tiefer
- Am Handy fällt bei kurzer Spanne eine Monatsmarke weg, die auf dem ersten oder letzten Datum lag. Nichts rutscht tiefer; am Computer unverändert.

### Selbst entschieden
- Der Abstand ist ein fester Anteil der Breite (Handy 0,22), nicht gemessen, weil die Plot-Breite am Handy fast gleich bleibt und die Datumstexte kurz sind. Neuer Test `tests/e2e/gewicht-achse.spec.js` prüft Handy und Computer: kein Datumsfeld beginnt vor dem Ende des vorigen (rot auf dem alten Code, grün mit der Änderung).

### Entscheide (eigene Datei `docs/decisions/gewicht-achse.md`)
- 21.12.2026: Noah gibt die Bilder frei; Fund F-20 wird gebaut.

### Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

### Prüfschritte (nach dem Merge)
1. Am Handy Auswerten › Gewicht öffnen, die Karte «Gewicht über die Zeit» ansehen.
2. Die Datumszeile unter dem Diagramm: erstes Datum, letztes Datum und höchstens eine Monatsmarke, nichts liegt übereinander. Am Computer bleiben alle Monatsmarken.
