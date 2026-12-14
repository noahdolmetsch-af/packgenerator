# Anrufe im Routenbuch

Auftrag: Noah 13.12.2026 22:31 «jetzt» (Anrufliste, Zeitplan, Buch alle 5 km), Thread «Routenbuch für das Hope1000 erstellen».

## Was ist neu
- Neuer Reiter **«Anrufe»** auf der Buchseite (`src/lib/race/book/BookCalls.svelte`, Rechnung `callsOf` und `keyStops` in `src/lib/routenbuch/book.js`).
- **Die 10 wichtigsten Anrufe** (die Orte, die in der Buchdatei ein Feld «call» tragen) nach Kilometern, mit Grund und Telefon-Knopf; fehlt die Nummer, steht «keine Nummer: Webseite».
- **Fragen-Zettel** mit den sechs Fragen an ein Hotel (mit dem Datum des Rennens, wenn es gesetzt ist).
- **Schlüsselstopps:** Orte mit 15 km oder mehr ohne Essen davor oder danach, Betten aus der eigenen Liste, Hütten und Campings, Orte mit wenigen anderen Betten (±25 km) und die Top-Hotels; mit Haken «angerufen».
- Die Haken liegen nur auf dem Gerät (`meta` › `routenbuch-haken:<id>`, neben den Buchdaten), nicht in der Sicherung und nicht im Abgleich.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Daten: die Haken sind ein neuer Eintrag in `meta` auf dem Gerät (wie die Buchdaten, Noah «3a» 13.12.); kein Schema-Wechsel, kein `api/`. Die Karte nennt das ausdrücklich.
- Die Buchdatei bekommt das Feld «call» (und die Linie `rt` für den späteren Zeitplan); Noah lädt die neue Datei einmal.
- Kein neuer Funktionseintrag (gleiche Funktion «Routenbuch»).
- Prüfregel (Block 1): erklärt sich die Seite selbst (Überschriften, Hinweis zu den Haken), nichts überladen (zwei Karten), nichts schlechter (andere Reiter unverändert).

## Entscheide (eigene Datei `docs/decisions/routenbuch-anrufe.md`)
- 13.12.2026: Noah «jetzt» zu Anrufliste, Zeitplan und «Buch alle 5 km»; die Anrufliste kommt zuerst.

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Neue Buchdatei laden (Info › «Andere Datei laden»), Reiter «Anrufe»: 10 Anrufe, Zettel und Schlüsselstopps stehen da.
2. Telefon-Knopf tippen: die Telefon-App öffnet sich.
3. Einen Schlüsselstopp abhaken, Seite neu laden: der Haken bleibt.
