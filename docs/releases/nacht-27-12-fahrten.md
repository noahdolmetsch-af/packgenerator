# Nachtlauf 27.12.: zwei Prüfungen an «Fahrten» nachgeführt (PR 2695)

Auftrag: Noah 27.12. «Der Nachtlauf soll jetzt repariert werden». Der Nachtlauf war seit dem 23.12. in jedem echten Lauf rot, immer mit denselben zwei Tests; «grün» um 14 Uhr war ein übersprungener Lauf (Schutz gegen zwei Läufe in 10 Stunden). Keine Lockerung, keine Wartezeit, die App bleibt unverändert. PR #2706.

## Was ist neu
- `tests/e2e/umschalter-gleiten.spec.js` (Teil 6): PR 2695 («Fahrten: Ansicht, Zeitraum und Mehr in einer Zeile») hat den Zeitraum-Schalter «12 Monate · Jahr · Alle» durch eine Auswahlliste ersetzt; der Test suchte den Schalter noch auf `#/review`. Er prüft das gleitende Weiss jetzt am Schalter «Zeitraum» in Auswerten › Sportjahr (`#/auswerten/sportjahr`, Woche · Monat · Jahr · Alles · Eigener), der an Ort und Stelle umschaltet. Handy und Computer 12 von 12 grün.
- `src/lib/news/sammel-wand-chip.js` («Ausprobieren» Teil 2, Zeile 0.1255.0): Die Neuigkeit zeigte auf den Chip «Sammel-Wand» unter dem Titel; die zweite Chip-Reihe gibt es seit PR 2695 nicht mehr, die Sammel-Wand steht jetzt unter «Mehr». Die Zeile führt jetzt zu `#/debrief/mehr` mit der Stelle «Touren › Fahrten › Mehr» (deutscher Text im selben Eintrag).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur die zwei Prüfungen nachgeführt. Die App bleibt, wie PR 2695 sie gemacht hat.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: der nächste echte Nachtlauf zeigt «Ausprobieren» Teil 2 und e2e-Teil 6 grün.
