# Protokoll: ein Link auf der Seite Meditation (Reparatur)

Reparatur · 23.12.2026 · Auftrag: Bündler-Meldung (Test «every function is at most 3 taps from Heute» rot auf main seit PR 2680)

## Was ist neu
- Auf der Seite **Meditation** hat die Zeile «Letzte Sitzungen» neben «Sitzungen» jetzt den Link **«Protokoll»**, der gleich die Tabelle aller Meditationen öffnet. Vorher war der Reiter nur über Sitzungen erreichbar (4 Tipps von Heute statt höchstens 3).

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Der Link steht in der bestehenden Zeile über der Liste der letzten Sitzungen, kein neuer Block über dem Inhalt (Content first).

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- keine neue; Ursache und Lehre: der Tipp-Zähler sieht nur echte Links mit genau der Adresse der Funktion (`?view=protokoll`), nicht Reiter-Knöpfe und nicht Zeilen des «?»-Fensters.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Meditation öffnen: in der Zeile «Letzte Sitzungen» steht neben «Sitzungen» der Link «Protokoll».
2. «Protokoll» antippen: die Tabelle öffnet sich.
