# Haken-Verlauf öffnet sich nur für diesen Besuch (Reparatur F-16)

PR #(folgt) · 10.12.2026 · Auftrag: Koordinator, Fund F-16 des täglichen impeccable-Tests vom 10.12.2026 (Pull Request 2246)

## Was ist neu
- Der Link «Haken-Verlauf» nach dem Abhaken öffnet «Mehr dazu» und die Karte nur für diesen Besuch. Verlässt man die Seite, werden beide wieder so gesetzt, wie sie vorher waren (kein Eintrag bleibt zurück).
- Vorher blieb Wochenblick am Handy dauerhaft offen (2619 px statt 10844 px lang).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Reparatur ohne Bilder: es kommt nur der alte Zustand zurück. Der Sprung zum Haken-Verlauf bleibt wie er war.
- Die Chips der Sprungleiste behalten ihr Verhalten (sie öffnen weiter dauerhaft); nur der Link aus der Meldung ist «nur dieser Besuch».
- Prüfregel: Die Seite erklärt sich selbst, nichts ist überladen, nichts ist schlechter geworden.

## Entscheide (eigene Datei `docs/decisions/haken-verlauf-nur-besuch.md`)
- 10.12.2026: Ein Link, der eine Karte öffnet, merkt sich das nicht.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auf Heute abhaken, «Haken-Verlauf» antippen: die Karte ist offen.
2. Zurück auf Heute, dann Auswerten › Woche am Handy öffnen: «Mehr dazu» ist zu, die Seite ist kurz wie vorher.
