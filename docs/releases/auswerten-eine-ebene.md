# Auswerten › Analyse: eine Ebene

Auftrag: Noah «Ja, eine Ebene» 06.12.2026 (Entscheid-Karte im Thread «Design-Potenzial der App aufzeigen», Bereich 5). Ein Thema, ein PR.

## Was ist neu
- Auf Analyse stehen nicht mehr zwei gleich aussehende Chip-Reihen übereinander. Die Reihe der Schwesterseiten (Verlauf, Form und Erholung, Körperwerte …) über dem Titel ist weg; ein stiller Link «‹ Verlauf» über dem Titel führt zu ihnen zurück.
- Die sechs Teile (Übersicht, Eigenes Diagramm, Vergleiche, Rekorde und Serien, Velos, Alle Werte) stehen gleich unter dem Titel; die Karte «Daten aus / Zeitraum» folgt darunter, weil sie zum gewählten Teil gehört.

## Was fällt weg oder rutscht tiefer
- Die Schwesterchips auf der Analyse: weg (Verlauf erreichst du über den Link, die Seitenleiste am Computer, den Reiter «Verlauf» am Handy und «Mehr in Auswerten»).
- Die Karte «Daten aus / Zeitraum» rutscht unter die Teile.

## Selbst entschieden
- Die Unterseiten einer Kennzahl (`#/auswerten/analyse/<Wert>`) behalten die Schwesterchips.
- Der Rückweg heisst «Verlauf» (wie der Reiter), nicht «Zurück», weil er immer dorthin führt.

## Entscheide (eigene Datei `docs/decisions/auswerten-eine-ebene.md`)
- 06.12.2026: eine Ebene auf Analyse (Noah, Entscheid-Karte).

## Stand im Plan (roadmap.md / vorhaben.md)
- Keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Analyse öffnen: über dem Titel nur «Verlauf», darunter die sechs Teile.
2. «Verlauf» antippen: die Seite Verlauf mit ihrer Reihe öffnet sich.
3. Einen Teil antippen: er öffnet sich sofort.
