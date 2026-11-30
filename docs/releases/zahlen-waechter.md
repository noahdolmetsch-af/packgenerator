# Zahlen-Wächter: derselbe Wert an jedem Ort (Nachtlauf)

PR #1926 · 30.11.2026 · Auftrag: Noah «ja» zum Zahlen-Wächter (30.11.2026 16:58)

## Was ist neu
- Nichts Sichtbares geändert, nur ein neuer Test im Nachtlauf: `tests/e2e/gesamttest/zahlen-waechter.spec.js`.
- Er legt eine bekannte Woche in den grossen erfundenen Datensatz und rechnet jede Zahl von Hand aus den Rohdaten nach (Erwartung steht im Test, nicht im App-Code). Dann liest er sie ab: Heute «Diese Woche» (Tage, Kilometer), Auswerten › Woche und › Sportjahr (Stunden, Einheiten, Tage, Sportarten), Velo-Kilometer des Monats (Heute, Velos «Dein Stand in Zahlen»), Haken-Verlauf, Sportarten ohne Doppelte, Meilensteine «Stunden in Bewegung».
- Bei einem Widerspruch steht in der Morgenmeldung: welche Zahl, an welchen Orten, welche Werte.
- Bekannt, noch nicht entschieden: Meilensteine «Stunden in Bewegung» zählen nur Haken (`KNOWN` im Test, Hinweis «bekannt», Lauf bleibt grün).
- Lokal: Handy und Computer grün; mit absichtlich falscher Handzählung (7 statt 6 Einheiten, 66 statt 65 km) wird er rot und nennt die Orte und Werte.
- `docs/decisions/zahlen-waechter.md`.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Datensatz des Gesamttests statt «?test»: grösser, im Nachtlauf schon eingerichtet, gleiche Idee (erfundene Daten, nichts nach aussen).
- Bekanntes mit `KNOWN` durchlassen statt `test.fail()`, damit ein Reparatur-PR nicht rot wird.
- Nur Zahlen, die die App heute schon an mehreren Orten zeigt; weitere kommen mit den Reparaturen (Gym doppelt, 0 h am Montag, alte Haken).

## Entscheide
- `docs/decisions/zahlen-waechter.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
