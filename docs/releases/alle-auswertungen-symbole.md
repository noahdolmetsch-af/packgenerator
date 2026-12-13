# Symbole in «Alle Auswertungen»

PR folgt · 13.12.2026 · Auftrag: Noah «1-5a» (13.12.2026), Idee 2, Thread «App stylisher machen mit Symbolen»

## Was ist neu
- Auf Auswerten hat die Karte «Alle Auswertungen» (die geschlossene Zeile, die man antippt) vor jedem der 19 Einstiege ein 16-px-Symbol in der Farbe von Auswerten, zum Beispiel ein Herz für Puls, ein Tacho für Leistung, eine Waage für Gewicht, einen Schraubenschlüssel für Verschleiss.
- Neue Zuordnung `src/lib/auswerten/alle-symbole.js`; sonst ändert sich nichts.

## Was fällt weg oder rutscht tiefer
- Nichts. Die Einstiege werden um ein Symbol breiter; Zeilenumbrüche können sich auf dem Handy leicht verschieben.

## Selbst entschieden
- Selbsterklärend-Prüfung: Das Symbol hilft beim Finden, der Name bleibt daneben; nichts neu über dem Inhalt, nichts überladen (ein Symbol je Einstieg), nichts schlechter (Tap-Fläche 44 px bleibt).
- Zuordnung nach Id, nicht nach Text, damit Umbenennen und Übersetzen nichts kaputt machen.

## Entscheide (eigene Datei `docs/decisions/alle-auswertungen-symbole.md`)
- 13.12.2026: Noah «1-5a», Frage 1a.

## Stand im Plan (roadmap.md / vorhaben.md)
- Dient der Auffindbarkeit; ändert keinen Plan.

## Prüfschritte (nach dem Merge)
1. Öffne Auswerten und tippe auf «Alle Auswertungen»: vor jedem Einstieg steht ein Symbol.
2. Tippe einen Einstieg an (zum Beispiel Meditations-Protokoll): er öffnet sich wie vorher.
