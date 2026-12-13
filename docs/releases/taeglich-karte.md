# Eine Karte für tägliche Erinnerungen

PR folgt · 13.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5a» (Thread «Wi gaht's + Datenanalyse»), Punkt 4a

## Was ist neu
- **Karte «Täglich»** unter Ich › Erinnerungen aufs Handy: «Morgen» (neu, zu Beginn 6:45, ein Tipp «Wie hast du geschlafen?») und «Abend» (die bisherige Abendfrage, 20:30). Beide zu Beginn aus, jede mit eigener Zeit. An einem Tag, an dem du schon geantwortet hast, kommt keine Mitteilung.
- **Eine Stelle** für tägliche Mitteilungen (`src/lib/push/taeglich.js`): zwei zur gleichen Zeit werden eine Mitteilung. Die Meditation hängt ihre Morgen-Erinnerung dort ein.
- Kein neuer Server, keine neuen Kosten: dieselben Handy-Mitteilungen wie bisher.

## Was fällt weg oder rutscht tiefer
- Die Abendfrage steht nicht mehr in der Gruppe «Alltag», sondern in der Karte «Täglich» (derselbe Schalter, dieselbe Zeit).

## Selbst entschieden
- Selbsterklärend, nicht überladen, nichts schlechter: eine kleine Karte mit zwei Zeilen, Zeitzeile nur bei eingeschaltetem Schalter.
- Die Abend-Zeit bleibt wie sie war (gleiche Einstellung `momentRemind`, nichts muss neu eingestellt werden).
- Mittag und Woche haben noch keine tägliche Mitteilung (kommt mit dem Paket «Mittag und Woche»).

## Entscheide (eigene Datei)
- `docs/decisions/taeglich-karte.md` (Noah «4a», 13.12.2026)

## Stand im Plan (roadmap.md / vorhaben.md)
- Dient Klarheit und dem Leitfaden; keine Änderung an `roadmap.md` oder `vorhaben.md`.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Erinnerungen aufs Handy: die Karte «Täglich» zeigt «Morgen» und «Abend», beide aus.
2. «Morgen» einschalten: Zeitzeile mit 6:45; auf 7:15 stellen und neu laden: 7:15 bleibt.
3. Die Gruppe «Alltag» führt die Abendfrage nicht mehr auf.
