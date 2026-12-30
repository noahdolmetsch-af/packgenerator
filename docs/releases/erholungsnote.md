# Erholungsnote aus der Uhr

Auftrag: Noah «2c» 29.12.2026 (Thread «Erholungsnote und Langzeit-Analysen bauen», Idee 4 der Analysen-Liste)

## Was ist neu
- Ich › Zusammenhänge: Es gibt einen neuen Wert, die Erholungsnote (0 bis 100) aus Ruhepuls, HFV und Schlaf der Nacht gegen deine eigenen 12 Monate. Er wird mit jedem Hebel am Tag danach verglichen und mit Akku, Stimmung und gefühltem Schlaf.
- In der Karte «Ebenfalls verglichen» steht, wie sie gerechnet ist, und die letzte Note mit Tag.
- Rechnung: `recoveryNote` und `noteSeries` in `src/lib/form.js`, dieselben Erholungspunkte wie die Bereitschaft auf Heute.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Keine eigene Karte oder Zeile für die Note auf Heute oder Stand (Content first, Regel 3: eigene Ideen zuerst als Frage); die Note steht nur dort, wo sie gebraucht wird, in den Zusammenhängen.
- Von der Fertig-Regel nur das, was passt: keine neue Seite und keine neue Funktion in `features.js`; Absprung, «Gut zu wissen» und leerer Zustand sind die der Seite Zusammenhänge (die Note erscheint, sobald zwei Uhrwerte da sind).
- Der Test `tests/erkenntnisse.test.js` (Hebel Sauna) nimmt jetzt «Schlaf oder Erholungsnote», weil die Note die Nacht enthält; die Listen in drei Tests (Arbeit, Essen, Draussen) bekamen die neuen Paare.

## Entscheide (eigene Datei `docs/decisions/erholungsnote.md`)
- 29.12.2026: Die Note ist die Bereitschafts-Erholung ohne Form und Antworten, keine zweite Rechnung.

## Stand im Plan (roadmap.md / vorhaben.md)
- Analysen-Liste Idee 4: gebaut; Idee 1 und Idee 5 folgen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Zusammenhänge öffnen: ganz unten in «Ebenfalls verglichen» steht der Absatz zur Erholungsnote und «Letzte Note: … am …».
2. Unter «Alles, was zusammenhängt» erscheint ein Satz mit «Erholungsnote», sobald ein Zusammenhang klar genug ist.
