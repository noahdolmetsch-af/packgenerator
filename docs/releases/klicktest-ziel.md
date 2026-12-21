# Ziel anpassen?

PR (folgt) · 21.12.2026 · Auftrag: Noah «3c» (Thread «Auswerten und Trainingsfortschritt live prüfen»), Vorschlag C3 des Live-Klicktests

## Was ist neu
- Ein ruhiger Satz unter einer Aktivität, deren Ziel und Wirklichkeit weit auseinanderliegen: «Das Ziel sind 7 pro Woche, im Mittel waren es 0,5. Passt das Ziel noch?» mit dem Link «Ziel anpassen» zum Editor der Aktivität.
- Er steht unter «Erholung und Rituale» im Sportjahr (nur mit Mittelwert, ab 8 Wochen) und als kleine Karte auf der Seite einer Sportart mit Ziel (letzte 26 Wochen).
- Er erscheint nur, wenn der Mittelwert unter 40 % des Ziels liegt oder beim Doppelten und mehr ; beides erst mit mindestens 2 Einheiten, eine nie abgehakte Aktivität bekommt keinen Satz.

## Was fällt weg oder rutscht tiefer
- nichts. Ohne grossen Abstand bleibt alles wie vorher.

## Selbst entschieden
- Selbsterklärend: ein Satz mit beiden Zahlen und einem Link; nichts überladen (kein Diagramm, keine Karte ohne Satz); nichts schlechter.
- Schwellen 8 Wochen, 40 %, doppelt, 2 Einheiten als Konstanten in `zielabstand.js`.
- Der Satz gilt für beide Richtungen, weil «viel mehr als geplant» das Ziel ebenso unpassend macht.

## Entscheide (eigene Datei `docs/decisions/klicktest-ziel.md`)
- 21.12.2026: Nur der Satz «Ziel anpassen?», nie automatisch (Noah «3c»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Auswerten verbessern: Vorschlag C3 gebaut.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Sportjahr › Zeitraum «Jahr»: unter «Erholung und Rituale» steht bei einer Aktivität mit Ziel weit von deinen Malen der Satz.
2. «Ziel anpassen» tippen: der Editor öffnet sich, nichts war vorher geändert.
