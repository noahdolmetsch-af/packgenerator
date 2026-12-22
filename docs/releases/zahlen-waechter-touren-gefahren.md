# Reparatur: Zahlen-Wächter «Touren zählen» an die Frage «Bist du gefahren?» angepasst

Auftrag: Nachtlauf 21./22.12. (Lauf 51053477748, gesamttest desktop 6) war mit `zahlen-waechter-seiten.spec.js:215` zweimal rot (auch im Retry). Kein Wackler, sondern ein echter Unterschied zwischen Test und App. Kein Test wird gelockert, die App bleibt unverändert. PR 2634.

## Was ist neu
- Der Wächter legt drei geplante Touren mit vergangenem Datum an und erwartet, dass jede Seite drei neue «warten auf den Rückblick» zählt. Seit der Frage «Bist du gefahren?» (PR 2603/2637) zählt eine geplante Tour mit vergangenem Datum erst dann als gefahren, wenn sie abgeschlossen ist (`finished`). Die Kopien im Test hatten das Feld nicht, darum zählten alle Seiten 0 statt 3 (gleiche Ursache wie bei PR 2639 für `hubs.spec.js`). Die Kopien bekommen jetzt `finished` am Tag ihres Datums. Lokal 3 von 3 grün (Computer).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur der Test geändert, die App nicht. Die Zahlen an den Orten bleiben gleich (3 = 3 an allen Seiten).

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: der nächste Nachtlauf zeigt `zahlen-waechter-seiten.spec.js` grün.

## Zusatz im selben PR: rueckblick-design (T15) misst die echte Tippfläche der Linkreihe

Auftrag: Handy-Teil 4 der Prüfung von PR 2634 war rot: `rueckblick-design.spec.js:85` fand «Tour-Seite» und «Reisebuch» mit 32 px Höhe. Das sind die beiden ruhigen Linkchips aus PR 2612 («der Rückblick beginnt mit der Frage», `LinkRow`). Die Chips sind absichtlich 32 px hoch und behalten ihre Tippfläche von 44 px durch einen unsichtbaren Rand von je 6 px oben und unten (`LinkRow.svelte`, Regel «Dichte am Handy»). Die App bleibt unverändert; der Test zählt für diese Chips (Handy, bis 700 px Breite) die 12 px der Tippfläche mit, die Grenze von 44 px bleibt. Selbst entschieden: nichts gelockert, sondern die Messung an die dokumentierte Tippfläche angepasst; lokal Handy und Computer 22 von 22 grün.
