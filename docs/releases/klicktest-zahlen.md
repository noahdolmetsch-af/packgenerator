# Zahlen, die überall gleich stimmen

PR (folgt) · 21.12.2026 · Auftrag: Noah «alle reparaturen und vorschläge, und diese auch» (Thread «Auswerten und Trainingsfortschritt live prüfen»)

## Was ist neu
- **A1 km 2026:** «Fragen» (Dieses Jahr gegen letztes) rechnet mit denselben Velo-Kilometern wie «Erreicht» und die Velo-Seiten (`rideKmByDay`, jede Fahrt einmal, mit den Fahrten «Zum Prüfen»); der Satz sagt «Mit dem Velo»; die Jahresbalken in Training sagen «km, alle Sportarten».
- **A2:** Das Fahrten-Buch nennt unter «Diesen Monat» die km, die noch auf Prüfung warten.
- **A3:** In einer Woche mit TrainingPeaks steht unter «Geplant» zusätzlich «Dein Stundenziel für diese Woche», wenn es vom Ziel des Plans abweicht.
- **A4:** Was die Uhr als Haken geschrieben hat (`via: fitbit`), zählt nicht mehr als «davon nur abgehakt» (die Minuten sind gemessen).
- **A5:** Stunden in Meilensteinen werden auf drei Stellen gehalten, nicht mehr auf 0.1 h (280 und 284 Minuten lasen beide «4 h 42»).
- **A6:** Die Velo-Seite zeigt die Karte «Tempo bei ruhigem Puls» (min/km) nicht mehr, nur für Laufen und Wandern.
- **A7:** Eine Einheit über 12 Stunden (Fahrt über mehrere Tage) zählt nicht bei «Am meisten Minuten an einem Tag»; die Tabelle sagt, wie viele es sind. Unter «Längste Einheit» einer Sportart steht bei über 8 Stunden «Vielleicht lief die Aufzeichnung weiter.»
- **A8:** «Im Mittel n pro Woche» steht erst ab vier Wochen Zeitraum; sonst «an n Tagen».
- **A9:** Die zwei «Längste Serie» heissen jetzt, was sie zählen («mit Bewegung (alle Sportarten)» im Sportjahr, «mit Haken» in Haken und Rhythmus).
- **A10:** Die Frage «Werde ich schneller?» sagt, dass Rennrad, Gravel und MTB gemischt sind.

## Was fällt weg oder rutscht tiefer
- Die Lauf-Karte auf der Velo-Seite fällt weg. Sonst nichts.

## Selbst entschieden
- Selbsterklärend: die Zahlen sagen jetzt, was sie zählen; nichts ist hinzugekommen ausser je einer kleinen Zeile; nichts ist schlechter. Die Zahl «5’530» der Frage wird zu «5’587» (wie Erreicht), weil Erreicht die Hauptzahl ist.
- Der Test `flowms.test.js` erwartete 1.7 h für 100 Minuten; jetzt 1.667 (genauer, nicht lockerer).

## Entscheide (eigene Datei `docs/decisions/klicktest-zahlen.md`)
- 21.12.2026: Eine Zahl, ein Wort (Velo-km des Jahres) und ein Rekord nie über 24 Stunden am Tag.

## Stand im Plan (roadmap.md / vorhaben.md)
- Auswerten verbessern: Funde A1–A10 des Live-Klicktests behoben.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Fragen und Heute › Erreicht: Velo-km des Jahres gleich.
2. Training › Woche: «davon … nur abgehakt» ohne Uhr-Einheiten.
3. Auswerten › Sportjahr › Woche am Montag: kein «Im Mittel 7 pro Woche».
4. Velo draussen (Sportjahr/Rückblick pro Sportart): keine Lauf-Karte.
