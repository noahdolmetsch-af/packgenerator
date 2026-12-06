# Handprüfung 06.12.: Rennplanung-Zeilen in «Was ist neu» und Zahlen-Wächter

Auftrag: Noah 05.12.2026 «1a 2a 3a» (Nachtlauf grün) und Koordinator-Go für die volle Handprüfung (Lauf 47612942641 auf main 91e9fc4e). Vier Jobs waren rot, zwei Ursachen. Nichts anderes geändert.

## Was ist neu
- `src/lib/news/rennplanung.js`: Die drei Zeilen zeigten auf `#/race` und erwarteten dort den Reiter «Planung» als leuchtenden Punkt. Der Reiter liegt aber im einzelnen Rennen (die Liste der Rennen hat ihn nicht), darum «nichts lit on /race» in `ausprobieren.spec.js`. Die Zeilen tragen jetzt einen Hinweis («In einem einzelnen Rennen unter Touren › Rennen: der erste Reiter «Planung» …») statt eines Punkts; der Test bleibt unverändert und prüft den Hinweis. Lokal mit `NEWS_ONLY=rennplanung` Handy und Computer grün.
- `tests/e2e/gesamttest/zahlen-waechter.spec.js` («eine bekannte Woche zählt auf Heute, in Woche und im Sportjahr gleich»): (1) Der Test las die Zahlen von `[data-woche-report]`, bevor der Bericht da war (die Woche lädt «Diese Woche» zuerst, der Bericht folgt); er las eine leere Seite (alles `NaN`). Er wartet jetzt auf die erste Zahl des Berichts. (2) Seit «Auswerten › Woche neu» (PR 2085) steht die Zeit dort als «6:36 h» wie im Wochenrückblick; der Test liest beide Schreibweisen (`hoursOf`) und vergleicht weiter dieselbe Zahl mit Sportjahr und Rohdaten. Lokal 6 von 6 grün (Handy und Computer, je 3 Wiederholungen).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nichts gelockert: Zahlen-Wächter prüft weiter dieselbe Zahl an drei Orten, nur die Schreibweise 6:36 gegen 6,6 ist gleichgestellt; Ausprobieren prüft den Hinweis wie bei den anderen Zeilen mit `where`.
- Sichtbar ist nur der Hinweistext der drei Zeilen in «Was ist neu»: kein Bild nötig.

## Entscheide (für decisions.md)
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
«Was ist neu» › Rennplanung: eine der drei Zeilen antippen. Es erscheint ein Hinweis, dass der Reiter «Planung» im einzelnen Rennen liegt.
