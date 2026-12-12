# Suche: der genaue Name gewinnt, Klappzeilen mit einem Pfeil

Auftrag: Noah «Ja, jetzt reparieren» (12.12.2026, Funde N-6, N-7, K-1 des Gesamt-Navigationstests; Thread «Gesamten Navigationstest durchführen»)

## Was ist neu
- «Stand», «Diese Woche» und «Material» in der Suche öffnen mit Enter diese Seite und nicht mehr einen Baustein, eine Tour oder eine Notiz, die das Wort nur erwähnt.
- Eine Funktion, die genau so heisst wie die Suche («Zuletzt gelöscht», «Verbindungen», «Dokumente»), steht ganz oben, und Enter öffnet sie.
- Fünf Klappzeilen («So gerechnet», «Alles, was du angelegt hast», «So antwortet der Assistent», «Verlauf und Prognose», «Alles, was noch Tage sammelt») haben denselben Pfeil rechts und dieselbe Höhe wie alle anderen.

## Was fällt weg oder rutscht tiefer
- Das kleine Dreieck links der fünf Klappzeilen ist weg (ersetzt durch den Pfeil rechts).
- Bei einem Suchwort, das genau eine Seite oder Funktion nennt, steht diese vor deinen eigenen Treffern (Touren, Notizen, Material); die eigenen stehen direkt darunter.

## Selbst entschieden
- Nur der genaue Name rückt vor, nicht «beginnt mit» oder «enthält»; ist Material der führende Treffer (Materialseite offen oder Wort «Packliste»), bleibt alles wie bisher.
- Der Test kisuche.spec.js:80 wackelte unter Last (allein grün), steht jetzt auf `docs/wackelliste.md` («beobachten»).
- N-8 (Seiten ohne Namenstreffer wie «Sporttasche») ist nicht dabei; kommt auf die Liste nach dem 21.12.
- Selbsterklärend, nicht überladen, nicht schlechter: eine Zeile mehr ganz oben nur bei genau passendem Namen, sonst nichts neu; die Klappzeilen sehen aus wie die übrigen.

## Entscheide (eigene Datei `docs/decisions/suche-name-gewinnt.md`)
- 12.12.2026: Noah wählt auf der Karte «Ja, jetzt reparieren».

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Suche öffnen, «Stand» tippen: oben steht die Seite «Stand»; Enter öffnet Auswerten › Stand.
2. «Zuletzt gelöscht» tippen: oben steht die Funktion «Zuletzt gelöscht»; Enter öffnet sie.
3. Auswerten › Wochenblick öffnen: bei «So gerechnet» steht der Pfeil rechts.
