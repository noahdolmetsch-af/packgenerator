# Handy-Prüfung: drei Teile statt fünf

29.12.2026 · Quelle: Noah «ja» (29.12. 21:37 Zürich, auf das Angebot des Koordinators, die Handy-Teile zusammenzulegen) und «Auf drei Teile» (Entscheid-Karte, 29.12. 23:12 Zürich).

## Entscheid
- Die volle Handy-Prüfung (`e2e (phone)`, Aufgabe `e2e-part` in `.github/workflows/deploy.yml`) läuft in **drei** Teilen statt fünf. Die kleinen Prüfungen nehmen höchstens drei Teile (`partsFor` in `scripts/ci-scope.mjs`: ein Teil je 20 Tests, höchstens 3).
- Grund: GitHub gibt nur etwa 20 Rechner gleichzeitig. Eine volle Prüfung brauchte 7 (Bau, Computer, fünf Handy-Teile); drei Prüfungen gleichzeitig wären 21. Mit drei Handy-Teilen sind es 5 je Prüfung, drei volle Prüfungen brauchen 15 und haben sicher Platz (zusammen mit Noahs Regel «Nur 3 gleichzeitig prüfen» vom 29.12.).
- Die Tests bleiben dieselben, nichts wird gelockert. Jeder Teil läuft länger (etwa 60 bis 80 statt 24 bis 54 Minuten), deshalb steigt das Zeitlimit des Jobs von 70 auf 120 Minuten. Das ist ein Limit des GitHub-Rechners, kein Test-Limit; kein Test-Zeitlimit wird erhöht.
- Nicht geändert: die Nachtläufe (`volle-pruefung.yml`, `nacht.yml`), sie haben ihre eigene Aufteilung.

## Verworfen
- «Auf zwei Teile» (wie zuerst besprochen): etwa 90 Minuten je Teil, am nächsten am Zeitlimit.
- «Fünf Teile lassen»: drei volle Prüfungen gleichzeitig hätten nicht sicher Platz.
