# Hören: ruhiger und kürzer

Auftrag: Noah «alle befunde lösen. 1a 2a 3a 4a 5a» (impeccable-Test von Hören, 29.12.2026, alle Reiter).

## Was ist neu
- **Podcasts** (F1): Suchfeld sofort sichtbar, Themen füllen sich nacheinander, am Handy zuerst nur die zwei offenen (rund 4 statt 29 Anfragen an Apple); ein zugeklapptes Thema wird beim Öffnen geholt, mit einem kleinen Ladebild in der Zeile.
- **Doppelte weg** (F2): Hörbücher zeigen unten nicht nochmals, was im Tour-Regal und in den Regalen steht; Radio zeigt unter «Alle Sender» nicht nochmals «Sender für dich», und «Radio X (AAC)» und «Radio X (MP3)» stehen einmal.
- **Handy-Zeilen** (F3): runder Play-Knopf rechts in der Zeile von Sender, Folge und Buch; Kapitel-Knopf klein und rund. Radio am Handy etwa 4200 statt 6060 px lang.
- **Übungen** (F7): zuerst die Übungen, «Klänge zum Einschlafen» danach.
- **Videos** (F9): «Meine Videos» oben, wenn welche da sind.
- **Player-Karte** (F6): Tempo, Lesezeichen, Schlaf-Timer (und Link) am Handy in einer Zeile.
- **Kleinigkeiten** (F4, F5, Polish): Suchfeld-Platzhalter kurz genug, «Suchen» in Videos nur bei Link hervorgehoben, «Video-Podcasts» eine Zeile, Chipzeilen wischen in einer Zeile, Untertitel «Sendung von …» weg, Zahl neben dem Thema fehlt, wenn sie nur das Suchwort wiederholt, Abstand bei «Mehr laden».

## Was fällt weg oder rutscht tiefer
- «Meine Videos» rutscht nach oben (nur wenn gefüllt); «Klänge zum Einschlafen» rutscht unter die Übungen.
- Der beschriftete Text «Anhören»/«Kapitel» in den Zeilen am Handy ist nur noch für Screenreader da (Knopf rund); die Hilfetexte (data-explain) bleiben.
- Wiederholte Einträge in Radio und Hörbüchern entfallen.

## Selbst entschieden
- F8 war kein Fehler (Bilder laden beim Scrollen), nichts geändert.
- Tippflächen unter 36 px (Noah hat sie am 24.11.2026 abgewählt) nicht angefasst.
- Fünf Hörbuch-Testdateien (`hoeren-buecher`, `-schlaf`, `-fuerdich`, `-weiterhoeren`) angepasst: Ihre erfundenen Büchereinträge standen auf dem Regal und in der Liste zugleich; das gibt es jetzt nicht mehr, darum bekommt jedes Buch nur einen Platz.
- Am Handy wird ein Thema auch dann geholt, wenn es nach dem ersten Laden nach oben rutscht (zum Beispiel das Thema der nächsten Tour).
- Beim Handy-Radio steht der Stern neben dem runden Knopf, nicht darunter.

## Entscheide
- `docs/decisions/hoeren-ruhiger.md`.

## Stand im Plan
- Keine Änderung an `roadmap.md` / `vorhaben.md`.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Hören › Podcasts am Handy: Suchfeld sofort, Themen füllen sich.
2. Hören › Radio: runder Play-Knopf rechts, kein Sender doppelt.
3. Hören › Übungen: Übungen zuerst; Hören › Videos: «Meine Videos» oben, wenn gefüllt.
