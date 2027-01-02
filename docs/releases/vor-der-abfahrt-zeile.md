# Die Tour-Seite führt zu «Vor der Abfahrt»

Auftrag: Noah «1-5a» 02.01.2027 (Thread «Optimalen Ablauf der Tourenplanung skizzieren»)

## Was ist neu
- Im Tour-Stand (die geschlossene Zeile «Schritt n von 4» auf der Tour-Seite) steht unter «Vorbereiten» eine ruhige Zeile «Vor der Abfahrt». Sie öffnet das Blatt für den Tourtag (`#/ride/abfahrt`) mit dieser Tour.
- Die Zeile erscheint bei geplanten Velotouren mit Starttag. Bis zwei Tage vor dem Start sagt sie «Ab den Packtagen», danach «Ein Blatt: Route, Tickets, Notfallnummern».
- Technik: `src/lib/tourpfad/stand.js` (Zeile `abfahrt`, ein Hinweis: zählt nicht und ist nie der Hauptknopf), Wörter `saetze.js`, Test `tests/tourstand.test.js`.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Die Zeile ist ein Hinweis (zählt nicht bei «n von m» und wird nie «Als Nächstes»), weil das Blatt keinen eigenen Zustand zum Abschliessen hat.
- Die fünf Zeilen aus der ersten Skizze werden nicht neu gebaut: Der Tour-Stand mit vier Phasen, ✓ oder «offen» und dem Hauptknopf gibt es schon (Noah 27.12.2026, `docs/decisions/tour-eine-ansicht.md`).
- Skitouren bekommen die Zeile nicht; sie haben ihren eigenen Weg (Rucksack-Check, Start-Check).
- Selbst geprüft: Die Seite erklärt sich weiter selbst, nichts steht über dem Inhalt (die Zeile liegt in der geschlossenen Zeile), und nichts wird schlechter.

## Entscheide (eigene Datei `docs/decisions/tourenplanung-ablauf.md`)
- 02.01.2027: Ablauf der Tourenplanung in fünf Stationen, Noah «1-5a».

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts Neues im Plan.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine geplante Velotour mit Starttag öffnen und «Schritt n von 4» antippen.
2. Unter «Vorbereiten» «Vor der Abfahrt» antippen: Das Blatt öffnet sich mit dieser Tour.
