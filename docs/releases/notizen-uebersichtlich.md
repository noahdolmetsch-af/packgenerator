# Notizen übersichtlich

Auftrag: Noah «alle» (01.01.2027), Thread «Notizen-Seite mit impeccable testen», Paket 1 von 4 (UI-Punkte). Entscheid: `docs/decisions/notizen-uebersichtlich.md`.

## Was ist neu
- Am Handy: die Themen als eine Chip-Zeile gleich über der Liste (statt unter der ganzen Liste).
- Saubere Namen: kein «-.» und keine #Stichworte im Namen; das leere Titelfeld zeigt den automatischen Namen.
- Unter dem Namen einer Notiz steht die nächste Zeile (oder der erste offene Punkt).
- Notizfenster am Handy: ein Knopf «Zur Notiz hinzufügen» statt zehn Werkzeugen in vier Reihen.

## Was fällt weg oder rutscht tiefer
- Am Handy: der Abschnitt «Themen» in der Spalte unter der Liste (jetzt die Chip-Zeile oben).
- Am Handy im Notizfenster: die Werkzeuge zum Anfügen stehen hinter dem Knopf «Zur Notiz hinzufügen».

## Selbst entschieden
- Selbstprüfung (Regel 1): nichts Neues über dem Inhalt, die Liste erklärt sich besser (Vorschau), das Fenster ist kürzer; nichts schlechter.
- Ein selbst geschriebener Titel wird nie verändert, nur der automatische Name und neu gespeicherte erste Zeilen.
- Listenzeichen werden nur am Anfang der Zeile entfernt, nicht Ziffern («10. Mai» bleibt).

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- `docs/decisions/notizen-uebersichtlich.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge)
1. Am Handy Notizen: Themen-Chips über der Liste, «Velo» tippen filtert.
2. «#velo Kette ölen» mit zweiter Zeile speichern: Name «Kette ölen», zweite Zeile darunter.
3. Am Handy eine Notiz öffnen: «Zur Notiz hinzufügen» klappt die Werkzeuge auf.
