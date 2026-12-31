# Rennatlas aus der Strecke

PR folgt · 31.12.2026 · Auftrag: Noah «a) Aus der Strecke rechnen» (Thread «Rennen-Bereich mit impeccable testen», Beispiel La Gloria)

## Was ist neu
- Im Rennatlas (Liste, Jahr, Jahreslinie und Fenster eines Rennens) stehen bei einem Rennen mit geladener Route die km und die Höhenmeter dieser Route. Im Fenster steht «aus deiner Route» daneben.
- Ein Rennen ohne Route behält die Zahlen der Datei.

## Was fällt weg oder rutscht tiefer
- nichts (die Datei der Rennliste wird nicht verändert)

## Selbst entschieden
- Nur die Anzeige rechnet um, nichts wird in der Datei oder in den Marken gespeichert.
- Selbstprüfung: die Seiten bleiben gleich, ein kleiner Hinweis im Fenster sagt, woher die Zahl kommt.

## Entscheide (eigene Datei `docs/decisions/atlas-aus-strecke.md`)
- 31.12.2026: Atlas rechnet aus der Strecke (Noah «a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts betroffen

## Prüfschritte (nach dem Merge auf der echten Seite)
1. La Gloria im Rennatlas öffnen: die km und Höhenmeter sind die der geladenen Route, im Fenster steht «aus deiner Route».
