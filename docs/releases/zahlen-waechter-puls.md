# Zahlen-Wächter für den Puls-Abfall

PR #<Nummer> · 21.12.2026 · Auftrag: Noah «1b 2a 3a 4b 5a» (Thread «Meditations-Puls speichern und auswerten»), Folge zu PR 2597

## Was ist neu
- Nur ein Test, keine Änderung in der App: Der Nachtlauf prüft, dass der mittlere Puls-Abfall in den Mustern und im Rückblick dieselbe Zahl ist wie von Hand gezählt (fünf erfundene Sitzungen, Abfälle 18, 17, 16, 15, 14, Mittel 16).

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Kein sichtbarer Teil, daher entfällt die Prüfung «erklärt sich selbst».
- Der Wächter steht in einer eigenen Datei (`tests/e2e/gesamttest/zahlen-waechter-puls.spec.js`) und in der Liste der Zahlen-Familie «Körperwerte im Vergleich».

## Entscheide (eigene Datei `docs/decisions/zahlen-waechter-puls.md`)
- 21.12.2026: Zeile im Zahlen-Wächter nachgeliefert, wie in PR 2597 angekündigt.

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert.

## Prüfschritte (nach dem Merge)
1. Im nächsten Nachtlauf ist der Test «Zahlen-Waechter: der mittlere Puls-Abfall …» grün.
