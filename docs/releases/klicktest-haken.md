# Was bewirkt dieser Haken?

PR (folgt) · 21.12.2026 · Auftrag: Noah «2c» (Thread «Auswerten und Trainingsfortschritt live prüfen»), Vorschlag C2 des Live-Klicktests

## Was ist neu
- Neue Karte **«Was nach einem Haken dieser Sportart folgt»** auf der Seite jeder Sportart (`#/auswerten/sportjahr/<Sportart>`, nach «Rhythmus dieser Sportart»): Schlaf der Nacht danach, HFV, Ruhepuls und gefühlte Energie am Morgen nach einem Tag mit Haken, gegen die Tage ohne Haken der letzten 12 Monate. Je Zeile ein Wort (höher, gleich, tiefer), die Zahl der Morgen und die mittlere Hälfte der Werte.
- Neue zugeklappte Gruppe **«Was ein Haken bewirkt»** unter Gut tut (`#/me/wohl?offen=haken`) mit denselben Blöcken für alle Sportarten und Ringe (auch Sauna, Kaltwasser, Meditation, Stretching), die genug Tage haben (höchstens sechs).
- Zeilen mit weniger als 10 Morgen auf einer Seite fehlen; die Karte fehlt ganz, wenn keine Zeile übrig bleibt.

## Was fällt weg oder rutscht tiefer
- nichts. Die Gruppe ist zu, «Gut tut» sieht zugeklappt aus wie vorher.

## Selbst entschieden
- Selbsterklärend: ein Satz oben sagt «Beobachtung, keine Ursache» und nennt die Zahl der Tage; nichts überladen (höchstens vier Zeilen je Block, sechs Blöcke in der Sammlung); nichts schlechter (Seiten ohne Daten bleiben unverändert).
- Schwellen für «gleich»: Schlaf 0,25 h, HFV 2 ms, Ruhepuls 1 Schlag, Energie 0,3 (Konstanten in `hakenwirkung.js`).
- Verglichen wird mit allen anderen Tagen ohne diesen Haken (auch wenn dort eine andere Sportart war), weil das die Frage «Hat dieser Haken etwas gebracht?» am ehesten trifft.

## Entscheide (eigene Datei `docs/decisions/klicktest-haken.md`)
- 21.12.2026: Karte auf jeder Sportart-Seite und Sammlung unter Gut tut (Noah «2c»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Auswerten verbessern: Vorschlag C2 gebaut.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Sportjahr › eine Sportart mit vielen Haken: Karte «Was nach einem Haken dieser Sportart folgt».
2. Gut tut öffnen, Gruppe «Was ein Haken bewirkt» aufklappen: Blöcke je Sportart oder eine ruhige Zeile, was fehlt.
