# Favoriten ganz lesbar

Auftrag: Koordinator nach dem Nachtlauf (Run 46621552865, Gesamttest «today de 390px: cut off»), Regel «Nie abgeschnitten» (Block 1 in `docs/regeln.md`).

## Was ist neu
- Heute, Favoriten-Zeile: ein Chip ist so breit wie sein Name (`.pr-pin` in `src/lib/home/PinsTile.svelte`, vorher höchstens 88 % der Zeile). «Notfall: meinen Standort zeigen» stand am Handy (390 px) mit «…» da (242 > 196 px). Die Zeile lässt sich weiter seitlich wischen.
- Ein sehr langer Name (über 340 px) endet weiter mit «…»; der Chip trägt dann den ganzen Namen als Tooltip (`title`).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Der Befund nannte das «+»-Fenster (`NewSheet.svelte`); die Fehlermeldung kommt aber von der Seite Heute (Favoriten-Chip, `span.pr-name`), nicht aus dem Fenster. Dort ist der Text in der Zeile mit der Karte «Notfall» (`.sos`) nicht abgeschnitten. Repariert ist deshalb der Chip.
- Der Chip wurde breiter statt der Name umgebrochen: die Zeile ist einzeilig und wischt absichtlich (Noah 29.11.2026 «Einzeilig bauen»).
- Fertig-Regel: keine neue Funktion, daher keine neuen Teile (Seite, Absprung, Inhalt, Leerzustand, nächster Schritt, App-Stand).

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- keine neue; die Regel «Nie abgeschnitten» (Noah 24.11.2026) gilt unverändert.

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Handy Heute öffnen, «Notfall: meinen Standort zeigen» als Favorit merken.
2. In der Favoriten-Zeile steht der ganze Name ohne «…»; die Zeile wischt seitlich.
